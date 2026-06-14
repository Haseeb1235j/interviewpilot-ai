import { detectEthicsViolation, ETHICS_REFUSAL } from '../ai/guardrails.js';
import logger from '../utils/logger.js';

// Simple HTML/Script tag stripping function
function sanitizeString(str) {
  if (typeof str !== 'string') return str;
  return str.replace(/<[^>]*>/g, ''); // Strip HTML tags
}

// Recursively sanitize all string fields in request body/query
function sanitizeObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      if (typeof obj[key] === 'string') {
        obj[key] = sanitizeString(obj[key]);
      } else if (typeof obj[key] === 'object') {
        sanitizeObject(obj[key]);
      }
    }
  }
  return obj;
}

// Deeply scan object to detect any ethics violations
function findEthicsViolation(obj) {
  if (!obj || typeof obj !== 'object') return false;
  
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      if (typeof obj[key] === 'string') {
        if (detectEthicsViolation(obj[key])) {
          return true;
        }
      } else if (typeof obj[key] === 'object') {
        if (findEthicsViolation(obj[key])) {
          return true;
        }
      }
    }
  }
  return false;
}

export function ethicsGuard(req, res, next) {
  // 1. Sanitize incoming request data by stripping HTML/scripts
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }
  if (req.query) {
    req.query = sanitizeObject(req.query);
  }

  // 2. Check for ethics violations (cheating, live support, forged materials)
  if (req.body && findEthicsViolation(req.body)) {
    logger.warn(`Ethics violation detected on path: ${req.path}`);
    return res.status(200).json(ETHICS_REFUSAL); // Return warning and refusal block
  }

  next();
}
