/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Response } from 'express';
import { db } from '../services/db';
import { AuthRequest } from '../middleware/auth';

/**
 * Fetch all events (supports pagination, search, and multidimensional filters)
 */
export const getEventsList = async (req: AuthRequest, res: Response) => {
  const { categoryId, venueId, search, date, page = 1, limit = 10 } = req.query;

  // Raw database filters
  const parsedFilters = {
    categoryId: categoryId as string,
    venueId: venueId as string,
    search: search as string,
    date: date as string
  };

  const allPopulatedEvents = db.getPopulatedEvents(parsedFilters);

  // Simple programmatic pagination
  const pageNum = parseInt(page as string) || 1;
  const limitNum = parseInt(limit as string) || 10;
  
  const totalItems = allPopulatedEvents.length;
  const totalPages = Math.ceil(totalItems / limitNum);
  const startIndex = (pageNum - 1) * limitNum;
  const paginatedList = allPopulatedEvents.slice(startIndex, startIndex + limitNum);

  return res.status(200).json({
    success: true,
    data: paginatedList,
    pagination: {
      currentPage: pageNum,
      limit: limitNum,
      totalItems,
      totalPages,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1
    }
  });
};

/**
 * Fetch a single event by ID
 */
export const getEventById = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const populatedEvent = db.getPopulatedEventById(id);

  if (!populatedEvent) {
    return res.status(404).json({
      success: false,
      message: `Event with ID "${id}" was not found.`
    });
  }

  return res.status(200).json({
    success: true,
    data: populatedEvent
  });
};

/**
 * Create a new Event (Organizer & Admin guard is applied in routing middleware)
 */
export const createEvent = async (req: AuthRequest, res: Response) => {
  const { title, description, dateTime, venueId, price, maxAttendees, categoryId, imageUrl } = req.body;

  if (!title || !description || !dateTime || !venueId || price === undefined || !maxAttendees || !categoryId) {
    return res.status(400).json({
      success: false,
      message: 'Missing property values. Every field is required (title, description, dateTime, venueId, price, maxAttendees, categoryId).'
    });
  }

  // Validate that event's dateTime is in the future
  const eventDate = new Date(dateTime);
  if (isNaN(eventDate.getTime())) {
    return res.status(400).json({
      success: false,
      message: 'Invalid date and time format provided for dateTime.'
    });
  }

  if (eventDate <= new Date()) {
    return res.status(400).json({
      success: false,
      message: 'Event date and time must be in the future.'
    });
  }

  // Validate relationships exist
  const venue = db.getVenueById(venueId);
  const category = db.getCategoryById(categoryId);
  
  if (!venue) {
    return res.status(400).json({ success: false, message: `Invalid venueId. Venue "${venueId}" does not exist.` });
  }
  if (!category) {
    return res.status(400).json({ success: false, message: `Invalid categoryId. Category "${categoryId}" does not exist.` });
  }

  // Fallback placeholder image if none supplied
  const finalImageUrl = imageUrl || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&auto=format&fit=crop';

  const organizerId = req.user!.id; // Derived from authenticated JWT block

  const event = db.createEvent({
    title,
    description,
    dateTime,
    venueId,
    price: Number(price),
    maxAttendees: parseInt(maxAttendees),
    categoryId,
    organizerId,
    imageUrl: finalImageUrl
  });

  const populated = db.getPopulatedEventById(event.id);

  return res.status(201).json({
    success: true,
    message: 'Event created successfully!',
    data: populated
  });
};

/**
 * Update an existing event details
 */
export const updateEvent = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const event = db.getEventById(id);

  if (!event) {
    return res.status(404).json({ success: false, message: `Event "${id}" not found.` });
  }

  // Asserting owners: Organizers can ONLY modify their own events. Admins can update any event.
  if (req.user!.role !== 'Admin' && event.organizerId !== req.user!.id) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Organizers can only modify and update events they created.'
    });
  }

  // Check relationship constraints if they are being updated
  const { venueId, categoryId, price, maxAttendees } = req.body;
  
  if (venueId) {
    const venue = db.getVenueById(venueId);
    if (!venue) return res.status(400).json({ success: false, message: `Venue "${venueId}" does not exist.` });
  }

  if (categoryId) {
    const category = db.getCategoryById(categoryId);
    if (!category) return res.status(400).json({ success: false, message: `Category "${categoryId}" does not exist.` });
  }

  const updates: any = { ...req.body };
  if (price !== undefined) updates.price = Number(price);
  if (maxAttendees !== undefined) updates.maxAttendees = parseInt(maxAttendees);

  const updatedEvent = db.updateEvent(id, updates);
  const populated = db.getPopulatedEventById(id);

  return res.status(200).json({
    success: true,
    message: 'Event updated successfully!',
    data: populated
  });
};

/**
 * Delete an event (Admin ONLY)
 */
export const deleteEvent = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const deleted = db.deleteEvent(id);

  if (!deleted) {
    return res.status(404).json({
      success: false,
      message: `Event "${id}" was not found or was already deleted.`
    });
  }

  return res.status(200).json({
    success: true,
    message: `Event "${id}" and all of its corresponding bookings were deleted successfully!`
  });
};
