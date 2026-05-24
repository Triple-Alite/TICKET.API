/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from 'express';
import { register, login, getProfile } from '../controllers/auth';
import { authenticateJWT } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';

const router = Router();

router.post('/register', asyncHandler(register));
router.post('/login', asyncHandler(login));
router.get('/profile', authenticateJWT, asyncHandler(getProfile));

export default router;
