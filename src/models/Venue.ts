/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Schema, model, models } from 'mongoose';

const VenueSchema = new Schema({
  name: {
    type: String,
    required: [true, 'Venue name is required'],
    trim: true
  },
  address: {
    type: String,
    required: [true, 'Venue address is required'],
    trim: true
  },
  capacity: {
    type: Number,
    required: [true, 'Venue capacity is required'],
    min: [1, 'Capacity must be at least 1']
  }
});

export const VenueModel = models.Venue || model('Venue', VenueSchema);
