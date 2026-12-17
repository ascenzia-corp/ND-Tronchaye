# Site du Sanctuaire Notre-Dame de la Tronchaye

Site **100 % statique** (React + Vite) hébergé sur **Vercel**, gratuit. Pas de serveur,
pas de base de données, pas d'espace admin. Tout le contenu est dans le dépôt.
Laurent (non développeur) est le seul à demander des changements ; Claude les fait.
Chaque fusion sur la branche par défaut met le site en ligne automatiquement (Vercel).

## Où est le contenu

| Contenu | Fichier |
|---|---|
| Événements | `client/src/content/evenements.json` |
| Galerie photos | `client/src/content/photos.json` (images dans `client/public/images/`) |
| Formulaire de contact (clé Web3Forms) | `client/src/content/contact.json` |
| Horaires de Noël (bandeau, encart, détail) | `client/src/lib/noel.ts` (retrait auto le 26/12 au soir, modèle à réutiliser pour Pâques) |
| Messes régulières, confessions, adorations | `client/src/components/ScheduleSection.tsx` (`massSchedule`) |
| Adresse, téléphone, recteur, horaires d'ouverture | `client/src/pages/Contact.tsx` et `client/src/components/ContactSection.tsx` |
| Textes des pages | `client/src/pages/*.tsx` |

## Ajouter un événement

Ajouter un objet dans `client/src/content/evenements.json` (l'ordre n'a pas d'importance, le site trie par date) :

```json
{
  "id": "pardon-2027",
  "title": "Grand Pardon de Notre Dame de la Tronchaye",
  "date": "2027-09-08",
  "time": "18h00",
  "location": "Sanctuaire et village",
  "description": "Texte libre. Les retours à la ligne s'écrivent \n.",
  "isSpecial": true,
  "eventType": "liturgical",
  "imageUrl": "/images/evenements/pardon-2027.webp"
}
```

- `id` : unique, minuscules, chiffres et tirets. C'est l'adresse de la page : `/event/pardon-2027`.
- `date` : `AAAA-MM-JJ`. Un événement passe seul dans « Événements passés » le lendemain (heure de Paris).
- `isSpecial: true` : badge « Temps fort » et tableau « Événements spéciaux » de la section horaires.
- `eventType` : `regular`, `special`, `liturgical` ou `cultural` (filtres de la page Événements).
- `imageUrl` : facultatif. Déposer l'image (webp, ~1600 px de large) dans `client/public/images/evenements/`.
  Sans image, une photo du sanctuaire est utilisée.

## Ajouter une photo à la galerie

Déposer le fichier dans `client/public/images/` (convertir en .webp, ~1600 px de large, ex.
`cwebp -q 80 -resize 1600 0 photo.jpg -o photo.webp`), puis ajouter
`{ "url": "/images/photo.webp", "alt": "Description courte" }` dans `photos.json`
(ajouter `"caption"` pour une légende différente). L'ordre du fichier est l'ordre d'affichage.

## Vérifier avant de pousser

```bash
cd client && npm install && npm run build
```

`scripts/verifier-contenu.mjs` contrôle les fichiers de contenu (champs manquants, dates,
ids en double, images introuvables). S'il échoue, Vercel refuse la mise en ligne et garde
l'ancienne version : le site ne casse jamais à cause d'une faute de frappe.

## Formulaire de contact

Envoi direct depuis le navigateur vers Web3Forms (gratuit, 250 messages/mois), qui transfère
par e-mail à l'adresse liée à la clé. La clé dans `contact.json` est publique par conception.
Pour changer l'adresse de réception : créer une nouvelle clé sur web3forms.com avec la nouvelle
adresse et remplacer la valeur. Clé vide = le formulaire affiche le numéro de téléphone.
