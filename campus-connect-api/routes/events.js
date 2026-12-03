import { Router } from 'express';
import { pool } from '../db/pool.js';
import validateEvent from '../middleware/validateEvent.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
// In-memory cache: stores API responses for 30 seconds
const eventsCache = new Map();

const CACHE_DURATION = 30 * 1000;
// One query that builds an event exactly as React expects it
const SELECT_EVENTS = `
  SELECT e.id, e.title, e.club, e.category,
         to_char(e.event_date, 'YYYY-MM-DD') AS date,
         e.seats,
         COUNT(r.id)::int AS registered
  FROM events e
  LEFT JOIN rsvps r ON r.event_id = e.id
`;

// Checks that :id is a positive whole number
function parseId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(404).json({ error: 'Event not found' });
  }
  req.eventId = id;
  next();
}

async function findEvent(id) {
  const result = await pool.query(`${SELECT_EVENTS} WHERE e.id = $1 GROUP BY e.id`, [id]);
  return result.rows[0];
}

// GET /events (public) optional filters: ?category=Tech&q=web
// Pagination: ?page=1&limit=10
router.get('/', async (req, res) => {
  const { category, q } = req.query;

  // Create a unique cache key for this exact request
const cacheKey = req.originalUrl;

// Check whether a valid cached response exists
const cached = eventsCache.get(cacheKey);

if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
  res.set('X-Cache', 'HIT');
  return res.json(cached.data);
}
  // Pagination values
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
  const offset = (page - 1) * limit;

  const conditions = [];
  const values = [];

  // Category filter
  if (category) {
    values.push(category);
    conditions.push(`e.category = $${values.length}`);
  }

  // Search filter
  if (q) {
    values.push(`%${q}%`);
    conditions.push(`e.title ILIKE $${values.length}`);
  }

  const where = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : '';

  // Get total number of matching events
  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS total FROM events e ${where}`,
    values
  );

  const total = countResult.rows[0].total;

  // Get only the events required for this page
  const paginationValues = [...values, limit, offset];

  const result = await pool.query(
    `${SELECT_EVENTS}
     ${where}
     GROUP BY e.id
     ORDER BY e.id
     LIMIT $${values.length + 1}
     OFFSET $${values.length + 2}`,
    paginationValues
  );

  // Send total count in response header
  res.set('X-Total-Count', String(total));
  res.set('X-Cache', 'MISS');

// Store the response in memory
  eventsCache.set(cacheKey, {
  data: result.rows,
  timestamp: Date.now()
  });

  res.json(result.rows);
});

// GET /events/:id  (public)
router.get('/:id', parseId, async (req, res) => {
  const event = await findEvent(req.eventId);
  if (!event) return res.status(404).json({ error: 'Event not found' });
  res.json(event);
});

// POST /events  (admin only)
router.post('/', requireAuth, requireRole('admin'), validateEvent, async (req, res) => {
  const { title, club, category, date, seats } = req.body;
  const inserted = await pool.query(
    `INSERT INTO events (title, club, category, event_date, seats)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [title.trim(), club.trim(), category, date, Number(seats)]
  );
  const created = await findEvent(inserted.rows[0].id);
  res.status(201).json(created);
});

// PUT /events/:id  (admin only)
router.put('/:id', requireAuth, requireRole('admin'), parseId, validateEvent, async (req, res) => {
  const { title, club, category, date, seats } = req.body;
  const updated = await pool.query(
    `UPDATE events
     SET title = $1, club = $2, category = $3, event_date = $4, seats = $5
     WHERE id = $6`,
    [title.trim(), club.trim(), category, date, Number(seats), req.eventId]
  );
  if (updated.rowCount === 0) return res.status(404).json({ error: 'Event not found' });
  res.json(await findEvent(req.eventId));
});

// DELETE /events/:id  (admin only)
router.delete('/:id', requireAuth, requireRole('admin'), parseId, async (req, res) => {
  const result = await pool.query('DELETE FROM events WHERE id = $1', [req.eventId]);
  if (result.rowCount === 0) return res.status(404).json({ error: 'Event not found' });
  res.json({ message: 'Event deleted' });
});

// POST /events/:id/rsvp  (any logged-in user, always for themselves)
router.post('/:id/rsvp', requireAuth, parseId, async (req, res) => {
  const event = await findEvent(req.eventId);
  if (!event) return res.status(404).json({ error: 'Event not found' });
  if (event.registered >= event.seats) {
    return res.status(409).json({ error: 'Event is full' });
  }
  try {
    await pool.query(
      'INSERT INTO rsvps (user_id, event_id) VALUES ($1, $2)',
      [req.user.id, req.eventId]
    );
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'You have already registered for this event' });
    }
    throw err;
  }
  res.json(await findEvent(req.eventId));
});

// DELETE /events/:id/rsvp  (cancel my own RSVP)
router.delete('/:id/rsvp', requireAuth, parseId, async (req, res) => {
  const result = await pool.query(
    'DELETE FROM rsvps WHERE user_id = $1 AND event_id = $2',
    [req.user.id, req.eventId]
  );
  if (result.rowCount === 0) {
    return res.status(404).json({ error: 'You have not registered for this event' });
  }
  res.json(await findEvent(req.eventId));
});

export default router;
