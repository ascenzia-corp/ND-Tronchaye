import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Star, HandHelping } from 'lucide-react';
import { getNoelSchedule, noelConfessions, noelFooter, NOEL_ANCHOR } from '@/lib/noel';
import { cn } from '@/lib/utils';

/** Bloc détaillé des horaires de Noël, en tête de la section Horaires de l'accueil. */
export default function NoelSchedule() {
  const location = useLocation();
  const { active, days, showConfessions } = getNoelSchedule();

  // Arrivée depuis le bandeau d'une autre page (lien /#noel)
  useEffect(() => {
    if (location.hash === `#${NOEL_ANCHOR}`) {
      const t = setTimeout(
        () => document.getElementById(NOEL_ANCHOR)?.scrollIntoView({ behavior: 'smooth' }),
        150
      );
      return () => clearTimeout(t);
    }
  }, [location.hash]);

  if (!active) return null;

  return (
    <div
      id={NOEL_ANCHOR}
      className="mx-auto mb-12 max-w-5xl scroll-mt-32 overflow-hidden rounded-lg bg-primary shadow-lg ring-1 ring-sanctuary-accent/40"
    >
      <div className="px-6 pt-8 pb-6 text-center">
        <Star className="mx-auto mb-3 h-7 w-7 fill-sanctuary-accent text-sanctuary-accent" />
        <h3 className="font-serif text-2xl md:text-3xl font-bold text-white">Noël 2026 au sanctuaire</h3>
        <p className="mt-2 text-sm text-white/70">
          Horaires de la semaine de Noël. Les messes habituelles sont maintenues.
        </p>
      </div>

      {showConfessions && (
        <div className="mx-6 mb-6 flex flex-col items-center gap-2 rounded-md bg-white/10 px-5 py-3 text-center sm:flex-row sm:justify-center sm:gap-3 sm:text-left">
          <HandHelping className="h-5 w-5 shrink-0 text-sanctuary-accent" />
          <span className="font-semibold text-white">{noelConfessions.title} :</span>
          <span className="text-white/90">{noelConfessions.text}</span>
        </div>
      )}

      <div
        className={cn(
          'grid gap-4 px-6 pb-8',
          days.length >= 3 ? 'md:grid-cols-3' : days.length === 2 ? 'md:grid-cols-2' : 'max-w-sm mx-auto w-full'
        )}
      >
        {days.map((d) => {
          const isNight = d.date === '2026-12-24';
          return (
            <div
              key={d.date}
              className={cn(
                'rounded-md bg-white p-5',
                isNight && 'ring-2 ring-sanctuary-accent'
              )}
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{d.dayLabel}</p>
              {d.title && (
                <p className="mt-0.5 font-serif text-lg font-semibold text-foreground">{d.title}</p>
              )}
              <ul className="mt-3 divide-y divide-gray-200">
                {d.offices.map((o) => (
                  <li key={o.label} className="flex items-baseline justify-between gap-3 py-2.5">
                    <span className="text-foreground">
                      {o.label}
                      {o.note && <span className="block text-xs text-muted-foreground">{o.note}</span>}
                    </span>
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-3 py-1 text-sm font-semibold',
                        o.highlight ? 'bg-sanctuary-accent text-primary' : 'bg-stone-100 text-foreground'
                      )}
                    >
                      {o.time}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <p className="border-t border-white/10 px-6 py-4 text-center text-sm text-white/70">{noelFooter}</p>
    </div>
  );
}
