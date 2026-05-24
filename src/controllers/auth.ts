/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../services/db';
import { AuthRequest } from '../middleware/auth';

const JWT_SECRET = process.env.JWT_SECRET || 'tickethub-elite-jwt-secret-key-2026';

/**
 * Register a new user
 */
export const register = async (req: AuthRequest, res: Response) => {
  const { username, email, password, role } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Missing required credentials: username, email, and password are all required.'
    });
  }

  // Check email address duplicated
  const existingUser = db.getUserByEmail(email);
  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: 'Email address is already registered. Please login or select another email.'
    });
  }

  // Validate password length
  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters in length.'
    });
  }

  // Hash password using bcrypt
  const salt = bcrypt.genSaltSync(10);
  const hashedPassword = bcrypt.hashSync(password, salt);

  // Default to User if role unspecified or invalid
  let assignedRole: 'Admin' | 'Organizer' | 'User' = 'User';
  if (role && ['Admin', 'Organizer', 'User'].includes(role)) {
    assignedRole = role as any;
  }

  const userObj = db.createUser({
    username,
    email,
    password: hashedPassword,
    role: assignedRole
  });

  // Extract password from response output
  const { password: _, ...releasedUser } = userObj;

  // Sign JWT Token
  const token = jwt.sign(
    { id: userObj.id, username: userObj.username, email: userObj.email, role: userObj.role },
    JWT_SECRET,
    { expiresIn: '72h' }
  );

  return res.status(201).json({
    success: true,
    message: 'User registered successfully!',
    token,
    user: releasedUser
  });
};

/**
 * Authenticate existing member
 */
export const login = async (req: AuthRequest, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Missing credentials. Both email and password fields are required.'
    });
  }

  const user = db.getUserByEmail(email);
  if (!user || !user.password) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials. User with this email does not exist.'
    });
  }

  // Compare passwords
  const passwordValid = bcrypt.compareSync(password, user.password);
  if (!passwordValid) {
    return res.status(401).json({
      success: false,
      message: 'Invalid password. Authentication match failed.'
    });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '72h' }
  );

  const { password: _, ...releasedUser } = user;

  return res.status(200).json({
    success: true,
    message: 'Login successful!',
    token,
    user: releasedUser
  });
};

/**
 * Retrieve authenticated user profile status
 */
export const getProfile = async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Unauthenticated.' });
  }

  const user = db.getUserById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User profile not found.' });
  }

  const { password, ...releasedProfile } = user;
  return res.status(200).json({
    success: true,
    user: releasedProfile
  });
};
