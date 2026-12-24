import { z } from "zod";
import { generalValidationFields } from "../../common/validation.js";

export const loginSchema = (lang) => {
  return z.object({
    email: generalValidationFields.email(lang),
    password: generalValidationFields.password(lang),
  });
};

export const login = (lang) => {
  return z.object({
    body: loginSchema(lang),
    // query: z.strictObject({
    //   lang: z.enum(["ar", "en"]).default("en"),
    //   darkMode: z.coerce.boolean(),
    //   darkMode: z.stringbool(),
    // }),
  });
};

export const signup = (lang) => {
  return z.object({
    body: loginSchema(lang)
      .safeExtend({
        username: generalValidationFields.username(lang),
        phone: generalValidationFields.phone(lang),
        gender: generalValidationFields.gender(lang),
        confirmPassword: generalValidationFields.password(lang),
      })
      .superRefine((data, ctx) => {
        generalValidationFields.matchFields({
          original: "password",
          copy: "confirmPassword",
          data,
          ctx,
        });
        // if (data.username.includes(" ")) {
        //   ctx.addIssue({
        //     code: "custom",
        //     path: ["username"],
        //     message: "username must contain 2 parts",
        //   });
        // }
      }),
  });
};

export const confirmEmail = (lang) => {
  return z.object({
    body: z.strictObject({
      email: generalValidationFields.email(lang),
      otp: generalValidationFields.otp(lang),
    })
  });
};


export const resendConfirmEmail = (lang) => {
  return z.object({
    body: z.strictObject({
      email: generalValidationFields.email(lang),
    })
  });
};

// .catchall(z.number())

// gender: z.union([
//   z.literal(GenderEnum.MALE),
//   z.literal(GenderEnum.FEMALE)
// ]),

/*
.refine((data)=>{
    return data.password == data.confirmPassword
},{message:"password mismatch with confirmation password"})

*/
