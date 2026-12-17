// Vérifie les fichiers de src/content avant chaque mise en ligne.
// En cas d'erreur, la construction échoue et Vercel garde l'ancienne version du site.
import { readFileSync, existsSync } from 'node:fs';

const errors = [];
const load = (f) => {
  try {
    return JSON.parse(readFileSync(new URL(`../src/content/${f}`, import.meta.url), 'utf8'));
  } catch (e) {
    errors.push(`${f} : fichier illisible (${e.message})`);
    return null;
  }
};
const publicFile = (url) => existsSync(new URL(`../public${url}`, import.meta.url));

const events = load('evenements.json');
const TYPES = ['regular', 'special', 'liturgical', 'cultural'];
if (events) {
  const ids = new Set();
  events.forEach((e, i) => {
    const where = `evenements.json, événement n°${i + 1} (${e.title ?? '?'})`;
    for (const k of ['id', 'title', 'date', 'time', 'location', 'description']) {
      if (typeof e[k] !== 'string' || !e[k].trim()) errors.push(`${where} : champ "${k}" manquant`);
    }
    if (e.id && !/^[a-z0-9-]+$/.test(e.id)) errors.push(`${where} : id en minuscules, chiffres et tirets uniquement`);
    if (ids.has(e.id)) errors.push(`${where} : id "${e.id}" déjà utilisé`);
    ids.add(e.id);
    if (e.date && (!/^\d{4}-\d{2}-\d{2}$/.test(e.date) || isNaN(Date.parse(e.date)))) errors.push(`${where} : date "${e.date}" invalide (format AAAA-MM-JJ)`);
    if (typeof e.isSpecial !== 'boolean') errors.push(`${where} : "isSpecial" doit valoir true ou false`);
    if (!TYPES.includes(e.eventType)) errors.push(`${where} : "eventType" doit être ${TYPES.join(', ')}`);
    if (e.imageUrl && !publicFile(e.imageUrl)) errors.push(`${where} : image ${e.imageUrl} introuvable dans client/public`);
  });
}

const photos = load('photos.json');
if (photos) {
  photos.forEach((p, i) => {
    const where = `photos.json, photo n°${i + 1}`;
    if (!p.url || !p.alt) errors.push(`${where} : "url" et "alt" obligatoires`);
    else if (!publicFile(p.url)) errors.push(`${where} : ${p.url} introuvable dans client/public`);
  });
}

load('contact.json');

if (errors.length) {
  console.error('Contenu invalide :\n- ' + errors.join('\n- '));
  process.exit(1);
}
console.log(`Contenu OK : ${events.length} événements, ${photos.length} photos.`);
