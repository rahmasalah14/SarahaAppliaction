import { Router } from "express";
import { createMessage, deleteMessage, getAllMessages, getMessage } from "./message.service.js";
import { successResponse } from "../../common/utils/success.response.js";
import {
  fileValidation,
  localFileUpload,
} from "../../common/utils/multer/local.multer.js";
import { uploadMiddleware } from "../../middleware/multer.middleware.js";
import { validation } from "../../middleware/validation.middleware.js";
import * as validators from "./message.validation.js";
import { decodeToken } from '../../common/security/token.security.js'
import { authentication } from "../../middleware/authentication.middleware.js";

const router = Router();

router.post(
  "/",
  async (req, res, next) => {
    try {
      const authorization = req.headers["authorization"];
      if (authorization) {
        const [, credential] = authorization.split(" ");
        const { user, payload } = await decodeToken({ authorization: credential });
        req.user = user;
        req.payload = payload;
      }
      return next();
    } catch (err) {
      return next(err);
    }
  },
  uploadMiddleware({
    multerMiddleware: localFileUpload().array("attachment", 3),
    validation: fileValidation.images,
    customPath: "messages",
    isRequired: false,
  }),
  validation(validators.createMessage),
  async (req, res, next) => {
    try {
      const data = await createMessage(req.body, req.files, req.user);
      return successResponse({ res, status: 201, message: "Message created successfully", data });
    } catch (err) {
      next(err);
    }
  },
);
router.get(
  "/",
  authentication()
  ,
  validation(validators.allMessages),
  async (req, res, next) => {
    try {
      const data = await getAllMessages(req.validate.query,req.user);
      return successResponse({ res, status: 200, message: "Messages retrieved successfully", data });
    } catch (err) {
      next(err);
    }
  },
);
router.get(
  "/:messageId",
  authentication(),
  validation(validators.getMessage),
  async (req, res, next) => {
    try {
      const data = await getMessage(req.params, req.user);
      return successResponse({ res, status: 200, message: "Message retrieved successfully", data });
    } catch (err) {
      next(err);
    }
  },
);
router.delete(
  "/:messageId",
  authentication()
  ,
  validation(validators.deleteMessage),
  async (req, res, next) => {
    try {
      const data = await deleteMessage(req.validate.params,req.user);
      return successResponse({ res, status: 200, message: "Messages deleted successfully", data });
    } catch (err) {
      next(err);
    }
  },
);
export default router;
