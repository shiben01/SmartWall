const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/jwt');
const User = require('../models/User');

/**
 * Extracts and validates the raw Bearer token from the Authorization header.
 */
function parseAuthHeader(authHeader) {
  if (!authHeader || typeof authHeader !== 'string') {
    return { token: null, error: 'missing' };
  }

  const trimmed = authHeader.trim();
  if (!trimmed) {
    return { token: null, error: 'missing' };
  }

  const parts = trimmed.split(/\s+/);
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
    return { token: null, error: 'malformed' };
  }

  const token = parts[1].replace(/^["']|["']$/g, '').trim();
  if (!token || token === 'null' || token === 'undefined') {
    return { token: null, error: 'malformed' };
  }

  return { token, error: null };
}

/**
 * Maps jsonwebtoken verification errors to clear, distinct client messages.
 */
function getJwtErrorDetails(err) {
  if (err.name === 'TokenExpiredError') {
    return {
      code: 'TOKEN_EXPIRED',
      message: 'Your session has expired. Please log in again.'
    };
  }
  if (err.name === 'JsonWebTokenError') {
    if (err.message === 'invalid signature') {
      return {
        code: 'INVALID_SIGNATURE',
        message: 'Invalid authentication token signature. Please log in again.'
      };
    }
    return {
      code: 'MALFORMED_TOKEN',
      message: 'Malformed authentication token. Please log in again.'
    };
  }
  if (err.name === 'NotBeforeError') {
    return {
      code: 'TOKEN_NOT_ACTIVE',
      message: 'Authentication token is not active yet.'
    };
  }
  return {
    code: 'INVALID_TOKEN',
    message: 'Invalid authentication token. Please log in again.'
  };
}

const protect = async (req, res, next) => {
  const { token, error } = parseAuthHeader(req.headers.authorization);

  if (error === 'missing') {
    return res.status(401).json({
      success: false,
      code: 'NO_TOKEN',
      message: 'Access denied. Authentication token missing.'
    });
  }

  if (error === 'malformed' || !token) {
    return res.status(401).json({
      success: false,
      code: 'MALFORMED_TOKEN',
      message: 'Malformed authentication token. Please log in again.'
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select('-passwordHash');

    if (!user) {
      return res.status(401).json({
        success: false,
        code: 'USER_NOT_FOUND',
        message: 'The user belonging to this token no longer exists. Please log in again.'
      });
    }

    if (user.status === 'disabled') {
      return res.status(403).json({
        success: false,
        code: 'ACCOUNT_DISABLED',
        message: 'Your account has been deactivated. Please contact administrator.'
      });
    }

    req.user = user;
    next();
  } catch (err) {
    const details = getJwtErrorDetails(err);
    return res.status(401).json({
      success: false,
      code: details.code,
      message: details.message
    });
  }
};

const optionalAuth = async (req, res, next) => {
  const { token } = parseAuthHeader(req.headers.authorization);

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-passwordHash');
    } catch (err) {
      // Ignore token failure for optional auth
    }
  }
  next();
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'Admin') {
    return res.status(403).json({
      success: false,
      message: 'Permission denied. Administrator privileges required.'
    });
  }
  next();
};

module.exports = {
  protect,
  optionalAuth,
  requireAdmin
};
