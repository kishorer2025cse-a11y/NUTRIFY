const limiter = require('express-rate-limit');

const rateLimit = limiter.rateLimit({
    windowMs: 5 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many authentication attempts. Please try again in a few minutes.' }
});

module.exports = rateLimit;
