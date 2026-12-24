import { z } from 'zod';
import { generalValidationFields } from '../../common/validation.js';

export const createMessage = (lang) => {
  return z.object({
    body: z.strictObject({
      receiverId: generalValidationFields.id(lang),
      content: z
        .string()
        .min(2, { message: "Content must be at least 2 characters" })
        .max(5000, { message: "Content must be less than 5000 characters" })
        .optional(),
    }),
    files: z
      .array(generalValidationFields.files(lang))
      .max(3, { message: "You can upload a maximum of 3 files" })
      .optional(),
  }).refine(
    (data) => data.body.content || data.files?.length,
    { message: "Message must have content or at least one attachment", path: ["body", "content"] }
  ).superRefine((data,ctx)=>{
    if(!data.body.content && !data.files?.length){
      ctx.addIssue({
        code: "custom",
        path:  ["content"],
        message: "Message must have content or at least one attachment",
      });
    }
  });
};

export const allMessages = (lang) => {
  return z.object({
    query: z.strictObject({
      type: z.enum(["0", "1", "2"]).default("0"),
      search: z.string().trim().min(1).max(100).optional(),
      page: z.coerce.number().default(1),
      limit: z.coerce.number().default(1)
    }),
  });
};
export const getMessage = (lang) => {
  return z.object({
    params: z.strictObject({
      messageId: generalValidationFields.id(lang),
    }),
  });
};

export const deleteMessage = (lang) => {
  return z.object({
    params: z.strictObject({
      messageId: generalValidationFields.id(lang),
     
    }),
  });
};