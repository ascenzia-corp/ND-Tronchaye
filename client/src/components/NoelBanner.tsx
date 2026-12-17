import { Link, useLocation } from 'react-router-dom';
import { Star, ChevronRight } from 'lucide-react';
import { getNoelSchedule, NOEL_ANCHOR } from '@/lib/noel';

/** Bandeau fin affiché sous le menu, sur toutes les pages publiques, jusqu'au 26 décembre. */
export default function NoelBanner() {
  const location = useLocation();
  const { active } = getNoelSchedule();
  if (!active) return null;

  const onHome = location.pathname === '/';

  return (
    <Link
      to={`/#${NOEL_ANCHOR}`}
      onClick={(e) => {
        if (onHome) {
          e.preventDefault();
          document.getElementById(NOEL_ANCHOR)?.scrollIntoView({ behavior: 'smooth' });
        }
      }}
      className="flex h-9 items-center justify-center gap-2 bg-sanctuary-accent px-4 text-sm font-semibold text-primary hover:bg-[#e0b04f] transition-colors"
    >
      <Star className="h-4 w-4 shrink-0 fill-current" />
      <span className="truncate">
        Noël au sanctuaire<span className="hidden sm:inline"> : messes et confessions</span>
      </span>
      <span className="flex items-center underline underline-offset-2 shrink-0">
        Voir les horaires
        <ChevronRight className="h-4 w-4" />
      </span>
    </Link>
  );
}
