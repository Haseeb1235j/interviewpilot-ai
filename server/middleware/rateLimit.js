import rateLimit from 'express-rate-limit';

export const rateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
  max: parseInt(process.env.RATE_LIMIT_MAX || '60', 10),
  message: {
    error: {
      message: 'Too many requests. Please try again after some time.',
      status: 429
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
});
