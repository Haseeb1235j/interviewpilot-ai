import rateLimit from 'express-rate-limit';

export const rateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || 60,
  standardHeaders: 'draft-7',   // required in v7 for RateLimit headers
  legacyHeaders: false,
  message: {
    error: 'Too many requests',
    retryAfter: 60
  }
});
