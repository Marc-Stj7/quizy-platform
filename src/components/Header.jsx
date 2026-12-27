import { Link, NavLink, useLocation } from 'react-router-dom';
import { button } from '../styles/ui.js';
import ThemeToggle from './ThemeToggle.jsx';

const LINKS = [
  { to: '/', label: 'Accueil' },
  { to: '/examens', label: 'Examens' },
  { to: '/scores', label: 'Scores' },
  { to: '/guide', label: 'Guide' },
];

/** En-tête collant et translucide : logo, liens vers les autres pages et choix du thème. */
export default function Header() {
  const { pathname } = useLocation();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/80 backdrop-blur-md">
      <div className="h-1 bg-gradient-band" aria-hidden="true" />
      <div className="mx-auto flex max-w-[880px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          to="/"
          translate="no"
          className="flex items-center gap-2 rounded-lg text-xl font-bold tracking-tight text-ink"
        >
          <span aria-hidden="true">🧠</span>
          <span className="text-gradient-brand">React Quiz</span>
        </Link>
        {/* Mobile : logo et thème sur la première ligne, menu sur la seconde. */}
        <div className="flex items-center gap-2 max-sm:contents">
          <nav
            aria-label="Navigation principale"
            className="flex flex-wrap gap-1 max-sm:order-last max-sm:w-full"
          >
            {LINKS.filter((link) => link.to !== pathname).map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={button('ghost', 'min-h-11 max-sm:px-2')}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
