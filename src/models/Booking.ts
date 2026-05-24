/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Schema, model, models } from 'mongoose';

const BookingSchema = new Schema({
  bookingReference: {
    type: String,
    required: [true, 'Booking reference ticket is required'],
    unique: true,
    trim: true
  },
  eventId: {
    type: Schema.Types.ObjectId,
    ref: 'Event',
    required: [true, 'Event reference is required']
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User reference is required']
  },
  quantity: {
    type: Number,
    required: [true, 'Booking ticket quantity is required'],
    min: [1, 'Must book at least 1 ticket']
  },
  totalPrice: {
    type: Number,
    required: [true, 'Total price is required'],
    min: [0, 'Total price cannot be negative']
  },
  bookingDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['Confirmed', 'Cancelled'],
    default: 'Confirmed'
  },
  qrCodeDataUrl: {
    type: String
  }
});

export const BookingModel = models.Booking || model('Booking', BookingSchema);
