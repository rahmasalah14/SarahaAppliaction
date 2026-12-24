import { UserModel } from "../../DB/model/index.js";
import { EmailSubjectEnum } from "../../common/enum/email.enum.js";
import { ProviderEnum } from "../../common/enum/user.gender.js";
import {
  BadRequestException,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
  TooManyRequestsException,
} from "../../common/exceptions/error.exception.js";
import { findOne, createOne } from "../../common/repository/index.js";
import {
  hash,
  compare,
  createLoginCredentials,
  encryption,
} from "../../common/security/index.js";
import {
  del,
  expire,
  get,
  incrBy,
  keys,
  set,
  ttl,
} from "../../common/services/cache.service.js";
import { verifyEmailTemplate } from "../../common/utils/email/email.template.js";
import {
  assertEmailDomain,
  sendEmail,
  UserEmailKey,
  UserEmailTrailsKey,
} from "../../common/utils/email/send.email.js";
import { createOtp } from "../../common/utils/otp.js";
import { WEB_CLIENT_IDS } from "../../config.js";
import { OAuth2Client } from "google-auth-library";

const client = new OAuth2Client();

async function verifyGoogleAccount(idToken) {
  const ticket = await client.verifyIdToken({
    idToken,
    audience: WEB_CLIENT_IDS,
  });
  const payload = ticket.getPayload();
  if (!payload?.email_verified) {
    throw BadRequestException({ message: "Email not verified" });
  }
  return payload;
}

// Signups wait here until the email is confirmed, then move to the DB
const PENDING_SIGNUP_TTL = 24 * 60 * 60;
const pendingSignupKey = (email) => `User::${email}::PendingSignup`;

// لا ترجّعي password ولا phone المشفّر
const toSafeUser = (user) => {
  const { password: _pw, phone: _phone, ...safeUser } =
    user.toObject?.() ?? user;
  return safeUser;
};

const sendEmailOtp = async ({
  email,
  subject,
  expiresIn = 120,
  maxTrails = 3,
  blockInSeconds = 300,
  title,
}) => {
  const otpKey = UserEmailKey({ email, subject });
  const trailsKey = UserEmailTrailsKey({ email, subject });

  const existOtpTtl = await ttl({ key: otpKey });
  if (existOtpTtl > 0) {
    throw TooManyRequestsException({
      message: `Sorry, we cannot create a new OTP while the existing one is still valid. Please try again after ${existOtpTtl} seconds`,
    });
  }

  const oldTrails = Number(await get({ key: trailsKey })) || 0;
  if (oldTrails >= maxTrails) {
    const blockTtl = await ttl({ key: trailsKey });
    throw TooManyRequestsException({
      message: `You have reached the maximum number of OTP requests, please try again after ${Math.max(blockTtl, 0)} seconds`,
    });
  }

  const code = createOtp();

  await set({
    key: otpKey,
    value: await hash(String(code)),
    ttl: expiresIn,
  });

  const currentTrails = await incrBy({ key: trailsKey, value: 1 });

  // أول محاولة: ابدأ نافذة العدّ. آخر محاولة: ابدأ فترة البلوك.
  if (currentTrails === 1 || currentTrails >= maxTrails) {
    await expire({ key: trailsKey, ttl: blockInSeconds });
  }

  try {
    await sendEmail({
      to: email,
      subject,
      html: verifyEmailTemplate({ code, subject, title: title ?? subject }),
    });
  } catch (error) {
    // The code never arrived, so don't make the user wait for it to expire
    await del({ key: otpKey });
    throw error;
  }
};

export const signup = async ({ email, password, username, phone }) => {
  const duplicatedUser = await findOne({
    model: UserModel,
    filter: { email },
    options: { select: "email" },
  });

  if (duplicatedUser) {
    throw ConflictException({ message: "Email already exists" });
  }

  await assertEmailDomain(email);

  const data = {
    email,
    password: await hash(password),
    phone: await encryption(phone),
    username,
  };
  // Catch invalid data before sending an email for it
  await new UserModel(data).validate();

  await sendEmailOtp({ email, subject: EmailSubjectEnum.CONFIRM_EMAIL });

  // Not in the DB yet: confirmEmail creates the user once the OTP matches
  await set({
    key: pendingSignupKey(email),
    value: data,
    ttl: PENDING_SIGNUP_TTL,
  });

  return { email, username };
};

export const confirmEmail = async ({ email, otp }) => {
  const account = await findOne({
    model: UserModel,
    filter: {
      email,
      provider: ProviderEnum.SYSTEM,
      confirmedEmail: { $exists: false },
    },
  });

  // Accounts stored before pending signups existed are confirmed in place
  const pendingUser = account
    ? null
    : await get({ key: pendingSignupKey(email) });

  if (!account && !pendingUser) {
    throw NotFoundException({ message: "Account not found" });
  }

  const hashOtp = await get({
    key: UserEmailKey({ email, subject: EmailSubjectEnum.CONFIRM_EMAIL }),
  });
  if (!hashOtp || !(await compare(String(otp), hashOtp))) {
    throw ConflictException({ message: "Invalid OTP" });
  }

  let user = account;
  if (account) {
    account.confirmedEmail = new Date();
    await account.save();
  } else {
    user = await createOne({
      model: UserModel,
      data: { ...pendingUser, confirmedEmail: new Date() },
    });
    await del({ key: pendingSignupKey(email) });
  }

  await del({
    key: await keys({
      prefix: UserEmailKey({ email, subject: EmailSubjectEnum.CONFIRM_EMAIL }),
    }),
  });
  return toSafeUser(user);
};

export const resendConfirmEmail = async ({ email }) => {
  const account = await findOne({
    model: UserModel,
    filter: {
      email,
      provider: ProviderEnum.SYSTEM,
      confirmedEmail: { $exists: false },
    },
  });

  if (!account && !(await get({ key: pendingSignupKey(email) }))) {
    throw NotFoundException({ message: "Account not found" });
  }
  await sendEmailOtp({ email, subject: EmailSubjectEnum.CONFIRM_EMAIL });
  return { email };
};

export const requestForgotPasswordCode = async ({ email }) => {
  const account = await findOne({
    model: UserModel,
    filter: {
      email,
      provider: ProviderEnum.SYSTEM,
      confirmedEmail: { $exists: true },
    },
  });

  if (!account) {
    throw NotFoundException({ message: "Account not found" });
  }
  await sendEmailOtp({ email, subject: EmailSubjectEnum.FORGET_PASSWORD });
  return { email };
};



export const signupWithGmail = async ({ idToken }, issuer) => {
  const { name, email, picture } = await verifyGoogleAccount(idToken);

  const existAccount = await findOne({
    model: UserModel,
    filter: { email },
  });

  if (existAccount) {
    if (existAccount.provider !== ProviderEnum.GOOGLE) {
      throw ConflictException({
        message:
          "Account already exists with a different provider, please login with your email and password",
      });
    }
    return {
      status: 200,
      tokens: await createLoginCredentials({ user: existAccount, issuer }),
    };
  }

  const user = await createOne({
    model: UserModel,
    data: {
      username: name,
      email,
      confirmedEmail: new Date(),
      provider: ProviderEnum.GOOGLE,
      image: picture,
    },
  });

  return {
    status: 201,
    tokens: await createLoginCredentials({ user, issuer }),
  };
};

export const login = async ({ email, password }, issuer) => {
  const user = await findOne({
    model: UserModel,
    filter: {
      email,
      provider: ProviderEnum.SYSTEM,
      confirmedEmail: { $exists: true },
    },
  });

  // نفس الرسالة للحالتين عشان ما نكشفش هل الإيميل موجود
  if (!user || !(await compare(password, user.password))) {
    throw UnauthorizedException({ message: "Invalid email or password" });
  }

  return await createLoginCredentials({ user, issuer });
};