/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router, Response } from 'express';
import { db } from '../services/db';
import { authenticateJWT, authorizeRoles } from '../middleware/auth';
import { AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';

const router = Router();

router.get('/', authenticateJWT, authorizeRoles('Organizer', 'Admin'), asyncHandler(async (req: AuthRequest, res: Response) => {
  const summary = db.getAnalyticsSummary();
  return res.status(200).json({
    success: true,
    data: summary
  });
}));

export default router;
