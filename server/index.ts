// Serveur local (npm run dev:server). En production, l'API tourne en fonction Vercel (api/index.ts).
import app, { ready } from './app.js';

const PORT = process.env.PORT || 3000;

ready
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Serveur démarré sur http://localhost:${PORT}`);
    });
  })
  .catch(() => process.exit(1));
