import jwt from 'jsonwebtoken';
import axios from 'axios';

/**
 * Authentication middleware for Posting Discovery service
 * Validates JWT tokens and extracts user information
 */

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production';
const USER_MANAGEMENT_URL = process.env.USER_MANAGEMENT_URL || 'http://user-management:3000';

export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ message: 'Access token required' });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Get user details from User Management service
    try {
      const userResponse = await axios.get(`${USER_MANAGEMENT_URL}/api/users/${decoded.userId}`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 5000
      });
      
      req.user = {
        id: userResponse.data.user._id,
        email: userResponse.data.user.email,
        firstName: userResponse.data.user.firstName,
        lastName: userResponse.data.user.lastName,
        role: userResponse.data.user.role || 'user'
      };
    } catch (userError) {
      console.error('Error fetching user details:', userError.message);
      // If we can't fetch user details, still allow the request with basic token info
      req.user = {
        id: decoded.userId,
        email: decoded.email || 'unknown@example.com'
      };
    }
    
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(403).json({ message: 'Invalid token' });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(403).json({ message: 'Token expired' });
    } else {
      console.error('Authentication error:', error);
      return res.status(500).json({ message: 'Authentication error' });
    }
  }
};

export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET);
      
      try {
        const userResponse = await axios.get(`${USER_MANAGEMENT_URL}/api/users/${decoded.userId}`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 5000
        });
        
        req.user = {
          id: userResponse.data.user._id,
          email: userResponse.data.user.email,
          firstName: userResponse.data.user.firstName,
          lastName: userResponse.data.user.lastName,
          role: userResponse.data.user.role || 'user'
        };
      } catch (userError) {
        console.warn('Could not fetch user details for optional auth:', userError.message);
        req.user = {
          id: decoded.userId,
          email: decoded.email || 'unknown@example.com'
        };
      }
    }
    
    next();
  } catch (error) {
    // For optional auth, we continue without authentication
    console.warn('Optional authentication failed:', error.message);
    next();
  }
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
