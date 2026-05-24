/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from 'express';
import { getEventsList, getEventById, createEvent, updateEvent, deleteEvent } from '../controllers/event';
import { authenticateJWT, authorizeRoles } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';

const router = Router();

// Public routes for exploration list and details
router.get('/', asyncHandler(getEventsList));
router.get('/:id', asyncHandler(getEventById));

// Protected routes: Only organizers or admins can create/update events.
router.post('/', authenticateJWT, authorizeRoles('Organizer', 'Admin'), asyncHandler(createEvent));
router.put('/:id', authenticateJWT, authorizeRoles('Organizer', 'Admin'), asyncHandler(updateEvent));

// Admin-only route for actual event deletion
router.delete('/:id', authenticateJWT, authorizeRoles('Admin'), asyncHandler(deleteEvent));

export default router;
