import { resolve4, resolveMx } from "node:dns/promises";
import nodemailer from "nodemailer";
import { APPLICATION_NAME ,APP_EMAIL, APP_PASSWORD} from "../../../config.js";
import { BadRequestException, ErrorResponse } from "../../exceptions/error.exception.js";
import { EmailSubjectEnum } from "../../enum/email.enum.js";
export const UserEmailKey = ({email, subject})=>{
  return `User::${email}::${EmailSubjectEnum.CONFIRM_EMAIL}::OTP`
}

export const UserEmailTrailsKey = ({email, subject})=>{
  return `${UserEmailKey({email, subject})}::Trails`
}
// Create a transporter using SMTP
const transporter = nodemailer.createTransport({
 service: "gmail",
  auth: {
    user: APP_EMAIL,
    pass: APP_PASSWORD,
  },
});

const NO_RECORD_CODES = ["ENOTFOUND", "ENODATA"];

// Rejects addresses whose domain cannot receive mail (e.g. user@gmial.con)
export const assertEmailDomain = async (email) => {
  const domain = email.split("@").pop();
  try {
    const records = await resolveMx(domain);
    if (records.some(({ exchange }) => exchange)) return;
  } catch (err) {
    // A DNS outage on our side must not block valid users
    if (!NO_RECORD_CODES.includes(err.code)) return;
    try {
      // No MX record: mail falls back to the domain's A record
      await resolve4(domain);
      return;
    } catch (fallbackErr) {
      if (!NO_RECORD_CODES.includes(fallbackErr.code)) return;
    }
  }
  throw BadRequestException({ message: "Email domain cannot receive emails" });
};

export const sendEmail = async({
    to,
    cc,
    bcc,
    subject,
    text,
    html,
    attachments=[]
})=>{

  try {

    if(!to?.length && !cc?.length && !bcc?.length){
        throw BadRequestException({ message: "missing email recipients" })
    }

    if(!text?.length && !html?.length && !attachments?.length){
        throw BadRequestException({ message: "missing email content" })
    }

  await transporter.sendMail({
    from: `"${APPLICATION_NAME}" <${APP_EMAIL}>`, // sender address
    to, // list of recipients
    cc,
    bcc,
    subject, // subject line
    text, // plain text body
    html, // HTML body
    attachments, // array of attachments
  });
} catch (err) {
  console.error("Error while sending mail:", err);
  if (err.cause?.status) throw err;
  // EENVELOPE: the mail server refused the recipient address
  if (err.code === "EENVELOPE") {
    throw BadRequestException({ message: "Invalid email address" });
  }
  throw ErrorResponse({
    message: "Could not send the email, please try again later",
    status: 502,
  });
}


}