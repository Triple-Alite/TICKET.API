/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from 'express';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../controllers/category';
import { authenticateJWT, authorizeRoles } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';

const router = Router();

router.get('/', asyncHandler(getCategories));
router.post('/', authenticateJWT, authorizeRoles('Organizer', 'Admin'), asyncHandler(createCategory));
router.put('/:id', authenticateJWT, authorizeRoles('Admin'), asyncHandler(updateCategory));
router.delete('/:id', authenticateJWT, authorizeRoles('Admin'), asyncHandler(deleteCategory));

export default router;
