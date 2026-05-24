/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Admin' | 'Organizer' | 'User';

export interface User {
  id: string;
  username: string;
  email: string;
  password?: string; // Opt out when sending responses
  role: UserRole;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Venue {
  id: string;
  name: string;
  address: string;
  capacity: number;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  dateTime: string;
  venueId: string;
  price: number;
  maxAttendees: number;
  availableSeats: number;
  categoryId: string;
  organizerId: string;
  imageUrl: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  bookingReference: string;
  eventId: string;
  userId: string;
  quantity: number;
  totalPrice: number;
  bookingDate: string;
  status: 'Confirmed' | 'Cancelled';
  qrCodeDataUrl?: string;
}

// Populate interface types for API outputs
export interface PopulatedEvent {
  id: string;
  title: string;
  description: string;
  dateTime: string;
  venue: Venue | null;
  price: number;
  maxAttendees: number;
  availableSeats: number;
  category: Category | null;
  organizer: Omit<User, 'password'> | null;
  imageUrl: string;
  createdAt: string;
}

export interface PopulatedBooking {
  id: string;
  bookingReference: string;
  event: PopulatedEvent | null;
  user: Omit<User, 'password'> | null;
  quantity: number;
  totalPrice: number;
  bookingDate: string;
  status: 'Confirmed' | 'Cancelled';
  qrCodeDataUrl?: string;
}

// Dashboard statistics
export interface AnalyticsSummary {
  totalEvents: number;
  totalUsers: number;
  totalBookings: number;
  totalRevenue: number;
  categoryDistribution: { name: string; value: number }[];
  weeklyBookings: { date: string; bookings: number }[];
}
