/**
 * Authentication Middleware for RepairO Orchestrator
 * Validates JWT tokens and forwards them to microservices
 * Supports both real JWT tokens and dev mode JSON tokens
 */

import jwt from 'jsonwebtoken';
import { orchestratorConfig } from '../config/services.js';

// Helper function to parse dev mode JSON token
const parseDevModeToken = (token) => {
  try {
    const payload = JSON.parse(token);
    if (payload.sub && payload.role) {
      return {
        userId: payload.sub,
        role: payload.role,
        email: payload.email || 'dev@test.com',
        sub: payload.sub
      };
    }
    return null;
  } catch (error) {
    return null;
  }
};

export const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    let decoded;

    // First, try to parse as dev mode JSON token
    const devModeUser = parseDevModeToken(token);
    if (devModeUser) {
      decoded = devModeUser;
    } else {
      // If not dev mode, try real JWT token
      decoded = jwt.verify(token, orchestratorConfig.jwt.secret);
    }

    req.user = decoded;
    
    // Add user info to request headers for microservices
    req.headers['x-user-id'] = decoded.userId || decoded.sub;
    req.headers['x-user-role'] = decoded.role;
    req.headers['x-user-email'] = decoded.email;
    
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

export const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    try {
      let decoded;

      // First, try to parse as dev mode JSON token
      const devModeUser = parseDevModeToken(token);
      if (devModeUser) {
        decoded = devModeUser;
      } else {
        // If not dev mode, try real JWT token
        decoded = jwt.verify(token, orchestratorConfig.jwt.secret);
      }

      req.user = decoded;
      req.headers['x-user-id'] = decoded.userId || decoded.sub;
      req.headers['x-user-role'] = decoded.role;
      req.headers['x-user-email'] = decoded.email;
    } catch (error) {
      // Token is invalid but we continue without authentication
      console.warn('Invalid token in optional auth:', error.message);
    }
  }
  
  next();
};

export const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    next();
  };
};
