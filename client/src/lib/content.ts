/**
 * Contenu du site, lu directement depuis les fichiers de src/content/.
 * Plus de serveur ni de base de données : modifier ces fichiers puis
 * pousser sur GitHub suffit à mettre le site à jour (voir CONTENU.md).
 */
import evenementsData from '@/content/evenements.json';
import photosData from '@/content/photos.json';
import contactData from '@/content/contact.json';
import type { Event, Photo } from '@/types';

const allEvents = (evenementsData as Event[])
  .slice()
  .sort((a, b) => a.date.localeCompare(b.date));

/** Date du jour au format AAAA-MM-JJ, heure de Paris */
function todayParis(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());
}

/** Tous les événements, du plus ancien au plus récent */
export function getAllEvents(): Event[] {
  return allEvents;
}

/** Événements à venir (aujourd'hui compris), du plus proche au plus lointain */
export function getUpcomingEvents(): Event[] {
  const today = todayParis();
  return allEvents.filter((e) => e.date >= today);
}

/** Événements passés, du plus récent au plus ancien */
export function getPastEvents(): Event[] {
  const today = todayParis();
  return allEvents.filter((e) => e.date < today).reverse();
}

/** Temps forts à venir */
export function getUpcomingSpecialEvents(): Event[] {
  return getUpcomingEvents().filter((e) => e.isSpecial);
}

export function getEventById(id: string): Event | undefined {
  return allEvents.find((e) => e.id === id);
}

export const photos: Photo[] = (photosData as Omit<Photo, 'id'>[]).map((p, i) => ({ ...p, id: i + 1 }));

/** Clé publique Web3Forms (service gratuit d'envoi du formulaire de contact) */
export const web3formsAccessKey: string = contactData.web3formsAccessKey;
