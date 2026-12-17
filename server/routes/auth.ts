import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { queryOne } from '../db/pool.js';
import { asyncHandler } from '../lib/async.js';

const router = Router();

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email et mot de passe requis' });
      return;
    }

    const user = await queryOne<{ id: number; email: string; name: string; passwordHash: string; role: string }>(
      'SELECT * FROM users WHERE lower(email) = $1',
      [String(email).trim().toLowerCase()]
    );

    if (!user || !(await bcrypt.compare(String(password), user.passwordHash))) {
      res.status(401).json({ error: 'Identifiants invalides' });
      return;
    }

    // Nouvel identifiant de session à la connexion (évite la fixation de session)
    req.session.regenerate((err) => {
      if (err) {
        res.status(500).json({ error: 'Erreur de session' });
        return;
      }
      req.session.userId = user.id;
      res.json({ id: user.id, email: user.email, name: user.name, role: user.role });
    });
  })
);

router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      res.status(500).json({ error: 'Erreur lors de la déconnexion' });
      return;
    }
    res.clearCookie('connect.sid');
    res.json({ message: 'Déconnecté' });
  });
});

export default router;
