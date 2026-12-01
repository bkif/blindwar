import { useState } from 'react';
import { ChevronLeft, ChevronRight, FileText, Film } from 'lucide-react';
import trailerAtmosphereImg from '../assets/images/trailer_teaser_atmosphere_1796137953073.jpg';
import { FULL_VOICEOVER_SCRIPT, TRAILER_SEQUENCES } from '../data/blindWarData';

export function TrailerConceptSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'storyboard' | 'script'>('storyboard');
  const [imgFailed, setImgFailed] = useState(false);

  const activeSequence = TRAILER_SEQUENCES[activeIndex] ?? TRAILER_SEQUENCES[0]!;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? TRAILER_SEQUENCES.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % TRAILER_SEQUENCES.length);
  };

  return (
    <section
      id="bande-annonce"
      className="border-b border-white/[0.08] bg-[#0B0E14] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* En-tête de section */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#38BDF8]">
              Bande-Annonce & Vision · Format 65 secondes
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F3F5F8] sm:text-4xl">
              Storyboard promotionnel et script voix off
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#9AA5B8]">
              Pensé pour présenter Blind War à des joueurs, testeurs ou collaborateurs : six
              séquences calibrées sur 65 secondes mettant en scène la tension silencieuse du 9 × 9
              sans enfermer le jeu dans un lore figé.
            </p>
          </div>

          {/* Bascule Storyboard séquentiel / Script intégral */}
          <div
            role="group"
            aria-label="Mode de lecture du concept bande-annonce"
            className="inline-flex w-full rounded-lg border border-white/[0.08] bg-[#121722] p-1 sm:w-auto"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'storyboard'}
              onClick={() => setViewMode('storyboard')}
              className={`flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] sm:flex-none ${
                viewMode === 'storyboard'
                  ? 'bg-[#E5A93C] text-[#0B0E14]'
                  : 'text-[#9AA5B8] hover:text-[#F3F5F8]'
              }`}
            >
              <Film className="h-3.5 w-3.5" aria-hidden="true" />
              Storyboard (6 séquences)
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'script'}
              onClick={() => setViewMode('script')}
              className={`flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] sm:flex-none ${
                viewMode === 'script'
                  ? 'bg-[#E5A93C] text-[#0B0E14]'
                  : 'text-[#9AA5B8] hover:text-[#F3F5F8]'
              }`}
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              Script voix off complet
            </button>
          </div>
        </div>

        {/* Vue Storyboard */}
        {viewMode === 'storyboard' ? (
          <div className="mt-10 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            {/* Liste chronologique des 6 séquences */}
            <div className="space-y-2 lg:col-span-5" role="tablist" aria-label="Séquences du teaser">
              {TRAILER_SEQUENCES.map((seq, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={seq.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveIndex(idx)}
                    className={`flex w-full items-start justify-between gap-4 rounded-xl border px-4 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] ${
                      isActive
                        ? 'border-[#E5A93C]/60 bg-[#1A2232]'
                        : 'border-white/[0.07] bg-[#121722] hover:border-white/[0.16]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs tabular-nums text-[#9AA5B8]">
                        Séquence {seq.index} · {seq.timecode}
                      </p>
                      <p className="mt-1 font-display text-base font-semibold text-[#F3F5F8]">
                        {seq.title}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`mt-1 font-mono text-xs tabular-nums ${
                        isActive ? 'text-[#E5A93C]' : 'text-white/25'
                      }`}
                    >
                      {seq.index}/06
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Moniteur de séquence synchronisé */}
            <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-[#121722] lg:col-span-7">
              <div>
                {/* Visuel d'atmosphère 16:9 */}
                <div className="relative aspect-video w-full overflow-hidden border-b border-white/[0.08] bg-[#0B0E14]">
                  {!imgFailed ? (
                    <img
                      src={trailerAtmosphereImg}
                      alt="Atmosphère visuelle du teaser Blind War sur plateau sombre"
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="h-full w-full object-cover opacity-70"
                    />
                  ) : (
                    <div className="tactical-grid-bg h-full w-full" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/45 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                    <p className="font-mono text-xs tabular-nums text-[#E5A93C]">
                      Séquence {activeSequence.index} / 06 · {activeSequence.timecode}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-bold text-[#F3F5F8]">
                      {activeSequence.title}
                    </h3>
                  </div>
                </div>

                {/* Détails de mise en scène + voix off */}
                <div className="space-y-5 p-6">
                  <div>
                    <p className="text-xs font-medium text-[#E5A93C]">Voix off (Français)</p>
                    <blockquote className="mt-2 font-display text-lg font-semibold leading-snug text-[#F3F5F8] sm:text-xl">
                      {activeSequence.voiceover}
                    </blockquote>
                  </div>

                  <div className="grid grid-cols-1 gap-4 border-t border-white/[0.07] pt-5 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-medium text-[#38BDF8]">Direction visuelle</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#9AA5B8]">
                        {activeSequence.visualDirection}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[#9AA5B8]">Design sonore & rythme</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#9AA5B8]">
                        {activeSequence.audioCue}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Navigation entre séquences */}
              <div className="flex items-center justify-between border-t border-white/[0.07] px-6 py-4">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-xs font-medium text-[#F3F5F8] transition-colors hover:border-white/25 hover:bg-[#1A2232] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] whitespace-nowrap shrink-0"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Séquence précédente
                </button>

                <span className="font-mono text-xs tabular-nums text-[#9AA5B8]">
                  {activeSequence.timecode}
                </span>

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-xs font-medium text-[#F3F5F8] transition-colors hover:border-white/25 hover:bg-[#1A2232] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] whitespace-nowrap shrink-0"
                >
                  Séquence suivante
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Vue Script intégral synchronisable */
          <div className="mt-10 rounded-xl border border-white/[0.08] bg-[#121722] p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/[0.08] pb-4">
              <h3 className="font-display text-xl font-semibold text-[#F3F5F8]">
                Script complet de la voix off (00:00 – 01:05)
              </h3>
              <span className="text-xs text-[#9AA5B8]">
                Cliquez sur une réplique pour l’ouvrir dans le storyboard
              </span>
            </div>

            <ol className="mt-6 space-y-4">
              {FULL_VOICEOVER_SCRIPT.map((entry, idx) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveIndex(idx);
                      setViewMode('storyboard');
                    }}
                    className="group flex w-full flex-col gap-1.5 rounded-lg border border-white/[0.06] bg-[#0B0E14]/70 p-4 text-left transition-colors hover:border-[#E5A93C]/50 hover:bg-[#1A2232]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] sm:flex-row sm:items-baseline sm:gap-6"
                  >
                    <span className="shrink-0 font-mono text-xs tabular-nums text-[#E5A93C]">
                      {entry.timecode}
                    </span>
                    <span className="text-base leading-relaxed text-[#F3F5F8] group-hover:text-white">
                      {entry.line}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
