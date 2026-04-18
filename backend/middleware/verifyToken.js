const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

/**
 * Verify JWT token and attach decoded user to req.
 * Sets req.user = { id, role } for downstream handlers.
 */
const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Access denied — no token provided',
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user payload to request (Normalizing 'teacher' to 'lecturer')
    req.user = {
      id: decoded.id,
      role: decoded.role === 'teacher' ? 'lecturer' : decoded.role,
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Token has expired — please login again',
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: 'Invalid token',
      });
    }

    logger.error(`Token verification error: ${error.message}`);
    return res.status(500).json({
      success: false,
      error: 'Token verification failed',
    });
  }
};

/**
 * Restrict access to specific roles.
 * Usage: authorizeRoles('lecturer')  or  authorizeRoles('student', 'lecturer')
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Access denied — role "${req.user?.role}" is not authorized`,
      });
    }
    next();
  };
};

module.exports = { verifyToken, authorizeRoles };
