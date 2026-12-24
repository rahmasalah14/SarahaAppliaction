import { NODE_ENV } from "../../config.js";

// general customized error method
export const ErrorResponse = ({
  message = "Error",
  status = 400,
  extra = undefined,
} = {}) => {
  throw new Error(message, { cause: { status, extra } });
};

// error templates
export const BadRequestException = ({ message = "BadRequestException", extra } = {}) =>
  ErrorResponse({ message, status: 400, extra });

export const UnauthorizedException = ({ message = "UnauthorizedException", extra } = {}) =>
  ErrorResponse({ message, status: 401, extra });

export const ForbiddenException = ({ message = "ForbiddenException", extra } = {}) =>
  ErrorResponse({ message, status: 403, extra });

export const NotFoundException = ({ message = "NotFoundException", extra } = {}) =>
  ErrorResponse({ message, status: 404, extra });

export const ConflictException = ({ message = "ConflictException", extra } = {}) =>
  ErrorResponse({ message, status: 409, extra });

export const TooManyRequestsException = ({ message = "TooManyRequestsException", extra } = {}) =>
  ErrorResponse({ message, status: 429, extra });

// fixed error structure
export const globalErrorHandling = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const status = error.cause?.status ?? error.status ?? 500;
  const isProduction = NODE_ENV === "production";
  const defaultErrorMessage = "Something went wrong, server error";

  if (status >= 500) {
    console.error(error);
  }

  const errorMessage =
    isProduction && status >= 500
      ? defaultErrorMessage
      : error.message || defaultErrorMessage;

  return res.status(status).json({
    status,
    errorMessage,
    extra: error.cause?.extra,
    stack: isProduction ? undefined : error.stack,
  });
};