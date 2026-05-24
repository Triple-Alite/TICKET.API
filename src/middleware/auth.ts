/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../services/db';

const JWT_SECRET = process.env.JWT_SECRET || 'tickethub-elite-jwt-secret-key-2026';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    username: string;
    email: string;
    role: 'Admin' | 'Organizer' | 'User';
  };
}

/**
 * JWT Authentication middleware
 */
export const authenticateJWT = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(412).json({
      success: false,
      message: 'Access denied. Missing Authorization block.'
    });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Invalid Authorization header format. Must be Bearer <Token>.'
    });
  }

  const token = parts[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as {
      id: string;
      username: string;
      email: string;
      role: 'Admin' | 'Organizer' | 'User';
    };

    // Verify user still exists in DB
    const user = db.getUserById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. Associated user does not exist.'
      });
    }

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid, corrupted, or expired Authentication token.'
    });
  }
};

/**
 * Role-based authorization guard
 */
export const authorizeRoles = (...roles: ('Admin' | 'Organizer' | 'User')[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Restricted to roles [${roles.join(', ')}]. Current role: [${req.user.role}].`
      });
    }

    next();
  };
};
