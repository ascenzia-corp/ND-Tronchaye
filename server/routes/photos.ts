import { Router } from 'express';
import { del } from '@vercel/blob';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { query, queryOne } from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../lib/async.js';

const router = Router();

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

/** Seules les URL de notre store Vercel Blob sont acceptées pour une photo envoyée. */
function isBlobUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && u.hostname.endsWith('.public.blob.vercel-storage.com');
  } catch {
    return false;
  }
}

// Public: list photos
router.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.json(await query('SELECT * FROM photos ORDER BY "order" ASC'));
  })
);

// Admin: jeton d'envoi direct navigateur -> Vercel Blob.
// Le fichier ne transite pas par la fonction (limite de 4,5 Mo des fonctions Vercel).
router.post(
  '/upload',
  requireAuth,
  asyncHandler(async (req, res) => {
    const result = await handleUpload({
      body: req.body as HandleUploadBody,
      request: req,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: ALLOWED_TYPES,
        maximumSizeInBytes: MAX_UPLOAD_BYTES,
        addRandomSuffix: true,
      }),
    });
    res.json(result);
  })
);

// Admin: enregistre une photo déjà envoyée sur Vercel Blob
router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { url, alt, caption } = req.body ?? {};
    if (!isBlobUrl(url)) {
      res.status(400).json({ error: 'URL de photo invalide' });
      return;
    }

    const photo = await queryOne(
      `INSERT INTO photos (url, alt, caption, "order")
       VALUES ($1, $2, $3, (SELECT COALESCE(MAX("order"), 0) + 1 FROM photos))
       RETURNING *`,
      [url, alt || '', caption || null]
    );
    res.status(201).json(photo);
  })
);

// Admin: update photo
router.put(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const existing = Number.isInteger(id)
      ? await queryOne<Record<string, unknown>>('SELECT * FROM photos WHERE id = $1', [id])
      : undefined;
    if (!existing) {
      res.status(404).json({ error: 'Photo non trouvée' });
      return;
    }

    const { alt, caption, order } = req.body;
    const updated = await queryOne('UPDATE photos SET alt = $1, caption = $2, "order" = $3 WHERE id = $4 RETURNING *', [
      alt ?? existing.alt,
      caption !== undefined ? caption : existing.caption,
      order ?? existing.order,
      id,
    ]);
    res.json(updated);
  })
);

// Admin: delete photo
router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const photo = Number.isInteger(id)
      ? await queryOne<{ url: string }>('SELECT url FROM photos WHERE id = $1', [id])
      : undefined;
    if (!photo) {
      res.status(404).json({ error: 'Photo non trouvée' });
      return;
    }

    // Les photos d'origine (/images/...) font partie du front : seul le fichier Blob est supprimé.
    if (isBlobUrl(photo.url)) {
      await del(photo.url).catch((err) => console.error('[blob] Suppression impossible:', err));
    }

    await query('DELETE FROM photos WHERE id = $1', [id]);
    res.json({ message: 'Photo supprimée' });
  })
);

export default router;
