/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from 'express';
import { getUsersList, getUserById } from '../controllers/user';
import { authenticateJWT, authorizeRoles } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';

const router = Router();

router.get('/', authenticateJWT, authorizeRoles('Admin'), asyncHandler(getUsersList));
router.get('/:id', authenticateJWT, asyncHandler(getUserById));

export default router;
