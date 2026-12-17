/**
 * Horaires de Noël 2026.
 *
 * Tout est ici : modifier ce fichier suffit pour changer les horaires.
 * Affichage automatique jusqu'au samedi 26 décembre 2026 à 23h59 (heure de Paris),
 * puis disparition sans nouvelle mise en ligne. Chaque jour passé est retiré.
 */

export interface NoelOffice {
  time: string;
  label: string;
  /** Précision affichée sous le libellé (lieu...) */
  note?: string;
  /** Mis en avant dans l'image d'accueil */
  highlight?: boolean;
}

export interface NoelDay {
  /** Date ISO (jour civil, heure de Paris) */
  date: string;
  dayLabel: string;
  title?: string;
  offices: NoelOffice[];
}

export const NOEL_END = new Date('2026-12-26T23:59:59+01:00');

export const noelConfessions = {
  title: 'Mardi 22 et mercredi 23 décembre',
  text: 'Messe à 9h00, puis confessions de 10h à 12h',
  /** Dernier jour où l'info est affichée */
  until: '2026-12-23',
};

export const noelDays: NoelDay[] = [
  {
    date: '2026-12-24',
    dayLabel: 'Jeudi 24 décembre',
    title: 'Nuit de Noël',
    offices: [
      { time: '18h00', label: 'Messe' },
      { time: '23h30', label: 'Veillée de Noël', highlight: true },
      { time: 'Minuit', label: 'Messe de la Nuit', highlight: true },
    ],
  },
  {
    date: '2026-12-25',
    dayLabel: 'Vendredi 25 décembre',
    title: 'Jour de Noël',
    offices: [
      { time: '8h00', label: "Messe de l'Aurore", highlight: true },
      { time: '11h00', label: 'Messe du jour', highlight: true },
      {
        time: '16h00',
        label: "Messe à l'EHPAD",
        note: 'Résidence du Pays de Rochefort-en-Terre, rue Porte-Cadre',
      },
    ],
  },
  {
    date: '2026-12-26',
    dayLabel: 'Samedi 26 décembre',
    title: 'Saint Étienne',
    offices: [{ time: '10h00', label: 'Messe', note: 'Au lieu de 9h00' }],
  },
];

/** Ligne d'information en bas du bloc */
export const noelFooter = 'Dimanche 27 décembre : messe à 11h00, comme chaque dimanche.';

/** Date du jour à Paris au format AAAA-MM-JJ */
function parisToday(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function getNoelSchedule(now: Date = new Date()) {
  const active = now <= NOEL_END;
  const today = parisToday(now);
  return {
    active,
    showConfessions: active && today <= noelConfessions.until,
    days: active ? noelDays.filter((d) => d.date >= today) : [],
  };
}

export const NOEL_ANCHOR = 'noel';
