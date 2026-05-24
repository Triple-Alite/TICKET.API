/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Schema, model, models } from 'mongoose';

const CategorySchema = new Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    unique: true,
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Category description is required']
  }
});

export const CategoryModel = models.Category || model('Category', CategorySchema);
