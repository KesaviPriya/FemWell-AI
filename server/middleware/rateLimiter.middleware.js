import { RateLimiterMemory } from 'rate-limiter-flexible';
import { errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';

// General rate limiter: 100 requests per 15 minutes (900 seconds)
const generalLimiter = new RateLimiterMemory({
  points: 100,
  duration: 900,
  blockDuration: 60 // Block for 1 minute when limit is exceeded
});

// AI endpoints rate limiter: 5 requests per hour (3600 seconds)
const aiLimiter = new RateLimiterMemory({
  points: 5,
  duration: 3600,
  blockDuration: 300 // Block for 5 minutes when limit is exceeded
});

/**
 * Limit general requests.
 */
export const generalRateLimiter = (req, res, next) => {
  generalLimiter
    .consume(req.ip)
    .then(() => next())
    .catch(() => {
      res.status(429).json(
        errorResponse(
          'Too many requests. Please try again later.',
          ERROR_CODES.RATE_LIMIT_EXCEEDED
        )
      );
    });
};

/**
 * Limit AI queries.
 */
export const aiRateLimiter = (req, res, next) => {
  aiLimiter
    .consume(req.ip)
    .then(() => next())
    .catch(() => {
      res.status(429).json(
        errorResponse(
          'Too many requests. Please try again later.',
          ERROR_CODES.RATE_LIMIT_EXCEEDED
        )
      );
    });
};

// Gemini API rate limiter: max 20 calls per user per hour (3600 seconds)
const geminiLimiter = new RateLimiterMemory({
  points: 20,
  duration: 3600,
  blockDuration: 60 // Block for 1 minute
});

/**
 * Limit Gemini API queries per user per hour.
 */
export const geminiRateLimiter = (req, res, next) => {
  const key = req.user ? req.user.id : req.ip;
  geminiLimiter
    .consume(key)
    .then(() => next())
    .catch(() => {
      res.status(429).json(
        errorResponse(
          'Gemini rate limit exceeded. Max 20 queries per hour.',
          ERROR_CODES.RATE_LIMIT_EXCEEDED
        )
      );
    });
};

