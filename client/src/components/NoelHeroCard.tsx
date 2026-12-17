import { Star } from 'lucide-react';
import { getNoelSchedule, NOEL_ANCHOR } from '@/lib/noel';

/** Encart compact dans l'image d'accueil : les temps forts encore à venir. */
export default function NoelHeroCard() {
  const { active, days } = getNoelSchedule();
  if (!active) return null;

  const highlights = days
    .map((d) => ({ ...d, offices: d.offices.filter((o) => o.highlight) }))
    .filter((d) => d.offices.length > 0)
    .slice(0, 2);
  // Après le 25 : plus de temps fort, on montre le prochain jour tel quel.
  const shown = highlights.length > 0 ? highlights : days.slice(0, 1);

  return (
    <button
      type="button"
      onClick={() => document.getElementById(NOEL_ANCHOR)?.scrollIntoView({ behavior: 'smooth' })}
      className="group mx-auto mb-8 block w-full max-w-xl rounded-lg border border-sanctuary-accent/60 bg-black/40 px-5 py-4 text-left backdrop-blur-sm transition-colors hover:bg-black/50"
    >
      <p className="mb-3 flex items-center justify-center gap-2 font-serif text-lg font-semibold text-sanctuary-accent">
        <Star className="h-4 w-4 fill-current" />
        Noël au sanctuaire
        <Star className="h-4 w-4 fill-current" />
      </p>
      <div className="space-y-2">
        {shown.map((d) => (
          <div key={d.date} className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
            <span className="shrink-0 text-xs font-semibold uppercase tracking-wide text-white/70 sm:w-32 whitespace-nowrap">
              {d.dayLabel.replace(' décembre', ' déc.')}
            </span>
            <span className="text-sm text-white">
              {d.offices.map((o, i) => (
                <span key={o.label}>
                  {i > 0 && <span className="text-white/50"> · </span>}
                  <strong className="text-sanctuary-accent">{o.time}</strong> {o.label}
                </span>
              ))}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-center text-xs font-medium text-white/80 underline underline-offset-2 group-hover:text-white">
        Tous les horaires de Noël
      </p>
    </button>
  );
}
