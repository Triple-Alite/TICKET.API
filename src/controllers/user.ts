/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Response } from 'express';
import { db } from '../services/db';
import { AuthRequest } from '../middleware/auth';

/**
 * Fetch all registered users (Admin only)
 */
export const getUsersList = async (req: AuthRequest, res: Response) => {
  const users = db.getUsers();
  
  // Clean all sensitive fields
  const safeUsers = users.map(u => {
    const { password, ...cleaned } = u;
    return cleaned;
  });

  return res.status(200).json({
    success: true,
    data: safeUsers
  });
};

/**
 * Fetch single user profile by ID (Admin or current user owner)
 */
export const getUserById = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  
  // Authorization constraint
  if (req.user!.role !== 'Admin' && req.user!.id !== id) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. You can only inspect your own user record.'
    });
  }

  const user = db.getUserById(id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: `User with ID "${id}" does not exist.`
    });
  }

  const { password, ...safeUser } = user;
  return res.status(200).json({
    success: true,
    data: safeUser
  });
};
