/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Response } from 'express';
import { db } from '../services/db';
import { AuthRequest } from '../middleware/auth';

export const getCategories = async (req: AuthRequest, res: Response) => {
  const categories = db.getCategories();
  return res.status(200).json({ success: true, data: categories });
};

export const createCategory = async (req: AuthRequest, res: Response) => {
  const { name, description } = req.body;
  if (!name || !description) {
    return res.status(400).json({ success: false, message: 'Missing arguments: name and description are required.' });
  }

  const category = db.createCategory({ name, description });
  return res.status(201).json({ success: true, message: 'Category added!', data: category });
};

export const updateCategory = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const updated = db.updateCategory(id, req.body);
  if (!updated) {
    return res.status(404).json({ success: false, message: `Category "${id}" not found.` });
  }
  return res.status(200).json({ success: true, message: 'Category updated!', data: updated });
};

export const deleteCategory = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const success = db.deleteCategory(id);
  if (!success) {
    return res.status(404).json({ success: false, message: `Category "${id}" not found.` });
  }
  return res.status(200).json({ success: true, message: 'Category deleted!' });
};
