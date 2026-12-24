import multer from "multer";
import { BadRequestException } from "../common/exceptions/error.exception.js";
import { processMulterUpload } from "../common/utils/multer/local.multer.js";

export const uploadMiddleware = ({ isRequired = true, multerMiddleware, customPath, validation = [] }) => {
  return (req, res, next) => {
    multerMiddleware(req, res, async (err) => {
      if (err) {
        const status = err instanceof multer.MulterError ? 400 : err.cause?.status ?? 500;
        return next(new Error(err.message, { cause: { status } }));
      }

      try {
        const hasFile = Boolean(req.file) || Object.values(req.files ?? {}).flat().length > 0;

        if (isRequired && !hasFile) {
          BadRequestException({ message: "file is required" }); // throws
        }

        await processMulterUpload({ req, customPath, validation });
      } catch (error) {
        return next(error);
      }
      next();
    });
  };
};