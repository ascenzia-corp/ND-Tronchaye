import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Dossier des données persistantes (base SQLite + photos envoyées par l'admin).
 * En production sur Render, DATA_DIR doit pointer vers le point de montage du
 * disque persistant (ex. /var/data). Sinon tout est effacé à chaque redéploiement.
 * En local, on garde l'emplacement historique (server/db).
 */
export const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(__dirname, '../db');

export const DB_PATH = path.join(DATA_DIR, 'database.sqlite');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

/** Préfixe public des photos envoyées : passe par le proxy /api de Vercel. */
export const UPLOAD_URL_PREFIX = '/api/uploads/';

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

if (process.env.NODE_ENV === 'production' && !process.env.DATA_DIR) {
  console.warn(
    '[storage] ATTENTION : DATA_DIR non défini. La base et les photos sont sur le disque éphémère et seront perdues au prochain redéploiement.'
  );
}
