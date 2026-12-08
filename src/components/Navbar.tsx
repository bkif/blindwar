import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavLinkItem {
  href: string;
  label: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { href: '#concept', label: 'Concept' },
  { href: '#regles', label: 'Règles' },
  { href: '#demo', label: 'Démo jouable' },
  { href: '#simulateur', label: 'Scénarios' },
  { href: '#personnages', label: 'Personnages' },
  { href: '#bande-annonce', label: 'Bande-Annonce' },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#0B0E14]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1 : Wordmark unique sur une seule ligne */}
        <a
          href="#concept"
          className="font-display text-lg font-bold tracking-[0.14em] text-[#F3F5F8] transition-colors hover:text-[#E5A93C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A93C] whitespace-nowrap shrink-0"
        >
          BLIND WAR
        </a>

        {/* Zone 2 : Liens de navigation concis sur une seule ligne */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#9AA5B8]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 transition-colors duration-150 hover:text-[#F3F5F8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A93C] after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-[#E5A93C] after:transition-transform after:duration-150 hover:after:scale-x-100 whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3 : Action principale + bouton mobile */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#demo"
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#E5A93C] px-4 py-2 text-sm font-semibold text-[#0B0E14] transition-colors duration-150 hover:bg-[#EEB952] active:bg-[#D59729] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] whitespace-nowrap shrink-0"
          >
            Jouer à la démo
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/[0.1] bg-[#121722] text-[#F3F5F8] transition-colors hover:bg-[#1A2232] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          className="border-t border-white/[0.08] bg-[#0B0E14] px-4 pb-5 pt-3 md:hidden"
        >
          <nav aria-label="Navigation mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-md px-3 text-base font-medium text-[#F3F5F8] transition-colors hover:bg-[#121722] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C]"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 border-t border-white/[0.08] pt-4">
            <p className="px-3 text-xs text-[#9AA5B8]">
              Projet en développement · Règles susceptibles d’évoluer
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
