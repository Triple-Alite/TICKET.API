/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Response } from 'express';
import { db } from '../services/db';
import { AuthRequest } from '../middleware/auth';

export const getVenues = async (req: AuthRequest, res: Response) => {
  const venues = db.getVenues();
  return res.status(200).json({ success: true, data: venues });
};

export const createVenue = async (req: AuthRequest, res: Response) => {
  const { name, address, capacity } = req.body;
  if (!name || !address || capacity === undefined) {
    return res.status(400).json({ success: false, message: 'Missing parameters: name, address, and capacity are required.' });
  }

  const parsedCapacity = parseInt(capacity);
  if (isNaN(parsedCapacity) || parsedCapacity <= 0) {
    return res.status(400).json({ success: false, message: 'Capacity must be a positive integer.' });
  }

  const venue = db.createVenue({ name, address, capacity: parsedCapacity });
  return res.status(201).json({ success: true, message: 'Venue created successfully!', data: venue });
};

export const updateVenue = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const updates = { ...req.body };
  if (updates.capacity !== undefined) {
    updates.capacity = parseInt(updates.capacity);
    if (isNaN(updates.capacity) || updates.capacity <= 0) {
      return res.status(400).json({ success: false, message: 'Capacity must be a positive number.' });
    }
  }

  const updated = db.updateVenue(id, updates);
  if (!updated) {
    return res.status(404).json({ success: false, message: `Venue "${id}" not found.` });
  }
  return res.status(200).json({ success: true, message: 'Venue updated successfully!', data: updated });
};

export const deleteVenue = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const success = db.deleteVenue(id);
  if (!success) {
    return res.status(404).json({ success: false, message: `Venue "${id}" not found.` });
  }
  return res.status(200).json({ success: true, message: 'Venue deleted!' });
};
