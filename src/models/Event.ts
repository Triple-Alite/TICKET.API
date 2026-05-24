/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Schema, model, models } from 'mongoose';

const EventSchema = new Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Event description is required'],
    trim: true
  },
  dateTime: {
    type: Date,
    required: [true, 'Event date and time is required']
  },
  venueId: {
    type: Schema.Types.ObjectId,
    ref: 'Venue',
    required: [true, 'Venue reference is required']
  },
  price: {
    type: Number,
    required: [true, 'Ticket price is required'],
    min: [0, 'Ticket price cannot be negative']
  },
  maxAttendees: {
    type: Number,
    required: [true, 'Maximum attendees size is required'],
    min: [1, 'Maximum attendees must be at least 1']
  },
  availableSeats: {
    type: Number,
    required: [true, 'Available seats counter is required']
  },
  categoryId: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category reference is required']
  },
  organizerId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Organizer reference is required']
  },
  imageUrl: {
    type: String,
    default: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export const EventModel = models.Event || model('Event', EventSchema);
