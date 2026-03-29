const rateLimit = require('express-rate-limit');

// General: 100 requests per 15 min per IP
const general = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, slow down' },
  standardHeaders: true,
  legacyHeaders: false,
});

// OCR: 10 scans per 15 min per IP (Google Vision API costs money)
const ocr = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'OCR limit reached, try again in 15 minutes' },
});

module.exports = { general, ocr };
