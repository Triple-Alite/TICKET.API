# 🎟️ TicketHub — Event Ticket Booking System API Console

A complete, production-grade, secure RESTful web service backend for managing corporate events, categorizations, venue locations, and ticket reservations. Built using **Node.js, Express.js, TypeScript**, and structured models natively mirroring **Mongoose / MongoDB** specifications.

This codebase operates as a **full-stack Express + Vite application**, running on Port **3000** behind container proxying. It integrates a live visual API Dashboard & Swagger Explorer, giving you a beautiful graphical playground inside your browser to inspect registrations, log in as Admins or Organizers, trigger bookings, and examine JSON headers, status codes, and server latencies in real-time.

---

## 🛠️ Key Technologies

*   **Runtime & Language:** Node.js, Express.js Router, TypeScript
*   **Security & Protection:** Helmet (Security Headers), CORS configuration guidelines, JWT (jsonwebtoken Authorization), bcryptjs (Password Hashing), Custom Client IP rate limit regulators (throttling brute force entries)
*   **Persistent Database:** Custom FS-backed mock-db with database relations mimicking transaction boundaries, cascades, and seat-locking algorithms.
*   **Specifications & Formats:** OpenAPI / Swagger 3.0.0, Postman Collection schema 2.1.0
*   **Aesthetic Client:** Vite, React, Tailwind CSS, Lucide icons, motion transitions

---

## 📂 Project Architecture

Matches professional enterprise-grade **Model-View-Controller (MVC)** templates:

```text
src/
├── config/             # Config variables (JWT keys, global presets)
├── controllers/        # Endpoint controllers (auth, events, bookings, users)
├── middleware/         # Security guards (authenticateJWT, authorizeRoles, errorHandler)
├── models/             # Mongoose MongoDB database structural schema definitions
├── routes/             # Express API resource path routers
├── services/           # DB access state-machine wrapping lock transactions & programmatic QR vectors
├── validators/         # Property validators ensuring logical ranges (quantities, ticket costs)
├── utils/              # API proxy fetch tools serving the interactive explorer
├── docs/               # Exports representing Swagger openapi.json and postman.json
└── App.tsx             # Master visual workspace client
server.ts               # Express web application initialization and static asset routes
```

---

## 🛡️ Role-Based Access Control (RBAC)

The REST API implements granuler security fences on endpoints based on the signed JWT role claim:

1.  **Admin:** Full system privileges. Only Admins can query the registered users table (`GET /api/users`), or execute absolute event deletions.
2.  **Organizer:** Intended for venue partners. Organizers can create events and modify events they posted.
3.  **User:** Intended for public attendance. Users can browse events and reserve tickets. Restricted from creating categories/venues.

---

## 🔌 API Routes Reference

### Authentication Services (`/api/auth`)
*   `POST /api/auth/register` — Register a new member. Strips passwords from outputs. Defaults to `User` role.
*   `POST /api/auth/login` — Sign JWT bearer credential, valid for 72 hours.
*   `GET /api/auth/profile` — Retrieve account properties of currently signed-in bearer. [Guarded]

### Event Management (`/api/events`)
*   `GET /api/events` — Read all active, upcoming events. Supports keyword text searching, category ID filters, venue ID filters, and pagination (`?page=1&limit=10`).
*   `GET /api/events/:id` — Details of a single event with populated categories and venues.
*   `POST /api/events` — Create and seed database capacity. [Guarded: Organizers & Admins]
*   `PUT /api/events/:id` — Correct price, date, or seat counts. [Guarded: Owner Organizers & Admins]
*   `DELETE /api/events/:id` — Delete event from catalog and cascade-purge matching bookings. [Guarded: Admin only]

### Ticket Bookings (`/api/bookings`)
*   `POST /api/bookings` — Rent seats. Validates quantities, checks if past-date, and decreases vacancies to prevent overbooking. Generates standard Unique reference code (`TKT-XXXX-YYYY`) and renders embedded vector QR graphics. [Guarded]
*   `GET /api/bookings` — Review reservations. Users retrieve their history. Organizers/Admins audits everything. [Guarded]
*   `GET /api/bookings/:id` — Inquire specific ticket invoice. [Guarded: Owner or Admins]
*   `DELETE /api/bookings/:id` — Cancel ticket seats. Returns seats back to event capacity. [Guarded: Owner or Admins]

### Administration & Analytics (`/api/analytics`, `/api/users`)
*   `GET /api/analytics` — Cash distributions, total registration, and sales tallies. [Guarded: Organizers & Admins]
*   `GET /api/users` — List accounts registers. [Guarded: Admin only]

---

## 🚀 Interactive UI Features

To see the Event Ticket Booking System in action without leaving the preview, open the applet at Port 3000:
1.  **Fast Login Buttons:** Authenticate instantly with one click as the preseeded Admin (`admin@tickethub.corp`), Organizer (`events@techventures.co`), or Standard User (`alex@gmail.com`).
2.  **Live Analytics Board:** Visualizes global counts and active seats.
3.  **Visual Tickets:** Browse events, book tickets, and reveal interactive, programmatically generated QR admission tickets right in the browser.
4.  **Swagger Playground:** An interactive sandbox console where you can customize JSON payloads and run real-time HTTP requests against the live node server.
5.  **Specs Copying:** Single-click buttons to copy the validated Postman Collections and OpenAPI JSON.
