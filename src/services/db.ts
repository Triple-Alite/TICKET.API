/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { User, Category, Venue, Event, Booking, PopulatedEvent, PopulatedBooking, AnalyticsSummary } from '../types';

const DB_FILE = path.join(process.cwd(), 'mock-db.json');

interface SchemaDB {
  users: User[];
  categories: Category[];
  venues: Venue[];
  events: Event[];
  bookings: Booking[];
}

class InMemoryDB {
  private data: SchemaDB = {
    users: [],
    categories: [],
    venues: [],
    events: [],
    bookings: []
  };

  constructor() {
    this.load();
    if (this.data.categories.length === 0) {
      this.seed();
    }
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
      }
    } catch (e) {
      console.error('Error loading mock database, building new empty state.', e);
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to save to mock-db.json', e);
    }
  }

  // Seeder
  private seed() {
    // Generate salt and hash for default users
    const salt = bcrypt.genSaltSync(10);
    const adminPass = bcrypt.hashSync('admin123', salt);
    const organizerPass = bcrypt.hashSync('organizer123', salt);
    const userPass = bcrypt.hashSync('user123', salt);

    this.data.users = [
      {
        id: 'user_admin',
        username: 'admin',
        email: 'admin@tickethub.corp',
        password: adminPass,
        role: 'Admin',
        createdAt: new Date().toISOString()
      },
      {
        id: 'user_organizer_1',
        username: 'tech_ventures',
        email: 'events@techventures.co',
        password: organizerPass,
        role: 'Organizer',
        createdAt: new Date().toISOString()
      },
      {
        id: 'user_organizer_2',
        username: 'jazz_society',
        email: 'booking@jazzsociety.org',
        password: organizerPass,
        role: 'Organizer',
        createdAt: new Date().toISOString()
      },
      {
        id: 'user_standard',
        username: 'alex_dev',
        email: 'alex@gmail.com',
        password: userPass,
        role: 'User',
        createdAt: new Date().toISOString()
      }
    ];

    this.data.categories = [
      { id: 'cat_tech', name: 'Technology & Startups', description: 'Developer conferences, hackathons, and startup pitch events.' },
      { id: 'cat_music', name: 'Music & Concerts', description: 'Live gigs, orchestral performances, and acoustic jazz sessions.' },
      { id: 'cat_arts', name: 'Arts & Theater', description: 'Gallery showings, modern abstract exhibitions, and stage acts.' },
      { id: 'cat_sports', name: 'Sports & Fitness', description: 'Dynamic marathons, community sports meetups, and intense training sessions.' }
    ];

    this.data.venues = [
      { id: 'venue_silicon_hall', name: 'Silicon Pavilion Hall A', address: '404 Innovation Drive, Tech District', capacity: 150 },
      { id: 'venue_metro_arena', name: 'Metro Civic Arena', address: '88 Broadway Boulvard, Downtown', capacity: 1200 },
      { id: 'venue_whispering_pines', name: 'The Whispering Pines Amphitheater', address: 'Outdoor Road, Highland Forest', capacity: 500 },
      { id: 'venue_gallery_now', name: 'Gallery NOW Spaces', address: '12 Creative Lane, Soho', capacity: 80 }
    ];

    // Seed events set relative to the current local time 2026-05-22
    this.data.events = [
      {
        id: 'evt_nextjs_summit',
        title: 'Global JS & Next.js Summit 2026',
        description: 'Join developers worldwide to debate the future of full-stack runtime routing, React server components, and native type-driven static compilation engines.',
        dateTime: '2026-06-15T09:00:00Z',
        venueId: 'venue_silicon_hall',
        price: 199.99,
        maxAttendees: 150,
        availableSeats: 142,
        categoryId: 'cat_tech',
        organizerId: 'user_organizer_1',
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop',
        createdAt: new Date().toISOString()
      },
      {
        id: 'evt_forest_jazz',
        title: 'Acoustic Jazz Resonance Night',
        description: 'An intimate candlelit jazz night surrounded by majestic whispering pines. Hand-selected quartet playing timeless Blue Note classics and contemporary jams.',
        dateTime: '2026-06-20T18:00:00Z',
        venueId: 'venue_whispering_pines',
        price: 45.00,
        maxAttendees: 500,
        availableSeats: 485,
        categoryId: 'cat_music',
        organizerId: 'user_organizer_2',
        imageUrl: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800&auto=format&fit=crop',
        createdAt: new Date().toISOString()
      },
      {
        id: 'evt_digital_canvas',
        title: 'Futuristic Digital & Generative Arts Expo',
        description: 'Explore generative art created by autonomous algorithms, sensory interactive projection grids, and physical hardware shaders that react to dynamic light fields.',
        dateTime: '2026-07-02T10:00:00Z',
        venueId: 'venue_gallery_now',
        price: 15.00,
        maxAttendees: 80,
        availableSeats: 70,
        categoryId: 'cat_arts',
        organizerId: 'user_organizer_1',
        imageUrl: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&auto=format&fit=crop',
        createdAt: new Date().toISOString()
      },
      {
        id: 'evt_metro_marathon',
        title: 'Metro 10K Community Run',
        description: 'Sprint, run, or jog through the city center with 1000 neighboring enthusiasts. Finisher medals, energy hubs, and clean cold brew supplied at the goal line.',
        dateTime: '2026-08-10T06:30:00Z',
        venueId: 'venue_metro_arena',
        price: 25.00,
        maxAttendees: 1200,
        availableSeats: 1200,
        categoryId: 'cat_sports',
        organizerId: 'user_organizer_1',
        imageUrl: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=800&auto=format&fit=crop',
        createdAt: new Date().toISOString()
      },
      // Expired event example for validating block rules
      {
        id: 'evt_past_retro',
        title: 'Classic 80s Synth Expo (Expired)',
        description: 'Listen to hardware synthesizers from the golden era. Explore custom sound generation models.',
        dateTime: '2026-04-10T14:00:00Z',
        venueId: 'venue_gallery_now',
        price: 30.00,
        maxAttendees: 80,
        availableSeats: 5,
        categoryId: 'cat_music',
        organizerId: 'user_organizer_2',
        imageUrl: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800&auto=format&fit=crop',
        createdAt: new Date().toISOString()
      }
    ];

    this.data.bookings = [
      {
        id: 'bkg_1',
        bookingReference: 'TKT-8492-9382',
        eventId: 'evt_nextjs_summit',
        userId: 'user_standard',
        quantity: 8,
        totalPrice: 1599.92,
        bookingDate: '2026-05-18T14:32:00Z',
        status: 'Confirmed',
        qrCodeDataUrl: this.generateDummyQRCode('TKT-8492-9382', 'evt_nextjs_summit', 'user_standard')
      },
      {
        id: 'bkg_2',
        bookingReference: 'TKT-5192-1209',
        eventId: 'evt_forest_jazz',
        userId: 'user_standard',
        quantity: 15,
        totalPrice: 675.00,
        bookingDate: '2026-05-20T10:11:00Z',
        status: 'Confirmed',
        qrCodeDataUrl: this.generateDummyQRCode('TKT-5192-1209', 'evt_forest_jazz', 'user_standard')
      }
    ];

    this.save();
  }

  // Generate SVG QR code containing ticket data as simple payload
  public generateDummyQRCode(reference: string, eventId: string, userId: string): string {
    const payload = JSON.stringify({ reference, eventId, userId });
    // Lightweight mock QR SVG template displaying beautiful scanner borders and tickethub graphics
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200" style="background:#fff;padding:10px;">
        <!-- Core Corners -->
        <rect x="0" y="0" width="25" height="25" fill="#111827"/>
        <rect x="4" y="4" width="17" height="17" fill="#fff"/>
        <rect x="8" y="8" width="9" height="9" fill="#111827"/>

        <rect x="75" y="0" width="25" height="25" fill="#111827"/>
        <rect x="79" y="4" width="17" height="17" fill="#fff"/>
        <rect x="83" y="8" width="9" height="9" fill="#111827"/>

        <rect x="0" y="75" width="25" height="25" fill="#111827"/>
        <rect x="4" y="79" width="17" height="17" fill="#fff"/>
        <rect x="8" y="83" width="9" height="9" fill="#111827"/>

        <!-- Center TicketHub Watermark -->
        <rect x="40" y="40" width="20" height="20" rx="3" fill="#6366F1"/>
        <text x="50" y="52" font-family="'Inter', sans-serif" font-size="8" font-weight="bold" fill="#fff" text-anchor="middle">TKT</text>

        <!-- Dynamic Data Blocks (derived from payload hash to make it look active) -->
        <rect x="35" y="5" width="10" height="5" fill="#111827"/>
        <rect x="50" y="15" width="5" height="15" fill="#111827"/>
        <rect x="60" y="5" width="10" height="10" fill="#111827"/>

        <rect x="5" y="35" width="15" height="5" fill="#111827"/>
        <rect x="15" y="45" width="5" height="15" fill="#111827"/>
        <rect x="5" y="60" width="10" height="5" fill="#111827"/>

        <rect x="35" y="80" width="20" height="5" fill="#111827"/>
        <rect x="65" y="85" width="10" height="10" fill="#111827"/>
        <rect x="45" y="65" width="15" height="5" fill="#111827"/>

        <rect x="80" y="35" width="15" height="5" fill="#111827"/>
        <rect x="85" y="45" width="5" height="20" fill="#111827"/>
        <rect x="75" y="70" width="10" height="5" fill="#111827"/>
      </svg>
    `;
    const cleanSvg = svg.trim().replace(/\s+/g, ' ');
    return `data:image/svg+xml;utf8,${encodeURIComponent(cleanSvg)}`;
  }

  // --- Users CRUD ---
  public getUsers(): User[] {
    return this.data.users;
  }

  public getUserById(id: string): User | undefined {
    return this.data.users.find(u => u.id === id);
  }

  public getUserByEmail(email: string): User | undefined {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public createUser(user: Omit<User, 'id' | 'createdAt'>): User {
    const newUser: User = {
      ...user,
      id: `user_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  // --- Categories CRUD ---
  public getCategories(): Category[] {
    return this.data.categories;
  }

  public getCategoryById(id: string): Category | undefined {
    return this.data.categories.find(c => c.id === id);
  }

  public createCategory(cat: Omit<Category, 'id'>): Category {
    const newCat: Category = {
      ...cat,
      id: `cat_${Math.random().toString(36).substr(2, 9)}`
    };
    this.data.categories.push(newCat);
    this.save();
    return newCat;
  }

  public updateCategory(id: string, updates: Partial<Category>): Category | null {
    const idx = this.data.categories.findIndex(c => c.id === id);
    if (idx === -1) return null;
    this.data.categories[idx] = { ...this.data.categories[idx], ...updates };
    this.save();
    return this.data.categories[idx];
  }

  public deleteCategory(id: string): boolean {
    const exists = this.data.categories.some(c => c.id === id);
    if (!exists) return false;
    this.data.categories = this.data.categories.filter(c => c.id !== id);
    this.save();
    return true;
  }

  // --- Venues CRUD ---
  public getVenues(): Venue[] {
    return this.data.venues;
  }

  public getVenueById(id: string): Venue | undefined {
    return this.data.venues.find(v => v.id === id);
  }

  public createVenue(venue: Omit<Venue, 'id'>): Venue {
    const newVenue: Venue = {
      ...venue,
      id: `venue_${Math.random().toString(36).substr(2, 9)}`
    };
    this.data.venues.push(newVenue);
    this.save();
    return newVenue;
  }

  public updateVenue(id: string, updates: Partial<Venue>): Venue | null {
    const idx = this.data.venues.findIndex(v => v.id === id);
    if (idx === -1) return null;
    this.data.venues[idx] = { ...this.data.venues[idx], ...updates };
    this.save();
    return this.data.venues[idx];
  }

  public deleteVenue(id: string): boolean {
    const exists = this.data.venues.some(v => v.id === id);
    if (!exists) return false;
    this.data.venues = this.data.venues.filter(v => v.id !== id);
    this.save();
    return true;
  }

  // --- Events CRUD ---
  public getEvents(filters: { categoryId?: string; venueId?: string; search?: string; date?: string } = {}): Event[] {
    return this.data.events.filter(evt => {
      if (filters.categoryId && evt.categoryId !== filters.categoryId) return false;
      if (filters.venueId && evt.venueId !== filters.venueId) return false;
      
      if (filters.search) {
        const query = filters.search.toLowerCase();
        const matchesTitle = evt.title.toLowerCase().includes(query);
        const matchesDesc = evt.description.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc) return false;
      }
      
      if (filters.date) {
        // Match day similarity YYYY-MM-DD
        const evtDate = evt.dateTime.split('T')[0];
        if (evtDate !== filters.date) return false;
      }
      
      return true;
    });
  }

  public getPopulatedEvents(filters: { categoryId?: string; venueId?: string; search?: string; date?: string } = {}): PopulatedEvent[] {
    const list = this.getEvents(filters);
    return list.map(e => this.populateEvent(e));
  }

  public getEventById(id: string): Event | undefined {
    return this.data.events.find(e => e.id === id);
  }

  public getPopulatedEventById(id: string): PopulatedEvent | null {
    const e = this.getEventById(id);
    return e ? this.populateEvent(e) : null;
  }

  public createEvent(evt: Omit<Event, 'id' | 'availableSeats' | 'createdAt'>): Event {
    const newEvt: Event = {
      ...evt,
      id: `evt_${Math.random().toString(36).substr(2, 9)}`,
      availableSeats: evt.maxAttendees,
      createdAt: new Date().toISOString()
    };
    this.data.events.push(newEvt);
    this.save();
    return newEvt;
  }

  public updateEvent(id: string, updates: Partial<Event>): Event | null {
    const idx = this.data.events.findIndex(e => e.id === id);
    if (idx === -1) return null;
    
    // Adjust available seats if maxAttendees changes
    const existing = this.data.events[idx];
    let newAvailable = existing.availableSeats;
    if (updates.maxAttendees !== undefined) {
      const difference = updates.maxAttendees - existing.maxAttendees;
      newAvailable = Math.max(0, existing.availableSeats + difference);
    }

    this.data.events[idx] = {
      ...existing,
      ...updates,
      availableSeats: updates.availableSeats !== undefined ? updates.availableSeats : newAvailable
    };
    this.save();
    return this.data.events[idx];
  }

  public deleteEvent(id: string): boolean {
    const exists = this.data.events.some(e => e.id === id);
    if (!exists) return false;
    this.data.events = this.data.events.filter(e => e.id !== id);
    // Cascadely delete bookings
    this.data.bookings = this.data.bookings.filter(b => b.eventId !== id);
    this.save();
    return true;
  }

  // --- Bookings CRUD ---
  public getBookings(userId?: string): Booking[] {
    if (userId) {
      return this.data.bookings.filter(b => b.userId === userId);
    }
    return this.data.bookings;
  }

  public getPopulatedBookings(userId?: string): PopulatedBooking[] {
    const list = this.getBookings(userId);
    return list.map(b => this.populateBooking(b));
  }

  public getBookingById(id: string): Booking | undefined {
    return this.data.bookings.find(b => b.id === id);
  }

  public getPopulatedBookingById(id: string): PopulatedBooking | null {
    const b = this.getBookingById(id);
    return b ? this.populateBooking(b) : null;
  }

  /**
   * Safe ticket booking builder complying with overbooking rules,
   * expired events rules, validation, and seat decrementing.
   */
  public createBooking(bookingReq: { eventId: string; userId: string; quantity: number }): Booking {
    const event = this.getEventById(bookingReq.eventId);
    if (!event) {
      throw new Error('Event not found.');
    }

    // Rule: Expiration check (Allow exact current time 2026-05-22 limit)
    const now = new Date();
    const eventDate = new Date(event.dateTime);
    if (eventDate < now) {
      throw new Error('Cannot book tickets for an event that has already occurred or expired.');
    }

    // Rule: Quantity input validation
    if (bookingReq.quantity <= 0) {
      throw new Error('Booking quantity must be at least 1 ticket.');
    }

    // Rule: Check seat availability & prevent overbooking
    if (event.availableSeats < bookingReq.quantity) {
      throw new Error(`Insufficient available seats. Only ${event.availableSeats} tickets left.`);
    }

    // Generator: Unique reference sequence
    const refPart1 = Math.floor(1000 + Math.random() * 9000); // 4-digit
    const refPart2 = Math.floor(1000 + Math.random() * 9000); // 4-digit
    const bookingRef = `TKT-${refPart1}-${refPart2}`;

    const parsedPrice = event.price || 0;
    const totalPrice = Number((bookingReq.quantity * parsedPrice).toFixed(2));

    const newBooking: Booking = {
      id: `bkg_${Math.random().toString(36).substr(2, 9)}`,
      bookingReference: bookingRef,
      eventId: bookingReq.eventId,
      userId: bookingReq.userId,
      quantity: bookingReq.quantity,
      totalPrice,
      bookingDate: now.toISOString(),
      status: 'Confirmed',
      qrCodeDataUrl: this.generateDummyQRCode(bookingRef, bookingReq.eventId, bookingReq.userId)
    };

    // Rule: Reduce available seats
    event.availableSeats -= bookingReq.quantity;
    
    this.data.bookings.push(newBooking);
    this.save();
    return newBooking;
  }

  public cancelBooking(bookingId: string, currentUserId: string, currentUserRole: string): Booking {
    const booking = this.getBookingById(bookingId);
    if (!booking) {
      throw new Error('Booking not found.');
    }

    // Permissions check
    if (currentUserRole !== 'Admin' && booking.userId !== currentUserId) {
      throw new Error('Unauthorized to cancel this booking.');
    }

    if (booking.status === 'Cancelled') {
      throw new Error('Booking has already been cancelled.');
    }

    const event = this.getEventById(booking.eventId);
    if (event) {
      // Rule: Restore seats upon cancellation
      event.availableSeats += booking.quantity;
      if (event.availableSeats > event.maxAttendees) {
        event.availableSeats = event.maxAttendees;
      }
    }

    booking.status = 'Cancelled';
    this.save();
    return booking;
  }

  // Populate Helpers
  private populateEvent(e: Event): PopulatedEvent {
    const venue = this.data.venues.find(v => v.id === e.venueId) || null;
    const category = this.data.categories.find(c => c.id === e.categoryId) || null;
    const organizerRaw = this.data.users.find(u => u.id === e.organizerId);
    
    let organizer: Omit<User, 'password'> | null = null;
    if (organizerRaw) {
      const { password, ...cleaned } = organizerRaw;
      organizer = cleaned;
    }

    return {
      id: e.id,
      title: e.title,
      description: e.description,
      dateTime: e.dateTime,
      venue,
      price: e.price,
      maxAttendees: e.maxAttendees,
      availableSeats: e.availableSeats,
      category,
      organizer,
      imageUrl: e.imageUrl,
      createdAt: e.createdAt
    };
  }

  private populateBooking(b: Booking): PopulatedBooking {
    const eventRaw = this.getEventById(b.eventId);
    const event = eventRaw ? this.populateEvent(eventRaw) : null;
    const userRaw = this.data.users.find(u => u.id === b.userId);

    let user: Omit<User, 'password'> | null = null;
    if (userRaw) {
      const { password, ...cleaned } = userRaw;
      user = cleaned;
    }

    return {
      id: b.id,
      bookingReference: b.bookingReference,
      event,
      user,
      quantity: b.quantity,
      totalPrice: b.totalPrice,
      bookingDate: b.bookingDate,
      status: b.status,
      qrCodeDataUrl: b.qrCodeDataUrl
    };
  }

  // --- Analytics Dashboards ---
  public getAnalyticsSummary(): AnalyticsSummary {
    const activeBookings = this.data.bookings.filter(b => b.status === 'Confirmed');
    const totalRevenue = activeBookings.reduce((sum, b) => sum + b.totalPrice, 0);

    // Distribution
    const cats = this.getCategories();
    const categoryDistribution = cats.map(c => {
      const count = this.data.events.filter(e => e.categoryId === c.id).length;
      return { name: c.name, value: count };
    });

    // Dummy tracking over some days
    const weeklyBookings = [
      { date: 'Mon', bookings: 2 },
      { date: 'Tue', bookings: 4 },
      { date: 'Wed', bookings: 3 },
      { date: 'Thu', bookings: 6 },
      { date: 'Fri', bookings: 8 },
      { date: 'Sat', bookings: 12 },
      { date: 'Sun', bookings: 10 }
    ];

    return {
      totalEvents: this.data.events.length,
      totalUsers: this.data.users.length,
      totalBookings: this.data.bookings.length,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      categoryDistribution,
      weeklyBookings
    };
  }
}

export const db = new InMemoryDB();
