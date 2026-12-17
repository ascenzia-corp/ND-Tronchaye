import express, { type ErrorRequestHandler } from 'express';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import { pool, queryOne, initSchema } from './db/pool.js';
import { seed } from './db/seed.js';
import authRoutes from './routes/auth.js';
import eventsRoutes from './routes/events.js';
import photosRoutes from './routes/photos.js';
import contactRoutes from './routes/contact.js';
import { requireAuth } from './middleware/auth.js';
import { asyncHandler } from './lib/async.js';

const isProduction = process.env.NODE_ENV === 'production';

const SESSION_SECRET = process.env.SESSION_SECRET;
if (isProduction && !SESSION_SECRET) {
  throw new Error('SESSION_SECRET manquant : démarrage refusé en production.');
}

/**
 * Création des tables et du compte admin, une fois par instance.
 * En cas d'échec (ex. ADMIN_PASSWORD_HASH absent), toutes les requêtes API
 * répondent 503 et l'erreur est dans les logs.
 */
export const ready: Promise<void> = (async () => {
  await initSchema();
  await seed();
})();
ready.catch((err) => console.error(`[init] ${(err as Error).message}`));

const PgSession = connectPgSimple(session);

const app = express();

// Derrière le proxy Vercel : nécessaire pour les cookies "secure"
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(express.json());
app.use(
  session({
    store: new PgSession({ pool, tableName: 'session', createTableIfMissing: false }),
    secret: SESSION_SECRET || 'nd-tronchaye-dev-secret-change-me',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: isProduction,
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 heures
      sameSite: 'lax', // site et API sur le même domaine
    },
  })
);

// Attend l'initialisation avant de servir l'API
app.use(
  '/api',
  asyncHandler(async (_req, res, next) => {
    try {
      await ready;
    } catch {
      res.status(503).json({ error: 'Service indisponible : configuration serveur incomplète' });
      return;
    }
    next();
  })
);

app.use('/api/auth', authRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/photos', photosRoutes);
app.use('/api/contact', contactRoutes);

app.get(
  '/api/user',
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await queryOne('SELECT id, email, name, role FROM users WHERE id = $1', [req.session.userId]);
    if (!user) {
      res.status(404).json({ error: 'Utilisateur non trouvé' });
      return;
    }
    res.json(user);
  })
);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Route inconnue' });
});

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error('[api]', err);
  res.status(500).json({ error: 'Erreur serveur' });
};
app.use(errorHandler);

export default app;
