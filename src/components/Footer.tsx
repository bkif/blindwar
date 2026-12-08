export function Footer() {
  return (
    <footer className="bg-[#0B0E14] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-white/[0.08] pb-8 md:flex-row md:items-start">
          <div className="max-w-md">
            <p className="font-display text-lg font-bold tracking-[0.14em] text-[#F3F5F8]">
              BLIND WAR
            </p>
            <p className="mt-2 text-sm text-[#9AA5B8]">
              Blind War — Jeu de stratégie asymétrique à information cachée — Version de conception
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#9AA5B8]/80">
              Document de travail (v1.0) : les règles, portées, délais de récupération et points
              marqués « à préciser » restent susceptibles d’évoluer au fil des séances de playtest.
            </p>
          </div>

          <nav
            aria-label="Liens de pied de page"
            className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#9AA5B8]"
          >
            <a
              href="#concept"
              className="transition-colors hover:text-[#F3F5F8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A93C]"
            >
              Concept
            </a>
            <a
              href="#regles"
              className="transition-colors hover:text-[#F3F5F8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A93C]"
            >
              Règles & Mécaniques
            </a>
            <a
              href="#demo"
              className="transition-colors hover:text-[#F3F5F8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A93C]"
            >
              Démo jouable
            </a>
            <a
              href="#simulateur"
              className="transition-colors hover:text-[#F3F5F8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A93C]"
            >
              Scénarios 9×9
            </a>
            <a
              href="#personnages"
              className="transition-colors hover:text-[#F3F5F8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A93C]"
            >
              Personnages
            </a>
            <a
              href="#bande-annonce"
              className="transition-colors hover:text-[#F3F5F8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A93C]"
            >
              Bande-Annonce
            </a>
          </nav>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-[#9AA5B8]/75 sm:flex-row sm:items-center">
          <p>Observe. Déduis. Mémorise. Attaque.</p>
          <p>Plateau 9 × 9 · 16 pions documentés · Référentiel de conception v1.0</p>
        </div>
      </div>
    </footer>
  );
}
