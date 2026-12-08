import { useEffect, useState } from 'react';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import heroBoardImg from '../assets/images/hero_tactical_board_1796137950281.jpg';
import perspectiveDetailImg from '../assets/images/perspective_mask_detail_1796137951254.jpg';
import {
  CORE_OVERVIEW_FACTS,
  GAME_TAGLINES,
  type CharacterId,
} from '../data/blindWarData';
import { TacticalEmblem } from './TacticalEmblems';

interface PreviewPieceOption {
  id: CharacterId;
  name: string;
  note: string;
}

const PREVIEW_PIECES: PreviewPieceOption[] = [
  {
    id: 'bombardier',
    name: 'Bombardier',
    note: 'Bombe en X (CD 7 actions) : élimine au centre, élimine les Dummies et étourdit en diagonale.',
  },
  {
    id: 'revelateur',
    name: 'Révélateur',
    note: 'Retire physiquement le cache d’une seule pièce ennemie dans sa zone 3 × 3 pendant 2 tours.',
  },
  {
    id: 'provocateur',
    name: 'Provocateur',
    note: 'Usage unique : se démasque pour rediriger les capacités offensives adverses au prochain tour.',
  },
  {
    id: 'dummy',
    name: 'Dummy',
    note: 'Pièce de base sans capacité (3 max au départ) : avance, recule, bouge latéralement, capture en diagonale.',
  },
];

export function HeroSection() {
  const [taglineIndex, setTaglineIndex] = useState(0);
  const [previewSide, setPreviewSide] = useState<'owner' | 'opponent'>('owner');
  const [selectedPieceId, setSelectedPieceId] = useState<CharacterId>('bombardier');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [detailImgFailed, setDetailImgFailed] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setTaglineIndex((current) => (current + 1) % GAME_TAGLINES.secondary.length);
    }, 5200);

    return () => window.clearInterval(timer);
  }, []);

  const selectedPiece =
    PREVIEW_PIECES.find((piece) => piece.id === selectedPieceId) ?? PREVIEW_PIECES[0]!;
  const activeTagline = GAME_TAGLINES.secondary[taglineIndex] ?? GAME_TAGLINES.secondary[0];

  return (
    <section
      id="concept"
      className="relative isolate overflow-hidden border-b border-white/[0.08] bg-[#0B0E14]"
    >
      {/* Arrière-plan atmosphérique du plateau d'obsidienne */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        {!heroImgFailed ? (
          <img
            src={heroBoardImg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="h-full w-full object-cover object-center opacity-30"
          />
        ) : (
          <div className="tactical-grid-bg h-full w-full opacity-70" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0E14]/80 via-[#0B0E14]/88 to-[#0B0E14]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0E14] via-[#0B0E14]/70 to-transparent" />
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 lg:px-8 lg:pb-24 lg:pt-20">
        {/* Grille principale équilibrée 2 colonnes */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Colonne gauche : Accroche, positionnement et CTAs */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#9AA5B8]">
                Projet en développement
                <span aria-hidden="true" className="mx-2 text-white/25">
                  ·
                </span>
                Stratégie asymétrique à information cachée
                <span aria-hidden="true" className="mx-2 text-white/25">
                  ·
                </span>
                Plateau 9 × 9
              </p>

              <h1 className="mt-5 max-w-2xl font-display text-[clamp(2.25rem,4.3vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-[#F3F5F8]">
                {GAME_TAGLINES.primaryHook}
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#9AA5B8] sm:text-lg">
                Dans <span className="font-semibold text-[#F3F5F8]">Blind War</span>, deux armées
                secrètes s’affrontent sur un plateau de 81 cases. On voit les pièces adverses, mais
                pas ce qu’elles sont : chaque camp connaît ses propres pions pendant que l’armée
                ennemie demeure masquée. Pour gagner, il faut capturer toutes les pièces adverses.
              </p>

              {/* Bandeau d'accroches secondaires rotatives + sélection manuelle */}
              <div className="mt-8 border-y border-white/[0.08] py-4">
                <p
                  aria-live="polite"
                  className="min-h-[3rem] text-sm font-medium leading-relaxed text-[#E5A93C] sm:min-h-[1.75rem] sm:text-base"
                >
                  « {activeTagline} »
                </p>
                <div className="mt-3 flex items-center gap-2" role="tablist" aria-label="Accroches du jeu">
                  {GAME_TAGLINES.secondary.map((line, index) => (
                    <button
                      key={line}
                      type="button"
                      role="tab"
                      aria-selected={taglineIndex === index}
                      aria-label={`Afficher l'accroche ${index + 1}`}
                      onClick={() => setTaglineIndex(index)}
                      className={`h-1.5 rounded-full transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A93C] ${
                        taglineIndex === index
                          ? 'w-10 bg-[#E5A93C]'
                          : 'w-4 bg-white/20 hover:bg-white/40'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Actions principales */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#demo"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#E5A93C] px-5 py-2.5 text-sm font-semibold text-[#0B0E14] transition-colors duration-150 hover:bg-[#EEB952] active:bg-[#D59729] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] whitespace-nowrap shrink-0"
              >
                Jouer à la démo 3D
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="#simulateur"
                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-white/[0.14] bg-[#121722] px-5 py-2.5 text-sm font-medium text-[#F3F5F8] transition-colors duration-150 hover:border-white/30 hover:bg-[#1A2232] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] whitespace-nowrap shrink-0"
              >
                Scénarios tactiques
              </a>

              <a
                href="#personnages"
                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-white/[0.1] bg-transparent px-4 py-2.5 text-sm font-medium text-[#9AA5B8] transition-colors duration-150 hover:border-white/25 hover:text-[#F3F5F8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] whitespace-nowrap shrink-0"
              >
                Les 16 pions
              </a>
            </div>
          </div>

          {/* Colonne droite : Aperçu interactif à double perspective (Propriétaire vs Adversaire) */}
          <div className="flex flex-col justify-between rounded-xl border border-white/[0.09] bg-[#121722]/95 p-6 lg:col-span-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#F3F5F8]">
                    Double lecture d’une même pièce
                  </h2>
                  <p className="mt-0.5 text-xs text-[#9AA5B8]">
                    Basculez entre votre regard et celui de l’adversaire
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="Choisir la perspective d'aperçu"
                  className="inline-flex rounded-lg border border-white/[0.08] bg-[#0B0E14] p-1"
                >
                  <button
                    type="button"
                    aria-pressed={previewSide === 'owner'}
                    onClick={() => setPreviewSide('owner')}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] ${
                      previewSide === 'owner'
                        ? 'bg-[#1A2232] text-[#E5A93C]'
                        : 'text-[#9AA5B8] hover:text-[#F3F5F8]'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Propriétaire
                  </button>
                  <button
                    type="button"
                    aria-pressed={previewSide === 'opponent'}
                    onClick={() => setPreviewSide('opponent')}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] ${
                      previewSide === 'opponent'
                        ? 'bg-[#1A2232] text-[#F3F5F8]'
                        : 'text-[#9AA5B8] hover:text-[#F3F5F8]'
                    }`}
                  >
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    Adversaire
                  </button>
                </div>
              </div>

              {/* Visuel macro de référence + pièce interactive */}
              <div className="relative mt-5 overflow-hidden rounded-lg border border-white/[0.08] bg-[#0B0E14]">
                {!detailImgFailed ? (
                  <img
                    src={perspectiveDetailImg}
                    alt="Comparaison visuelle entre la face opaque masquée et la face gravée d'une pièce Blind War"
                    referrerPolicy="no-referrer"
                    onError={() => setDetailImgFailed(true)}
                    className="h-44 w-full object-cover opacity-55"
                  />
                ) : (
                  <div className="tactical-grid-bg h-44 w-full" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/55 to-transparent" />

                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                  <div
                    className={`flex h-20 w-20 items-center justify-center rounded-xl border transition-all duration-200 ${
                      previewSide === 'owner'
                        ? 'border-[#E5A93C]/60 bg-[#121722]/95 text-[#E5A93C]'
                        : 'border-white/20 bg-[#0B0E14]/95 text-[#9AA5B8]'
                    }`}
                  >
                    <TacticalEmblem
                      characterId={previewSide === 'owner' ? selectedPiece.id : 'masked'}
                      className="h-10 w-10"
                    />
                  </div>

                  <p className="mt-3 font-display text-base font-semibold text-[#F3F5F8]">
                    {previewSide === 'owner' ? selectedPiece.name : 'Pièce adverse masquée'}
                  </p>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#9AA5B8]">
                    {previewSide === 'owner'
                      ? selectedPiece.note
                      : 'Cache physique fermé : impossible de savoir s’il s’agit d’un Bombardier, d’un Révélateur ou d’un simple Dummy.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Sélecteur rapide de pièce à tester */}
            <div className="mt-5">
              <p className="text-xs text-[#9AA5B8]">
                Tester avec une pièce de votre armée :
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {PREVIEW_PIECES.map((piece) => {
                  const isActive = selectedPiece.id === piece.id;
                  return (
                    <button
                      key={piece.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedPieceId(piece.id)}
                      className={`min-h-[38px] rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap truncate focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] ${
                        isActive
                          ? 'border-[#E5A93C]/50 bg-[#1A2232] text-[#F3F5F8]'
                          : 'border-white/[0.07] bg-[#0B0E14]/70 text-[#9AA5B8] hover:border-white/20 hover:text-[#F3F5F8]'
                      }`}
                    >
                      {piece.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Bandeau de 4 repères fondamentaux sur toute la largeur */}
        <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.08] lg:grid-cols-4">
          {CORE_OVERVIEW_FACTS.map((fact) => (
            <div key={fact.label} className="bg-[#121722] px-5 py-5">
              <p className="text-xs text-[#9AA5B8]">{fact.label}</p>
              <p className="mt-1.5 font-mono text-xl font-medium tabular-nums text-[#F3F5F8] sm:text-2xl">
                {fact.value}
              </p>
              <p className="mt-1 text-xs text-[#9AA5B8]/85">{fact.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
