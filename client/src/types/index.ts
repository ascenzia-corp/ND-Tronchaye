export type EventType = 'regular' | 'special' | 'liturgical' | 'cultural';

/** Un événement, tel qu'écrit dans src/content/evenements.json */
export interface Event {
  /** Identifiant unique, en minuscules avec des tirets : sert d'adresse (/event/<id>) */
  id: string;
  title: string;
  /** Date au format AAAA-MM-JJ */
  date: string;
  /** Heure affichée telle quelle, ex. "10h30" */
  time: string;
  location: string;
  description: string;
  /** true = affiché comme « Temps fort » et dans le tableau des événements spéciaux */
  isSpecial: boolean;
  eventType: EventType;
  /** Image facultative, ex. "/images/evenements/pardon.webp" */
  imageUrl?: string;
}

/** Une photo de la galerie, telle qu'écrite dans src/content/photos.json */
export interface Photo {
  id: number;
  url: string;
  alt: string;
  caption?: string;
}
