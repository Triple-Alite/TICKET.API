/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createServer as createViteServer } from 'vite';

// Routes imports
import authRouter from './src/routes/auth';
import eventRouter from './src/routes/event';
import bookingRouter from './src/routes/booking';
import userRouter from './src/routes/user';
import categoryRouter from './src/routes/category';
import venueRouter from './src/routes/venue';
import analyticsRouter from './src/routes/analytics';
import emailLogRouter from './src/routes/emailLog';

// Docs import
import openapiDoc from './src/docs/openapi.json';

// Middleware imports
import { errorHandler } from './src/middleware/error';

const PORT = 3000;

async function start() {
  const app = express();

  // 1. API Security: Helmet config (adapted gracefully to allow iframe presentation inside AI Studio)
  app.use(
    helmet({
      contentSecurityPolicy: false, // Turn off CSP so iframe development/previews don't block dynamic assets
      crossOriginEmbedderPolicy: false
    })
  );

  // 2. API Security: CORS Setup
  app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));

  // 3. Parser Configurations
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // 4. Request Logger: Morgan
  app.use(morgan('dev'));

  // 5. API Security: Custom light-weight Rate Limiter
  const ipRequests = new Map<string, { count: number; resetTime: number }>();
  app.use('/api/', (req, res, next) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const timeframe = 60 * 1000; // 1 minute
    const limit = 120; // Max 120 requests/minute

    const record = ipRequests.get(ip);
    if (!record || now > record.resetTime) {
      ipRequests.set(ip, { count: 1, resetTime: now + timeframe });
      next();
    } else {
      record.count += 1;
      if (record.count > limit) {
        return res.status(429).json({
          success: false,
          status: 429,
          message: 'Too many requests. API Rate Limit exceeded. Please try again in a minute.'
        });
      }
      next();
    }
  });

  // 6. Mount MVC Api Subroutes
  app.use('/api/auth', authRouter);
  app.use('/api/events', eventRouter);
  app.use('/api/bookings', bookingRouter);
  app.use('/api/users', userRouter);
  app.use('/api/categories', categoryRouter);
  app.use('/api/venues', venueRouter);
  app.use('/api/analytics', analyticsRouter);
  app.use('/api/email-logs', emailLogRouter);

  // Serve Swagger OpenAPI document at /api/docs and /swagger.json
  app.get('/api/docs', (req, res) => {
    res.json(openapiDoc);
  });
  app.get('/swagger.json', (req, res) => {
    res.json(openapiDoc);
  });

  // 7. Mount Vite / Static Asset managers
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // 8. Error boundary and route fallbacks
  app.use((req, res, next) => {
    // If it starts with /api but didn't match any route
    if (req.originalUrl.startsWith('/api')) {
      return res.status(404).json({
        success: false,
        status: 404,
        message: `API Route endpoint [${req.method}] ${req.originalUrl} not found.`
      });
    }
    next();
  });

  // Centralized Error Handler
  app.use(errorHandler);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TicketHub booking system active on port ${PORT}`);
  });
}

start();
