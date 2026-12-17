import { Router } from 'express';
import { query, queryOne } from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../lib/async.js';

const router = Router();

// Date du jour en heure de Paris (le serveur tourne en UTC)
const TODAY_PARIS = "to_char(now() AT TIME ZONE 'Europe/Paris', 'YYYY-MM-DD')";

// Public: list upcoming events
router.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.json(await query(`SELECT * FROM events WHERE date >= ${TODAY_PARIS} ORDER BY date ASC`));
  })
);

// Admin: list all events (including past)
router.get(
  '/admin/all',
  requireAuth,
  asyncHandler(async (_req, res) => {
    res.json(await query('SELECT * FROM events ORDER BY date ASC'));
  })
);

// Public: list special events
router.get(
  '/special/all',
  asyncHandler(async (_req, res) => {
    res.json(await query('SELECT * FROM events WHERE "isSpecial" = TRUE ORDER BY date ASC'));
  })
);

// Public: get event by id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const event = Number.isInteger(id) ? await queryOne('SELECT * FROM events WHERE id = $1', [id]) : undefined;
    if (!event) {
      res.status(404).json({ error: 'Événement non trouvé' });
      return;
    }
    res.json(event);
  })
);

// Admin: create event
router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { title, date, time, location, description, isSpecial, imageUrl, eventType } = req.body;
    if (!title || !date || !time || !location || !description) {
      res.status(400).json({ error: 'Champs requis manquants' });
      return;
    }
    const event = await queryOne(
      `INSERT INTO events (title, date, time, location, description, "isSpecial", "imageUrl", "eventType")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [title, date, time, location, description, Boolean(isSpecial), imageUrl || null, eventType || 'regular']
    );
    res.status(201).json(event);
  })
);

// Admin: update event
router.put(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const existing = Number.isInteger(id)
      ? await queryOne<Record<string, unknown>>('SELECT * FROM events WHERE id = $1', [id])
      : undefined;
    if (!existing) {
      res.status(404).json({ error: 'Événement non trouvé' });
      return;
    }

    const { title, date, time, location, description, isSpecial, imageUrl, eventType } = req.body;
    const updated = await queryOne(
      `UPDATE events SET title = $1, date = $2, time = $3, location = $4, description = $5,
         "isSpecial" = $6, "imageUrl" = $7, "eventType" = $8, "updatedAt" = now()
       WHERE id = $9 RETURNING *`,
      [
        title ?? existing.title,
        date ?? existing.date,
        time ?? existing.time,
        location ?? existing.location,
        description ?? existing.description,
        isSpecial !== undefined ? Boolean(isSpecial) : existing.isSpecial,
        imageUrl !== undefined ? imageUrl : existing.imageUrl,
        eventType ?? existing.eventType ?? 'regular',
        id,
      ]
    );
    res.json(updated);
  })
);

// Admin: delete event
router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const deleted = Number.isInteger(id) ? await query('DELETE FROM events WHERE id = $1 RETURNING id', [id]) : [];
    if (deleted.length === 0) {
      res.status(404).json({ error: 'Événement non trouvé' });
      return;
    }
    res.json({ message: 'Événement supprimé' });
  })
);

export default router;
