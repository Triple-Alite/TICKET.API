/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PopulatedBooking } from '../types';

export interface MockEmailLog {
  id: string;
  recipient: string;
  subject: string;
  sentAt: string;
  bookingRef: string;
  userName: string;
  eventTitle: string;
  quantity: number;
  totalPrice: number;
  rawOutput: string;
}

export class EmailService {
  private static logs: MockEmailLog[] = [
    {
      id: 'log_seed_1',
      recipient: 'alex@gmail.com',
      subject: 'Booking Confirmed: TKT-8492-9382',
      sentAt: '2026-05-18T14:32:00Z',
      bookingRef: 'TKT-8492-9382',
      userName: 'alex_dev',
      eventTitle: 'Global JS & Next.js Summit 2026',
      quantity: 8,
      totalPrice: 1599.92,
      rawOutput: EmailService.buildEmailTerminalOutput({
        userEmail: 'alex@gmail.com',
        userName: 'alex_dev',
        eventTitle: 'Global JS & Next.js Summit 2026',
        venueName: 'Silicon Pavilion Hall A',
        venueAddress: '404 Innovation Drive, Tech District',
        quantity: 8,
        price: 1599.92,
        dateStr: 'Monday, June 15, 2026, 09:00 AM UTC',
        reference: 'TKT-8492-9382'
      })
    },
    {
      id: 'log_seed_2',
      recipient: 'alex@gmail.com',
      subject: 'Booking Confirmed: TKT-5192-1209',
      sentAt: '2026-05-20T10:11:00Z',
      bookingRef: 'TKT-5192-1209',
      userName: 'alex_dev',
      eventTitle: 'Acoustic Jazz Resonance Night',
      quantity: 15,
      totalPrice: 675.00,
      rawOutput: EmailService.buildEmailTerminalOutput({
        userEmail: 'alex@gmail.com',
        userName: 'alex_dev',
        eventTitle: 'Acoustic Jazz Resonance Night',
        venueName: 'The Whispering Pines Amphitheater',
        venueAddress: 'Outdoor Road, Highland Forest',
        quantity: 15,
        price: 675.00,
        dateStr: 'Saturday, June 20, 2026, 06:00 PM UTC',
        reference: 'TKT-5192-1209'
      })
    }
  ];

  /**
   * Helper to format raw email body presentation
   */
  public static buildEmailTerminalOutput(params: {
    userEmail: string;
    userName: string;
    eventTitle: string;
    venueName: string;
    venueAddress: string;
    quantity: number;
    price: number;
    dateStr: string;
    reference: string;
  }): string {
    return `
┌────────────────────────────────────────────────────────────────────────┐
│                          T I C K E T H U B                             │
│                  - TRANSACTION EMAIL NOTIFICATION -                    │
├────────────────────────────────────────────────────────────────────────┤
│  STATUS: SENDING SUCCESSFUL [SMTP_MOCK_PROXIED_RELAY]                 │
│  TO: ${params.userEmail.padEnd(58)}│
│  SUBJECT: Booking Confirmed: ${params.reference.padEnd(38)}│
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  Dear @${params.userName.padEnd(56)}│
│                                                                        │
│  Your reservation of admissions passes has been successfully locked    │
│  and confirmed in TicketHub memory systems. Please find your ticket    │
│  metadata record and scanner clearance parameters below:              │
│                                                                        │
│    EVENT DECK:     ${params.eventTitle.padEnd(52)}│
│    SESSION TIME:   ${params.dateStr.padEnd(52)}│
│    LOCATION:       ${params.venueName.padEnd(52)}│
│    ADDRESS:        ${params.venueAddress.padEnd(52)}│
│                                                                        │
│    QUANTITY:       ${(params.quantity + ' Ticket' + (params.quantity > 1 ? 's' : '')).padEnd(52)}│
│    TOTAL BILLED:   $${params.price.toFixed(2).padEnd(51)}│
│    REFERENCE CODE: ${params.reference.padEnd(52)}│
│                                                                        │
│  --------------------------------------------------------------------  │
│                                                                        │
│  SECURITY CLEARANCE INSTRUCTIONS:                                      │
│  Simulated barcode/QR records have been attached with this ticket.     │
│  Load your credentials console inside TicketHub browser iframe, locate │
│  the "YOUR_BOOKED_TICKETS" index of /CORE_SYSTEM_ANALYTICS tab, and    │
│  click "REVEAL_CODE" to display your live scanner entry token.         │
│                                                                        │
│  Thank you for choosing TicketHub platform.                            │
│                                                                        │
│  -- TicketHub System Daemon                                            │
└────────────────────────────────────────────────────────────────────────┘
`.trim();
  }

  /**
   * Logs a simulated transactional confirmation email to the console and pushes to in-memory history log storage.
   */
  public static sendBookingConfirmation(booking: PopulatedBooking) {
    const userEmail = booking.user?.email || 'attendee@tickethub.corp';
    const userName = booking.user?.username || 'Attendee';
    const eventTitle = booking.event?.title || 'Unknown Event';
    const venueName = booking.event?.venue?.name || 'Assigned Venue';
    const venueAddress = booking.event?.venue?.address || '';
    const quantity = booking.quantity;
    const price = booking.totalPrice;
    const dateStr = booking.event?.dateTime
      ? new Date(booking.event.dateTime).toLocaleString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          timeZoneName: 'short'
        })
      : 'N/A';
    const reference = booking.bookingReference;

    const rawOutput = EmailService.buildEmailTerminalOutput({
      userEmail,
      userName,
      eventTitle,
      venueName,
      venueAddress,
      quantity,
      price,
      dateStr,
      reference
    });

    // Output to server console as requested
    console.log(rawOutput);

    // Save to active memory store
    const logEntry: MockEmailLog = {
      id: `log_${Math.random().toString(36).substr(2, 9)}`,
      recipient: userEmail,
      subject: `Booking Confirmed: ${reference}`,
      sentAt: new Date().toISOString(),
      bookingRef: reference,
      userName,
      eventTitle,
      quantity,
      totalPrice: price,
      rawOutput
    };

    // Prepend to show latest first
    EmailService.logs.unshift(logEntry);

    // Bound size to prevent excessive leak (keep last 50)
    if (EmailService.logs.length > 50) {
      EmailService.logs.pop();
    }
  }

  /**
   * Retrieve email log history
   */
  public static getLogs(): MockEmailLog[] {
    return EmailService.logs;
  }
}
