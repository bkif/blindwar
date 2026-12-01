import { useState } from 'react';
import { RotateCcw, ShieldAlert, Zap } from 'lucide-react';
import { RULE_PILLARS, type AccentTone } from '../data/blindWarData';

function accentTextClass(accent: AccentTone): string {
  switch (accent) {
    case 'amber':
      return 'text-[#E5A93C]';
    case 'cyan':
      return 'text-[#38BDF8]';
    case 'crimson':
      return 'text-[#F43F5E]';
    default:
      return 'text-[#9AA5B8]';
  }
}

export function GameRulesSection() {
  const [ultimatesUsed, setUltimatesUsed] = useState(0);
  const [currentCaptures, setCurrentCaptures] = useState(3);
  const [isBlocked, setIsBlocked] = useState(false);
  const [carrierCapturedNotice, setCarrierCapturedNotice] = useState(false);

  const currentThreshold = 5 + ultimatesUsed;
  const isGaugeReady = currentCaptures >= currentThreshold;
  const canTriggerUltimate = isGaugeReady && !isBlocked;
  const progressPercent = Math.min(100, Math.round((currentCaptures / currentThreshold) * 100));

  const handleAddCapture = () => {
    setCarrierCapturedNotice(false);
    setCurrentCaptures((prev) => Math.min(currentThreshold, prev + 1));
  };

  const handleTriggerUltimate = () => {
    if (!canTriggerUltimate) {
      return;
    }
    setCarrierCapturedNotice(false);
    setUltimatesUsed((prev) => prev + 1);
    setCurrentCaptures(0);
  };

  const handleSimulateCarrierLoss = () => {
    setCarrierCapturedNotice(true);
  };

  const handleResetGauge = () => {
    setUltimatesUsed(0);
    setCurrentCaptures(0);
    setIsBlocked(false);
    setCarrierCapturedNotice(false);
  };

  return (
    <section
      id="regles"
      className="border-b border-white/[0.08] bg-[#0B0E14] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* En-tête de section */}
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#E5A93C]">
            Règles & Mécaniques établies
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F3F5F8] sm:text-4xl">
            Une structure rigoureuse, zéro hasard
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#9AA5B8]">
            Blind War repose sur des règles courtes mais impitoyables : déploiement secret,
            annonces verbales obligatoires, horloges de comptage distinctes et montée progressive
            des seuils d’Ultime.
          </p>
        </div>

        {/* Trois piliers éditoriaux numérotés */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {RULE_PILLARS.map((pillar) => (
            <article
              key={pillar.id}
              className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#121722] p-6"
            >
              <div>
                <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.07] pb-4">
                  <span className={`font-mono text-sm font-medium tabular-nums ${accentTextClass(pillar.accent)}`}>
                    {pillar.number}.
                  </span>
                  <span className="text-xs text-[#9AA5B8]">{pillar.category}</span>
                </div>

                <h3 className="mt-5 font-display text-xl font-semibold text-[#F3F5F8]">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#9AA5B8]">
                  {pillar.summary}
                </p>

                <ul className="mt-5 space-y-3 border-t border-white/[0.06] pt-5 text-sm leading-relaxed text-[#F3F5F8]/90">
                  {pillar.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#9AA5B8]"
                      />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        {/* Bloc interactif : Jauge d'Ultime collective + Horloges de comptage */}
        <div className="mt-12 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Visualiseur interactif de la jauge d'Ultime collective */}
          <div className="rounded-xl border border-white/[0.08] bg-[#121722] p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#E5A93C]">
                  Simulation interactive · Jauge collective d’équipe
                </p>
                <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#F3F5F8]">
                  Progression des seuils d’Ultime (5 → 6 → 7…)
                </h3>
              </div>

              <button
                type="button"
                onClick={handleResetGauge}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-white/[0.1] bg-[#0B0E14] px-3 py-1.5 text-xs font-medium text-[#9AA5B8] transition-colors hover:border-white/25 hover:text-[#F3F5F8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Réinitialiser
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#9AA5B8]">
              Toute l’armée alimente une seule jauge à chaque capture adverse. Chaque Ultime
              déclenché réinitialise la jauge et augmente le palier suivant de +1 capture.
            </p>

            {/* Compteurs tabulaires */}
            <div className="mt-6 grid grid-cols-3 gap-4 border-y border-white/[0.08] py-4">
              <div>
                <p className="text-xs text-[#9AA5B8]">Captures cumulées</p>
                <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#F3F5F8]">
                  {currentCaptures} / {currentThreshold}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#9AA5B8]">Ultimes déclenchés</p>
                <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#E5A93C]">
                  {ultimatesUsed}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#9AA5B8]">Prochain palier</p>
                <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#9AA5B8]">
                  {currentThreshold + 1} captures
                </p>
              </div>
            </div>

            {/* Barre segmentée */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#F3F5F8]">
                  {isBlocked
                    ? 'Statut : Activation bloquée (Stun ou Saboteur)'
                    : isGaugeReady
                      ? 'Statut : Ultime prêt à être déclenché'
                      : `Statut : Encore ${currentThreshold - currentCaptures} capture${currentThreshold - currentCaptures > 1 ? 's' : ''} requise${currentThreshold - currentCaptures > 1 ? 's' : ''}`}
                </span>
                <span className="font-mono tabular-nums text-[#9AA5B8]">{progressPercent}%</span>
              </div>

              <div
                className="mt-2.5 grid gap-1.5"
                style={{ gridTemplateColumns: `repeat(${currentThreshold}, minmax(0, 1fr))` }}
                role="progressbar"
                aria-valuenow={currentCaptures}
                aria-valuemin={0}
                aria-valuemax={currentThreshold}
                aria-label="Progression vers le prochain Ultime collectif"
              >
                {Array.from({ length: currentThreshold }, (_, idx) => {
                  const filled = idx < currentCaptures;
                  return (
                    <div
                      key={idx}
                      className={`h-3 rounded-sm transition-colors duration-200 ${
                        filled
                          ? isBlocked
                            ? 'bg-[#F43F5E]'
                            : 'bg-[#E5A93C]'
                          : 'bg-white/[0.08]'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Séquence de paliers */}
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums text-[#9AA5B8]">
                {[0, 1, 2, 3].map((step) => {
                  const threshold = 5 + step;
                  const isDone = step < ultimatesUsed;
                  const isCurrent = step === ultimatesUsed;
                  return (
                    <span
                      key={threshold}
                      className={
                        isCurrent
                          ? 'font-semibold text-[#E5A93C]'
                          : isDone
                            ? 'text-[#38BDF8] line-through'
                            : 'text-[#9AA5B8]/60'
                      }
                    >
                      Palier {step + 1} : {threshold}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Contrôles interactifs */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleAddCapture}
                disabled={isGaugeReady}
                className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-white/[0.14] bg-[#1A2232] px-4 py-2 text-sm font-medium text-[#F3F5F8] transition-colors hover:border-white/30 hover:bg-[#232D42] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] whitespace-nowrap shrink-0"
              >
                +1 Capture adverse
              </button>

              <button
                type="button"
                onClick={handleTriggerUltimate}
                disabled={!canTriggerUltimate}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md bg-[#E5A93C] px-4 py-2 text-sm font-semibold text-[#0B0E14] transition-colors hover:bg-[#EEB952] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-[#9AA5B8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] whitespace-nowrap shrink-0"
              >
                <Zap className="h-4 w-4" aria-hidden="true" />
                Déclencher l’Ultime
              </button>

              <button
                type="button"
                aria-pressed={isBlocked}
                onClick={() => setIsBlocked((blocked) => !blocked)}
                className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F43F5E] whitespace-nowrap shrink-0 ${
                  isBlocked
                    ? 'border-[#F43F5E]/60 bg-[#F43F5E]/15 text-[#F43F5E]'
                    : 'border-white/[0.12] bg-[#0B0E14] text-[#9AA5B8] hover:border-white/25 hover:text-[#F3F5F8]'
                }`}
              >
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                {isBlocked ? 'Lever Stun / Saboteur' : 'Simuler Stun / Saboteur'}
              </button>

              <button
                type="button"
                onClick={handleSimulateCarrierLoss}
                className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-white/[0.1] bg-transparent px-3.5 py-2 text-xs font-medium text-[#9AA5B8] transition-colors hover:border-white/25 hover:text-[#F3F5F8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] whitespace-nowrap shrink-0"
              >
                Tester capture d’un porteur
              </button>
            </div>

            {carrierCapturedNotice && (
              <p className="mt-4 rounded-lg border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-4 py-3 text-xs leading-relaxed text-[#F3F5F8]">
                <strong className="font-semibold text-[#38BDF8]">Jauge préservée :</strong> la
                capture d’un porteur d’Ultime ne retire aucune capture de la jauge collective. Le
                second personnage porteur d’Ultime (max 2 distincts par armée) conserve l’intégralité
                du compteur.
              </p>
            )}
          </div>

          {/* Panneau de synthèse : Horloges & Protocole verbal */}
          <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#121722] p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-[#38BDF8]">
                Deux horloges à ne jamais confondre
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#F3F5F8]">
                Compteurs & Annonce verbale
              </h3>

              <dl className="mt-6 space-y-5">
                <div className="border-b border-white/[0.07] pb-4">
                  <dt className="text-sm font-semibold text-[#F3F5F8]">
                    Délais de récupération (Cooldowns)
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-[#9AA5B8]">
                    Comptés en <span className="font-medium text-[#F3F5F8]">actions totales du joueur</span>.
                    En cas d’action échouée, le tour est consommé et le cooldown se déclenche malgré
                    tout.
                  </dd>
                </div>

                <div className="border-b border-white/[0.07] pb-4">
                  <dt className="text-sm font-semibold text-[#F3F5F8]">
                    Durées d’effets sur une pièce
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-[#9AA5B8]">
                    Comptées en{' '}
                    <span className="font-medium text-[#F3F5F8]">
                      tours du propriétaire affecté
                    </span>{' '}
                    (exemple : les 2 tours de révélation physique infligés par le Révélateur).
                  </dd>
                </div>

                <div>
                  <dt className="text-sm font-semibold text-[#F3F5F8]">
                    Protocole d’annonce obligatoire
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-[#9AA5B8]">
                    Toute capacité activée impose d’annoncer à voix haute :{' '}
                    <span className="font-medium text-[#E5A93C]">
                      Capacité + Personnage + Cible
                    </span>
                    . Le cache physique de la pièce n’est pas retiré, sauf mécanique explicite comme
                    le Provocateur ou la zone du Révélateur.
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 border-t border-white/[0.08] pt-4 text-xs text-[#9AA5B8]">
              Rappel : jusqu’à 2 personnages distincts avec Ultime par armée · aucune mécanique de
              points de vie, de dés ou de cartes aléatoires.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
