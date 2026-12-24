import { ACCESS_TOKEN_EXPIRES_IN } from "../../config.js";
import * as userRepo from "../../common/repository/user.repository.js";
import { ConflictException } from "../../common/exceptions/error.exception.js";
import {
  createLoginCredentials,
  createRevokeToken,
  userBaseRevokeTokenKey,
} from "../../common/security/token.security.js";
import { keys, del } from "../../common/services/index.js";
import { LogoutEnum } from "../../common/enum/security.enum.js";

// ==================== PROFILE ====================

export const profile = async (user) => {
  return user;
};

// ==================== UPDATE ====================

export const update = async (user, updateData) => {
  const account = await userRepo.findByIdAndUpdate({
    id: user._id,
    data: updateData,
    options: { new: true, runValidators: true },
  });
  return account;
};

// ==================== ROTATE TOKEN ====================

export const rotateToken = async (payload, user, issuer) => {
  const accessExpiresAt = (payload.iat + ACCESS_TOKEN_EXPIRES_IN) * 1000;
  const now = Date.now();

  if (now < accessExpiresAt - 5 * 60 * 1000) {
    throw ConflictException({
      message: "Current access token is still valid",
    });
  }

  const data = await createLoginCredentials({ user, issuer });
  await createRevokeToken({ payload });
  return data;
};

// ==================== LOGOUT ====================

export const logout = async (payload, user, { action = LogoutEnum.DEVICE } = {}) => {
  switch (action) {
    case LogoutEnum.ALL: {
      user.changeCredentialsTime = new Date();
      await user.save();

      const revokedKeys = await keys({
        prefix: userBaseRevokeTokenKey({ userId: payload.sub }),
      });
      if (revokedKeys.length) {
        await del({ key: revokedKeys });
      }
      break;
    }
    default:
      await createRevokeToken({ payload });
      break;
  }
};