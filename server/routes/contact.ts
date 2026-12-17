import { Router } from 'express';
import { query, queryOne } from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../lib/async.js';
import { sendContactNotification } from '../lib/mailer.js';

const router = Router();

// Public: create contact message
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name, email, subject, message } = req.body;

    // Validation
    if (!name || name.trim().length < 2) {
      res.status(400).json({ error: 'Le nom doit contenir au moins 2 caractères' });
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Adresse e-mail invalide' });
      return;
    }
    if (!subject || !subject.trim()) {
      res.status(400).json({ error: 'Le sujet est requis' });
      return;
    }
    if (!message || message.trim().length < 10) {
      res.status(400).json({ error: 'Le message doit contenir au moins 10 caractères' });
      return;
    }

    const data = { name: name.trim(), email: email.trim(), subject: subject.trim(), message: message.trim() };
    const msg = await queryOne(
      'INSERT INTO "contactMessages" (name, email, subject, message) VALUES ($1, $2, $3, $4) RETURNING *',
      [data.name, data.email, data.subject, data.message]
    );

    // En serverless, la fonction peut être gelée dès la réponse envoyée :
    // on attend donc l'envoi du mail (une erreur d'envoi ne bloque pas le message enregistré).
    await sendContactNotification(data).catch((err) => console.error('[mailer] Erreur envoi notification:', err));

    res.status(201).json(msg);
  })
);

// Admin: list all messages
router.get(
  '/',
  requireAuth,
  asyncHandler(async (_req, res) => {
    res.json(await query('SELECT * FROM "contactMessages" ORDER BY "createdAt" DESC'));
  })
);

// Admin: get unread count
router.get(
  '/unread-count',
  requireAuth,
  asyncHandler(async (_req, res) => {
    const row = await queryOne<{ count: number }>(
      'SELECT COUNT(*)::int AS count FROM "contactMessages" WHERE "isRead" = FALSE'
    );
    res.json({ count: row?.count ?? 0 });
  })
);

// Admin: mark as read
router.patch(
  '/:id/read',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const msg = Number.isInteger(id)
      ? await queryOne('UPDATE "contactMessages" SET "isRead" = TRUE WHERE id = $1 RETURNING *', [id])
      : undefined;
    if (!msg) {
      res.status(404).json({ error: 'Message non trouvé' });
      return;
    }
    res.json(msg);
  })
);

// Admin: delete message
router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const deleted = Number.isInteger(id)
      ? await query('DELETE FROM "contactMessages" WHERE id = $1 RETURNING id', [id])
      : [];
    if (deleted.length === 0) {
      res.status(404).json({ error: 'Message non trouvé' });
      return;
    }
    res.json({ message: 'Message supprimé' });
  })
);

export default router;
