import rateLimit from 'express-rate-limit';

const options = { windowMs: 15 * 60 * 1000, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Too many requests, please try again in a few minutes' } };

// Coarse limit before login is checked. It is high because people on one network can share an IP.
export const ipLimiter = rateLimit({ ...options, limit: 1000 });

// The real limit: counted per signed-in user, so one person can't use up everyone's allowance.
export const userLimiter = rateLimit({ ...options, limit: 300, keyGenerator: (req) => req.user.id });
