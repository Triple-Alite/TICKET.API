/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router, Request, Response } from 'express';
import { EmailService } from '../services/email';
import { asyncHandler } from '../middleware/error';

const router = Router();

router.get('/', asyncHandler(async (req: Request, res: Response) => {
  const logs = EmailService.getLogs();
  return res.status(200).json({
    success: true,
    data: logs
  });
}));

export default router;
