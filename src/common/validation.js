import { z } from "zod";
import { GenderEnum } from "./enum/user.gender.js";
import { LanguageEnum } from "./enum/security.enum.js";
import mongoose from "mongoose";

const matchFields = ({original, copy, data, ctx, lang}) => {
  if (data[original] !== data[copy]) {
    ctx.addIssue({
      code: "custom",
      path: [copy],
      message:
        lang === LanguageEnum.EN
          ? `${copy} must match ${original}`
          : `يجب أن يتطابق ${copy} مع ${original}`,
    });
  }
};

export const generalValidationFields = {
  email: ()=> z.email({
    message: "Please enter a valid email address",
  }),

  password: ()=> z.string().min(8).max(16),

  username: (lang) =>
    z
      .string()
      .min(
        8,
        {
          message:
            lang === LanguageEnum.EN
              ? "Username must be at least 8 characters long"
              : "يجب ألا يقل اسم المستخدم عن 8 أحرف",
        }
      )
      .max(16),

  phone: () => z.e164(), 
  files: (lang) =>
  z.object({
    fieldname: z.string(),
    originalname: z.string(),
    mimetype: z.string(),
    size: z.number().max(5 * 1024 * 1024, { message: "File must be less than 5MB" }),
    finalPath: z.string(),
  })
        ,
  gender: () => z.enum(GenderEnum),
    id:()=> z.string().refine((data)=>{return mongoose.Types.ObjectId.isValid(data)},{message:"Invalid id"})
  ,
  confirmPassword: () => z.string().min(8).max(16),
  otp: () =>
  z.string().length(6, {
    message: "OTP must be exactly 6 digits",
  }).regex(/^\d{6}$/, {
    message: "OTP must contain only numbers",
  }),
  matchFields,

};