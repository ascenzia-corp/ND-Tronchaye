// npm run seed : crée les tables et les données initiales sans démarrer le serveur.
import { initSchema, pool } from '../db/pool.js';
import { seed } from '../db/seed.js';

initSchema()
  .then(seed)
  .then(() => console.log('Seed completed.'))
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
