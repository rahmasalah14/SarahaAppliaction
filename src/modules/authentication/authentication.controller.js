import { Router } from "express";
import { successResponse } from "../../common/utils/success.response.js";
import {
  confirmEmail,
  login,
  resendConfirmEmail,
  signup,
  signupWithGmail,
  requestForgotPasswordCode,
} from "./authentication.service.js";
import * as validators from "./authentication.validation.js";
import { validation } from "../../middleware/validation.middleware.js";
import { generateLimiter } from "../../common/utils/limiter.js";

const router = Router();
const issuerOf = (req) => `${req.protocol}://${req.get("host")}`;

const loginLimiter = generateLimiter({
  name: "login",
  limit: 5,
  ttl: 5,
});

router.post("/signup", validation(validators.signup), async (req, res) => {
  const data = await signup(req.validate.body);
  return successResponse({
    res,
    status: 201,
    data,
    message: "Confirmation code sent, please confirm your email",
  });
});

router.patch(
  "/confirm-email",
  validation(validators.confirmEmail),
  async (req, res) => {
    const data = await confirmEmail(req.validate.body);
    return successResponse({
      res,
      data,
      message: "Email confirmed successfully",
    });
  },
);

router.patch(
  "/resend-confirm-email",
  validation(validators.resendConfirmEmail),
  async (req, res) => {
    const data = await resendConfirmEmail(req.validate.body);
    return successResponse({
      res,
      data,
      message: "Confirmation email sent successfully",
    });
  },
);

router.patch(
  "/request-forget-password-code",
  validation(validators.resendConfirmEmail),
  async (req, res) => {
    const data = await requestForgotPasswordCode(req.validate.body);
    return successResponse({
      res,
      status: 201,
      data,
    });
  },
);

router.post("/signup-with-gmail", async (req, res) => {
  const { status, tokens } = await signupWithGmail(req.body, issuerOf(req));
  return successResponse({
    res,
    status,
    data: tokens,
    message:
      status === 201
        ? "User signed up successfully"
        : "User logged in successfully",
  });
});

router.post(
  "/login",
  loginLimiter,
  validation(validators.login),
  async (req, res) => {
    const data = await login(req.validate.body, issuerOf(req));

    return successResponse({
      res,
      data,
      message: "User logged in successfully",
    });
  },
);

export default router;