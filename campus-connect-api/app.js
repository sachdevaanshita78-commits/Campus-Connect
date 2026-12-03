
import express from 'express';
import cors from 'cors';
import eventsRouter from './routes/events.js';
import usersRouter from './routes/users.js';
import authRouter from './routes/auth.js';
import { pool } from './db/pool.js';

const app = express();

// Trust Render's reverse proxy
app.set('trust proxy', 1);

// Production CORS allowlist
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: allowedOrigins.length ? allowedOrigins : true,
  exposedHeaders: ['X-Total-Count', 'X-Cache'],
}));

app.use(express.json());

// Structured request logging
if (process.env.NODE_ENV !== 'test' && process.env.LOG_REQUESTS !== 'off') {
  app.use((req, res, next) => {
    const start = Date.now();

    res.on('finish', () => {
      if (process.env.NODE_ENV === 'production') {
        console.log(JSON.stringify({
          timestamp: new Date().toISOString(),
          method: req.method,
          path: req.originalUrl,
          status: res.statusCode,
          duration_ms: Date.now() - start,
        }));
      } else {
        console.log(
          `${new Date().toISOString()} ${req.method} ${req.originalUrl}`
        );
      }
    });

    next();
  });
}

// Root route
app.get('/', (req, res) => {
  res.json({ message: 'CampusConnect API is running' });
});

// Render health check (does not depend on database)
app.get('/healthz', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Database health check
app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');

    res.status(200).json({
      status: 'ok',
      database: 'connected'
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      database: 'disconnected'
    });
  }
});

// Application routes
app.use('/auth', authRouter);
app.use('/events', eventsRouter);
app.use('/users', usersRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.url}`
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);

  let status = err.status || 500;
  let message = err.message;

  if (err.code === '23505') {
    status = 409;
    message = 'That record already exists';
  } else if (err.code === '23503') {
    status = 400;
    message = 'Referenced record does not exist';
  } else if (['22007', '22008', '22P02', '22003', '23514'].includes(err.code)) {
    status = 400;
    message = 'Invalid data';
  }

  if (status === 500) {
    message = 'Something went wrong on the server';
  }

  res.status(status).json({ error: message });
});

export default app;
