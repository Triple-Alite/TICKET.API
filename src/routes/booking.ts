/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from 'express';
import { createBooking, getBookings, getBookingById, cancelBooking } from '../controllers/booking';
import { authenticateJWT } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';

const router = Router();

// Booking routes are fully guarded by authentication
router.post('/', authenticateJWT, asyncHandler(createBooking));
router.get('/', authenticateJWT, asyncHandler(getBookings));
router.get('/:id', authenticateJWT, asyncHandler(getBookingById));
router.delete('/:id', authenticateJWT, asyncHandler(cancelBooking));

export default router;
