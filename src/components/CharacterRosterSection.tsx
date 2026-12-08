import { useMemo, useState } from 'react';
import { HelpCircle, Search, X, Zap } from 'lucide-react';
import {
  CHARACTERS,
  type AccentTone,
  type CharacterCategory,
  type CharacterSpec,
} from '../data/blindWarData';
import { TacticalEmblem } from './TacticalEmblems';

type RosterFilter = 'all' | CharacterCategory | 'ultimate';

function getAccentEmblemColor(accent: AccentTone): string {
  switch (accent) {
    case 'amber':
      return 'text-[#E5A93C] border-[#E5A93C]/35';
    case 'cyan':
      return 'text-[#38BDF8] border-[#38BDF8]/35';
    case 'crimson':
      return 'text-[#F43F5E] border-[#F43F5E]/35';
    default:
      return 'text-[#9AA5B8] border-white/[0.14]';
  }
}

function getCategoryLabel(category: CharacterCategory): string {
  switch (category) {
    case 'offense':
      return 'Offensif & Neutralisation';
    case 'defense':
      return 'Défense & Contrôle';
    case 'support':
      return 'Info, Soutien & Tempo';
  }
}

export function CharacterRosterSection() {
  const [filter, setFilter] = useState<RosterFilter>('all');
  const [query, setQuery] = useState('');

  const counts = useMemo(
    () => ({
      offense: CHARACTERS.filter((c) => c.category === 'offense').length,
      defense: CHARACTERS.filter((c) => c.category === 'defense').length,
      support: CHARACTERS.filter((c) => c.category === 'support').length,
      ultimate: CHARACTERS.filter((c) => c.ultimateStatus === 'defined').length,
    }),
    [],
  );

  const filteredCharacters = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return CHARACTERS.filter((character) => {
      const matchesFilter =
        filter === 'all' ||
        (filter === 'ultimate'
          ? character.ultimateStatus === 'defined'
          : character.category === filter);
      if (!matchesFilter) {
        return false;
      }
      if (!normalized) {
        return true;
      }
      const haystack = [
        character.name,
        character.role,
        character.abilityName,
        character.rangeSummary,
        character.durationCooldownSummary,
        character.ultimateSummary,
        character.summary,
        ...(character.ultimateDetails ?? []),
        ...character.establishedMechanics,
        ...character.openQuestions,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [filter, query]);

  const handleResetFilters = () => {
    setFilter('all');
    setQuery('');
  };

  return (
    <section
      id="personnages"
      className="border-b border-white/[0.08] bg-[#0B0E14] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* En-tête de section */}
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-[#E5A93C]">
            Codex des 16 pions · Référentiel v1.0
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F3F5F8] sm:text-4xl">
            Fiches détaillées des 16 personnages
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#9AA5B8]">
            Les 16 pions disposent tous de mécaniques établies dans le document de référence. Chaque
            fiche distingue clairement les{' '}
            <strong className="font-semibold text-[#F3F5F8]">règles validées</strong> (portées,
            cooldowns en actions confondues, Ultimes) des{' '}
            <strong className="font-semibold text-[#F3F5F8]">points encore à préciser</strong>, sans
            inventer aucune valeur manquante.
          </p>
        </div>

        {/* Barre de filtrage et recherche */}
        <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Onglets de filtre fonctionnels */}
          <div
            role="tablist"
            aria-label="Filtrer les personnages par catégorie"
            className="inline-flex flex-wrap gap-1 rounded-lg border border-white/[0.08] bg-[#121722] p-1"
          >
            {(
              [
                { id: 'all', label: `Tous (${CHARACTERS.length})` },
                { id: 'offense', label: `Offensif (${counts.offense})` },
                { id: 'defense', label: `Défense (${counts.defense})` },
                { id: 'support', label: `Soutien & Info (${counts.support})` },
                { id: 'ultimate', label: `Ultime défini (${counts.ultimate})` },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] sm:text-sm ${
                    active
                      ? 'bg-[#E5A93C] text-[#0B0E14]'
                      : 'text-[#9AA5B8] hover:text-[#F3F5F8]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Champ de recherche */}
          <div className="relative w-full lg:w-80">
            <label htmlFor="character-search" className="sr-only">
              Rechercher un personnage, une capacité ou un cooldown
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9AA5B8]"
            />
            <input
              id="character-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher un pion, mur, piège…"
              className="h-11 w-full rounded-lg border border-white/[0.1] bg-[#121722] pl-10 pr-10 text-sm text-[#F3F5F8] placeholder:text-[#9AA5B8]/70 transition-colors focus:border-[#E5A93C]/70 focus:outline-none"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Effacer la recherche"
                className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[#9AA5B8] hover:text-[#F3F5F8] focus-visible:outline-2 focus-visible:outline-[#E5A93C]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Compteur de résultats */}
        <p className="mt-5 font-mono text-xs tabular-nums text-[#9AA5B8]">
          {filteredCharacters.length} pion{filteredCharacters.length > 1 ? 's' : ''} affiché
          {filteredCharacters.length > 1 ? 's' : ''} sur {CHARACTERS.length}
        </p>

        {/* Grille des personnages ou état vide */}
        {filteredCharacters.length === 0 ? (
          <div className="mt-6 rounded-xl border border-white/[0.08] bg-[#121722] px-6 py-12 text-center">
            <p className="font-display text-lg font-semibold text-[#F3F5F8]">
              Aucun personnage ne correspond à votre recherche
            </p>
            <p className="mt-2 text-sm text-[#9AA5B8]">
              Essayez un autre mot-clé (ex. Révélateur, Shuriken, Maison, piège, 7 actions) ou
              réinitialisez les filtres.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#E5A93C] px-4 py-2 text-sm font-semibold text-[#0B0E14] transition-colors hover:bg-[#EEB952] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C]"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredCharacters.map((character) => (
              <CharacterCard key={character.id} character={character} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function CharacterCard({ character }: { character: CharacterSpec }) {
  return (
    <article className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#121722] p-6 transition-colors duration-150 hover:border-white/[0.16]">
      <div>
        {/* En-tête : emblème + titre + rôle */}
        <div className="flex items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border bg-[#0B0E14] ${getAccentEmblemColor(character.accent)}`}
          >
            <TacticalEmblem characterId={character.id} className="h-6 w-6" />
          </div>

          <div className="min-w-0">
            <h3 className="font-display text-xl font-semibold text-[#F3F5F8]">
              {character.name}
            </h3>
            <p className="mt-1 text-xs leading-snug text-[#9AA5B8]">
              <span className="font-medium text-[#38BDF8]">
                {getCategoryLabel(character.category)}
              </span>
              <span aria-hidden="true" className="mx-1.5 text-white/25">
                ·
              </span>
              <span>{character.role}</span>
            </p>
            {character.armyLimitNote && (
              <p className="mt-1 text-xs font-medium text-[#E5A93C]">
                {character.armyLimitNote}
              </p>
            )}
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#9AA5B8]">
          {character.summary}
        </p>

        {/* Fiche synthétique Portée / Durée & CD / Ultime (Section 11) */}
        <dl className="mt-4 grid grid-cols-1 gap-2 rounded-lg border border-white/[0.07] bg-[#0B0E14]/70 p-3 text-xs">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="shrink-0 text-[#9AA5B8]">Capacité</dt>
            <dd className="text-right font-medium text-[#F3F5F8]">{character.abilityName}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-white/[0.05] pt-2">
            <dt className="shrink-0 text-[#9AA5B8]">Portée</dt>
            <dd className="text-right text-[#F3F5F8]/90">{character.rangeSummary}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-white/[0.05] pt-2">
            <dt className="shrink-0 text-[#9AA5B8]">Durée / CD</dt>
            <dd className="text-right font-mono text-[11px] text-[#E5A93C]">
              {character.durationCooldownSummary}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-white/[0.05] pt-2">
            <dt className="shrink-0 text-[#9AA5B8]">Ultime</dt>
            <dd
              className={`text-right font-medium ${
                character.ultimateStatus === 'defined'
                  ? 'text-[#E5A93C]'
                  : 'text-[#9AA5B8]'
              }`}
            >
              {character.ultimateSummary}
            </dd>
          </div>
        </dl>

        {/* Règles connues */}
        <div className="mt-5 border-t border-white/[0.07] pt-4">
          <h4 className="text-xs font-semibold text-[#F3F5F8]">Règles connues</h4>
          <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#F3F5F8]/90">
            {character.establishedMechanics.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#38BDF8]"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Encart Ultime défini si présent (Builder & Assassin/Ninja) */}
        {character.ultimateDetails && character.ultimateDetails.length > 0 && (
          <div className="mt-4 rounded-lg border border-[#E5A93C]/30 bg-[#E5A93C]/[0.07] p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#E5A93C]">
              <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Ultime : {character.ultimateSummary}</span>
            </p>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#F3F5F8]/90">
              {character.ultimateDetails.map((detail) => (
                <li key={detail} className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#E5A93C]"
                  />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Encart honnête sur les points encore à préciser */}
      {character.openQuestions.length > 0 && (
        <div className="mt-5 rounded-lg border border-white/[0.08] bg-[#0B0E14]/80 p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-[#E5A93C]">
            <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>À préciser</span>
          </p>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#9AA5B8]">
            {character.openQuestions.map((question) => (
              <li key={question} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#E5A93C]/70"
                />
                <span>{question}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
