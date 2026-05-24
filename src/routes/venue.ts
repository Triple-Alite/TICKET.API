/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from 'express';
import { getVenues, createVenue, updateVenue, deleteVenue } from '../controllers/venue';
import { authenticateJWT, authorizeRoles } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';

const router = Router();

router.get('/', asyncHandler(getVenues));
router.post('/', authenticateJWT, authorizeRoles('Organizer', 'Admin'), asyncHandler(createVenue));
router.put('/:id', authenticateJWT, authorizeRoles('Admin'), asyncHandler(updateVenue));
router.delete('/:id', authenticateJWT, authorizeRoles('Admin'), asyncHandler(deleteVenue));

export default router;
