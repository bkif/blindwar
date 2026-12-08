import { useMemo, useState } from 'react';
import { RotateCcw, ShieldAlert, Zap } from 'lucide-react';
import {
  ESTABLISHED_INTERACTIONS,
  RULE_PILLARS,
  STATUS_EFFECT_RULES,
  type AccentTone,
  type InteractionRule,
} from '../data/blindWarData';

type InteractionFilter = 'all' | InteractionRule['group'];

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
  const [gaugeNotice, setGaugeNotice] = useState<'carrier' | 'resurrect' | null>(null);
  const [interactionFilter, setInteractionFilter] = useState<InteractionFilter>('all');

  const currentThreshold = 5 + ultimatesUsed;
  const isGaugeReady = currentCaptures >= currentThreshold;
  const canTriggerUltimate = isGaugeReady && !isBlocked;
  const progressPercent = Math.min(100, Math.round((currentCaptures / currentThreshold) * 100));

  const filteredInteractions = useMemo(() => {
    if (interactionFilter === 'all') {
      return ESTABLISHED_INTERACTIONS;
    }
    return ESTABLISHED_INTERACTIONS.filter((item) => item.group === interactionFilter);
  }, [interactionFilter]);

  const handleAddCapture = () => {
    setGaugeNotice(null);
    setCurrentCaptures((prev) => Math.min(currentThreshold, prev + 1));
  };

  const handleTriggerUltimate = () => {
    if (!canTriggerUltimate) {
      return;
    }
    setGaugeNotice(null);
    setUltimatesUsed((prev) => prev + 1);
    setCurrentCaptures(0);
  };

  const handleResetGauge = () => {
    setUltimatesUsed(0);
    setCurrentCaptures(0);
    setIsBlocked(false);
    setGaugeNotice(null);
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
            Règles & Mécaniques établies · v1.0
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F3F5F8] sm:text-4xl">
            Déduction, mémoire et gestion des horloges
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#9AA5B8]">
            Blind War repose sur un socle tactique rigoureux : composition secrète, distinction
            stricte entre annonce verbale et révélation physique, cooldowns en actions confondues
            et jauge d’Ultime collective.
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
                  <span
                    className={`font-mono text-sm font-medium tabular-nums ${accentTextClass(pillar.accent)}`}
                  >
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
                  Progression des seuils d’Ultime (5 → 6 → 7 → 8…)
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
              Les captures sont comptabilisées collectivement pour toute l’équipe. Activer un Ultime
              consomme une action complète, remet le compteur partagé à zéro et augmente le seuil
              suivant de +1 capture. Un Ultime disponible peut être conservé.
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
                    ? 'Statut : Activation bloquée (Étourdissement ou Sabotage)'
                    : isGaugeReady
                      ? 'Statut : Ultime disponible (peut être activé ou conservé)'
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
                {isBlocked ? 'Lever Étourdissement / Sabotage' : 'Simuler Étourdi / Saboté'}
              </button>

              <button
                type="button"
                onClick={() => setGaugeNotice('carrier')}
                className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-white/[0.1] bg-transparent px-3.5 py-2 text-xs font-medium text-[#9AA5B8] transition-colors hover:border-white/25 hover:text-[#F3F5F8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] whitespace-nowrap shrink-0"
              >
                Capture d’un porteur
              </button>

              <button
                type="button"
                onClick={() => setGaugeNotice('resurrect')}
                className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-white/[0.1] bg-transparent px-3.5 py-2 text-xs font-medium text-[#9AA5B8] transition-colors hover:border-white/25 hover:text-[#F3F5F8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] whitespace-nowrap shrink-0"
              >
                Résurrection d’un pion
              </button>
            </div>

            {gaugeNotice === 'carrier' && (
              <p className="mt-4 rounded-lg border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-4 py-3 text-xs leading-relaxed text-[#F3F5F8]">
                <strong className="font-semibold text-[#38BDF8]">Jauge préservée :</strong> si un
                personnage porteur d’Ultime est capturé, le compteur collectif de captures de
                l’équipe reste totalement intact pour le second porteur (max 2 différents par armée).
              </p>
            )}

            {gaugeNotice === 'resurrect' && (
              <p className="mt-4 rounded-lg border border-[#E5A93C]/30 bg-[#E5A93C]/10 px-4 py-3 text-xs leading-relaxed text-[#F3F5F8]">
                <strong className="font-semibold text-[#E5A93C]">Compteur inchangé :</strong> la
                résurrection d’une pièce capturée par le Résurrecteur ne retire aucune capture au
                compteur d’Ultimes de l’adversaire.
              </p>
            )}
          </div>

          {/* Panneau de synthèse : Horloges & Protocole verbal */}
          <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#121722] p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-[#38BDF8]">
                Système de décompte & Information cachée
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#F3F5F8]">
                Horloges & Révélation physique
              </h3>

              <dl className="mt-6 space-y-5">
                <div className="border-b border-white/[0.07] pb-4">
                  <dt className="text-sm font-semibold text-[#F3F5F8]">
                    Cooldowns & durées en actions totales
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-[#9AA5B8]">
                    Un tour = une action d’un seul joueur. Sauf exception, les cooldowns sont comptés
                    en{' '}
                    <span className="font-medium text-[#F3F5F8]">
                      actions de joueurs au total (tous joueurs confondus)
                    </span>
                    . Départ différé pour Révélateur (CD 5 après effet), Gardien (CD 7 après fin) et
                    Illusionniste (après 5 tours).
                  </dd>
                </div>

                <div className="border-b border-white/[0.07] pb-4">
                  <dt className="text-sm font-semibold text-[#F3F5F8]">
                    Durées propres au propriétaire affecté
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-[#9AA5B8]">
                    Certaines durées se comptent en{' '}
                    <span className="font-medium text-[#F3F5F8]">
                      tours du propriétaire de la pièce affectée
                    </span>{' '}
                    : Protection du Gardien (3 tours) et Étourdissement du Phantom (2 tours). Les
                    murs (5 / 7 actions), le Sabotage (3 actions) et la transformation en Dummy (9
                    actions) se comptent en actions totales.
                  </dd>
                </div>

                <div>
                  <dt className="text-sm font-semibold text-[#F3F5F8]">
                    Identité connue vs Cache physiquement retiré
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-[#9AA5B8]">
                    Annoncer{' '}
                    <span className="font-medium text-[#E5A93C]">
                      Capacité + Pion + Cible
                    </span>{' '}
                    ne retire pas le cache physique (exception d’annonce : Illusionniste ; passifs
                    sans annonce). Le{' '}
                    <span className="font-medium text-[#F3F5F8]">Sniper</span> et l’
                    <span className="font-medium text-[#F3F5F8]">
                      Exécution normale de l’Assassin/Ninja
                    </span>{' '}
                    exigent un cache physiquement retiré.
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 border-t border-white/[0.08] pt-4 text-xs text-[#9AA5B8]">
              Rappel : max 2 personnages distincts avec Ultime par armée · une capacité offensive
              lancée sur une case vide échoue mais consomme le tour et déclenche le cooldown.
            </div>
          </div>
        </div>

        {/* Protections & Effets négatifs (Section 8 du rapport) */}
        <div className="mt-12">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#38BDF8]">
              Protections, états & cumul
            </p>
            <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F3F5F8]">
              Protection, Étourdissement et Sabotage
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#9AA5B8]">
              Une même pièce peut être étourdie et sabotée simultanément avec des compteurs
              indépendants. Si une pièce est protégée, la protection absorbe la première attaque ou
              capacité négative puis se brise immédiatement.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {STATUS_EFFECT_RULES.map((status) => (
              <article
                key={status.id}
                className="rounded-xl border border-white/[0.08] bg-[#121722] p-6"
              >
                <div className="border-b border-white/[0.07] pb-3">
                  <h4
                    className={`font-display text-lg font-semibold ${accentTextClass(status.accent)}`}
                  >
                    {status.name}
                  </h4>
                  <p className="mt-1 font-mono text-xs text-[#9AA5B8]">{status.source}</p>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#9AA5B8]">{status.summary}</p>
                <ul className="mt-4 space-y-2 text-xs leading-relaxed text-[#F3F5F8]/90">
                  {status.rules.map((rule) => (
                    <li key={rule} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#9AA5B8]"
                      />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>

        {/* Matrice des interactions déjà établies (Section 12 du rapport) */}
        <div className="mt-12 rounded-xl border border-white/[0.08] bg-[#121722] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-5 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-medium text-[#E5A93C]">
                Interactions validées · Référentiel v1.0
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#F3F5F8]">
                Tableau des interactions déjà établies
              </h3>
              <p className="mt-1.5 text-sm text-[#9AA5B8]">
                Les interactions absentes de cette liste restent volontairement ouvertes jusqu’au
                règlement final.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filtrer les interactions établies"
              className="inline-flex flex-wrap gap-1 rounded-lg border border-white/[0.08] bg-[#0B0E14] p-1"
            >
              {(
                [
                  { id: 'all', label: `Toutes (${ESTABLISHED_INTERACTIONS.length})` },
                  { id: 'protection', label: 'Protection' },
                  { id: 'effects', label: 'États & Effets' },
                  { id: 'combat', label: 'Combat & Révélation' },
                  { id: 'terrain', label: 'Murs & Pièges' },
                ] as const
              ).map((tab) => {
                const active = interactionFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setInteractionFilter(tab.id)}
                    className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] ${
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
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredInteractions.map((item) => (
              <div
                key={item.interaction}
                className="rounded-lg border border-white/[0.06] bg-[#0B0E14]/75 p-4"
              >
                <p className="text-xs font-semibold text-[#F3F5F8]">{item.interaction}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9AA5B8]">{item.result}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
