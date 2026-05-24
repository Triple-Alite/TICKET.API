/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Response } from 'express';
import { db } from '../services/db';
import { AuthRequest } from '../middleware/auth';
import { EmailService } from '../services/email';

/**
 * Handle new Booking creation
 */
export const createBooking = async (req: AuthRequest, res: Response) => {
  const { eventId, quantity } = req.body;
  const userId = req.user!.id; // Authenticated user ID

  if (!eventId || !quantity) {
    return res.status(400).json({
      success: false,
      message: 'Missing booking attributes. Please supply eventId and quantity.'
    });
  }

  const parsedQty = parseInt(quantity);
  if (isNaN(parsedQty) || parsedQty <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid booking quantity. Quantity must be a positive integer greater than zero.'
    });
  }

  try {
    const booking = db.createBooking({
      eventId,
      userId,
      quantity: parsedQty
    });

    const populated = db.getPopulatedBookingById(booking.id);

    if (populated) {
      EmailService.sendBookingConfirmation(populated);
    }

    return res.status(201).json({
      success: true,
      message: 'Booking completed successfully and seats reserved!',
      data: populated
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message || 'Booking transaction failed.'
    });
  }
};

/**
 * Retrieve booking catalog history
 */
export const getBookings = async (req: AuthRequest, res: Response) => {
  const userRole = req.user!.role;
  const userId = req.user!.id;

  // Rule: Users can ONLY see their own booking logs. Admins/Organizers can inspect everyone's bookings.
  let list;
  if (userRole === 'Admin' || userRole === 'Organizer') {
    list = db.getPopulatedBookings();
  } else {
    list = db.getPopulatedBookings(userId);
  }

  return res.status(200).json({
    success: true,
    data: list
  });
};

/**
 * Fetch detailed single ticket booking
 */
export const getBookingById = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const booking = db.getPopulatedBookingById(id);

  if (!booking) {
    return res.status(404).json({
      success: false,
      message: `Booking ticket "${id}" was not found.`
    });
  }

  // Auth check: Users can only pull their own records. Admins and Organizers can pull any record.
  if (req.user!.role === 'User' && booking.user?.id !== req.user!.id) {
    return res.status(403).json({
      success: false,
      message: 'Unauthorized access. You do not own this booking ticket.'
    });
  }

  return res.status(200).json({
    success: true,
    data: booking
  });
};

/**
 * Cancel an active booking (restores seat counts)
 */
export const cancelBooking = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user!.id;
  const userRole = req.user!.role;

  try {
    const cancelledBooking = db.cancelBooking(id, userId, userRole);
    const populated = db.getPopulatedBookingById(cancelledBooking.id);

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully and seats restored to event vacancy.',
      data: populated
    });
  } catch (error: any) {
    // Determine status based on authorization error vs logic error
    const status = error.message.includes('Unauthorized') ? 403 : 400;
    return res.status(status).json({
      success: false,
      message: error.message || 'Failed to cancel the booking transaction.'
    });
  }
};
