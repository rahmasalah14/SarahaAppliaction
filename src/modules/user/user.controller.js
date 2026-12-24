import { Router } from "express";
import { successResponse } from "../../common/utils/success.response.js";
import { logout, profile, rotateToken, update } from "./user.service.js";
import {
  authentication,
  authorization,
} from "../../middleware/authentication.middleware.js";
import { TokenTypeEnum } from "../../common/enum/security.enum.js";
import { RoleEnum } from "../../common/enum/user.gender.js";
import {
  fileValidation,
  localFileUpload,
} from "../../common/utils/multer/local.multer.js";
import { uploadMiddleware } from "../../middleware/multer.middleware.js";

const router = Router();

router.get("/", authentication(), async (req, res, next) => {
  const data = await profile(req.user);
  return successResponse({
    res,
    data,
    message: "User profile fetched successfully",
  });
});

router.patch(
  "/profile-image",
  authentication(),
  uploadMiddleware({
    multerMiddleware: localFileUpload({
      maxFileSize: 2
    }).single("attachment"),
    customPath: "users/profile",
    validation: fileValidation.images
  }),
  async (req, res, next) => {
    req.user.image = req.file.finalPath;
    await req.user.save();
    return successResponse({
      res,
      data: { user: req.user },
    });
  },
);

router.patch(
  "/",
  authentication(),
  authorization([RoleEnum.ADMIN]),
  async (req, res, next) => {
    const data = await update(req.user, req.body);
    return successResponse({
      res,
      data,
      message: "User profile updated successfully",
    });
  },
);

router.post(
  "/rotate-token",
  authentication(TokenTypeEnum.REFRESH),
  async (req, res, next) => {
    const data = await rotateToken(
      req.payload,
      req.user,
      `${req.protocol}://${req.host}`,
    );
    return successResponse({
      res,
      data,
      message: "Token rotated successfully",
    });
  },
);

router.post("/logout", authentication(), async (req, res, next) => {
  const data = await logout(req.payload, req.user, req.body);
  return successResponse({
    res,
    data,
    message: "User logged out successfully",
  });
});
export default router;
