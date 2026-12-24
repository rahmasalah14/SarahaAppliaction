import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import geoip from "geoip-lite";
import client from "../../DB/redis.connection.js";
import { successResponse } from "./success.response.js";

// GeoIP
function fromWhere(ip) {
  try {
    return geoip.lookup(ip);
  } catch {
    return null;
  }
}

// Check country middleware
export function checkCountry(req, res, next) {
  const ip = req.ip;

  if (
    process.env.NODE_ENV === "development" &&
    ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(ip)
  ) {
    return next();
  }

  const data = fromWhere(ip);

  if (data?.country !== "EG") {
    return res.status(403).json({
      message: "Access denied",
    });
  }

  next();
}

// Custom Redis Store Factory
const createStore = (name) => {
  const prefix = `rate-limit:${name}:`;

  return {
    init(options) {
      this.windowMs = options.windowMs;
    },

    async increment(key) {
      const redisKey = prefix + key;

      const count = await client.incr(redisKey);

      if (count === 1) {
        await client.pExpire(redisKey, this.windowMs);
      }

      let ttl = await client.pTTL(redisKey);

      if (ttl < 0) {
        await client.pExpire(redisKey, this.windowMs);
        ttl = this.windowMs;
      }

      return {
        totalHits: count,
        resetTime: new Date(Date.now() + ttl),
      };
    },

    async decrement(key) {
      const redisKey = prefix + key;

      if (await client.exists(redisKey)) {
        await client.decr(redisKey);
      }
    },

    async resetKey(key) {
      await client.del(prefix + key);
    },
  };
};

// Generate Rate Limiter
// name لازم يكون مختلف لكل limiter
export const generateLimiter = ({
  name = "global",
  ttl = 60, // بالدقايق
  message = "Too Many Requests",
  status = 429,
  standardHeaders = "draft-8",
  skipSuccessfulRequests = false,
  skipFailedRequests = false,
  limit = 1000,
} = {}) => {
  const windowMs = ttl * 60 * 1000;

  return rateLimit({
    windowMs,
    limit,

    standardHeaders,
    legacyHeaders: false,

    skipSuccessfulRequests,
    skipFailedRequests,

    handler: (req, res) => {
      return successResponse({
        res,
        message,
        status,
      });
    },

    keyGenerator: (req) => ipKeyGenerator(req.ip, 52),

    store: createStore(name),
  });
};