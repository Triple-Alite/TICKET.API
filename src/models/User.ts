/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Schema, model, models } from 'mongoose';

const UserSchema = new Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    trim: true,
    minlength: [3, 'Username must be at least 3 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  role: {
    type: String,
    enum: ['Admin', 'Organizer', 'User'],
    default: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export const UserModel = models.User || model('User', UserSchema);
