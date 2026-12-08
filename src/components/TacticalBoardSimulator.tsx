import { useMemo, useState } from 'react';
import { Eye, EyeOff, MessageSquare, RotateCcw, Shield } from 'lucide-react';
import {
  BOARD_COLUMNS,
  BOARD_ROWS,
  BOARD_SCENARIOS,
  BOARD_SIZE,
  type BoardCellHighlight,
  type BoardPiece,
  type BoardScenario,
  type PerspectiveMode,
} from '../data/blindWarData';
import { TacticalEmblem } from './TacticalEmblems';

function getCoordLabel(row: number, col: number): string {
  const colLetter = BOARD_COLUMNS[col] ?? '?';
  const rowNumber = BOARD_ROWS[row] ?? 0;
  return `${colLetter}${rowNumber}`;
}

function isPieceVisibleToViewer(piece: BoardPiece, perspective: PerspectiveMode): boolean {
  if (perspective === 'spectator') {
    return true;
  }
  if (piece.owner === perspective) {
    return true;
  }
  return Boolean(piece.physicallyRevealed);
}

function getHighlightClasses(highlight: BoardCellHighlight | undefined): string {
  if (!highlight) {
    return '';
  }

  switch (highlight.type) {
    case 'deploy-p1':
      return 'bg-[#E5A93C]/[0.07]';
    case 'deploy-p2':
      return 'bg-[#38BDF8]/[0.06]';
    case 'reveal-zone':
      return 'bg-[#38BDF8]/[0.16] ring-1 ring-inset ring-[#38BDF8]/55';
    case 'wall':
      return 'bg-[#E5A93C]/[0.22] ring-1 ring-inset ring-[#E5A93C]/75';
    case 'maison-wall':
      return 'bg-[#E5A93C]/[0.26] ring-2 ring-inset ring-[#E5A93C]/85';
    case 'phantom-path':
      return 'bg-[#38BDF8]/[0.14] ring-1 ring-inset ring-[#38BDF8]/60';
    case 'sniper-blocked':
      return 'bg-[#F43F5E]/[0.12] ring-1 ring-inset ring-[#F43F5E]/45';
    case 'bomb-center':
      return 'bg-[#F43F5E]/[0.32] ring-2 ring-inset ring-[#F43F5E]';
    case 'bomb-diagonal':
      return 'bg-[#F43F5E]/[0.15] ring-1 ring-inset ring-[#F43F5E]/60';
    case 'bomb-safe':
      return 'bg-white/[0.03] ring-1 ring-inset ring-white/[0.14]';
    case 'trap':
      return 'bg-[#E5A93C]/[0.16] ring-1 ring-inset ring-[#E5A93C]/70';
    case 'guard-zone':
      return 'bg-[#38BDF8]/[0.11] ring-1 ring-inset ring-[#38BDF8]/40';
    case 'provoke-source':
      return 'bg-[#F43F5E]/[0.24] ring-2 ring-inset ring-[#F43F5E]/90';
    case 'provoke-redirect':
      return 'bg-[#F43F5E]/[0.1] ring-1 ring-inset ring-[#F43F5E]/40';
  }
}

function describeHighlight(highlight: BoardCellHighlight | undefined): string | null {
  if (!highlight) {
    return null;
  }

  switch (highlight.type) {
    case 'deploy-p1':
      return 'Zone de déploiement initial — Camp Joueur 1 (2 premières rangées).';
    case 'deploy-p2':
      return 'Zone de déploiement initial — Camp Joueur 2 (2 premières rangées).';
    case 'reveal-zone':
      return 'Zone 3 × 3 autour du Révélateur : permet de retirer physiquement le cache d’une seule pièce ennemie choisie pendant 2 tours (CD de 5 actions après la fin).';
    case 'wall':
      return 'Mur normal du Builder (1 seul actif à la fois, dure 5 actions de joueurs) : bloque déplacements, attaques et tirs du Sniper ; traversable passivement par le Phantom ; destructible si visé directement par le Bombardier.';
    case 'maison-wall':
      return 'Mur de l’Ultime Maison du Builder (4 murs autour d’un allié, dure 7 actions de joueurs) : le Bombardier doit viser et détruire chaque mur individuellement.';
    case 'phantom-path':
      return 'Traversée spectrale passive du Phantom : franchit le mur sans annonce verbale en consommant son action de déplacement.';
    case 'sniper-blocked':
      return 'Ligne de tir du Sniper totalement bloquée par le mur du Builder.';
    case 'bomb-center':
      return 'Case centrale de la Bombe : élimine la pièce si non protégée ; brise la protection sinon (la cible survit).';
    case 'bomb-diagonal':
      return 'Case diagonale de la Bombe en X : élimine un Dummy, étourdit un personnage non protégé, brise une protection sans étourdir, et affecte aussi les alliés (tir ami).';
    case 'bomb-safe':
      return 'Case orthogonale adjacente au centre : totalement épargnée par l’explosion en X du Bombardier.';
    case 'trap':
      return 'Piège du Piégeur (1 actif max, petit rond illustré visible des deux joueurs) : déclenché par alliés comme ennemis, annulé et consommé par une Protection, destructible par le Bombardier (même en diagonale) ou Escanor.';
    case 'guard-zone':
      return 'Zone 3 × 3 autour du Gardien : peut protéger une pièce alliée (y compris lui-même) pendant 3 tours du protégé (CD 7 actions après disparition).';
    case 'provoke-source':
      return 'Position du Provocateur (usage unique) : démasqué lors de l’activation, redirige vers lui les capacités offensives activables adverses durant le prochain tour ennemi.';
    case 'provoke-redirect':
      return 'Capacité offensive activable détournée vers le Provocateur (annulée s’il est hors portée normale).';
  }
}

export function TacticalBoardSimulator() {
  const [activeScenarioId, setActiveScenarioId] = useState<BoardScenario['id']>('deployment');
  const [perspective, setPerspective] = useState<PerspectiveMode>('player1');
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);

  const activeScenario = useMemo(
    () => BOARD_SCENARIOS.find((scenario) => scenario.id === activeScenarioId) ?? BOARD_SCENARIOS[0]!,
    [activeScenarioId],
  );

  const piecesByCoord = useMemo(() => {
    const map = new Map<string, BoardPiece>();
    for (const piece of activeScenario.pieces) {
      map.set(`${piece.row}-${piece.col}`, piece);
    }
    return map;
  }, [activeScenario]);

  const highlightsByCoord = useMemo(() => {
    const map = new Map<string, BoardCellHighlight>();
    for (const highlight of activeScenario.highlights) {
      map.set(`${highlight.row}-${highlight.col}`, highlight);
    }
    return map;
  }, [activeScenario]);

  const handleSelectScenario = (scenario: BoardScenario) => {
    setActiveScenarioId(scenario.id);
    setPerspective(scenario.defaultPerspective);
    setSelectedCell(null);
  };

  const selectedCoordKey = selectedCell ? `${selectedCell.row}-${selectedCell.col}` : null;
  const inspectedPiece = selectedCoordKey ? piecesByCoord.get(selectedCoordKey) : undefined;
  const inspectedHighlight = selectedCoordKey ? highlightsByCoord.get(selectedCoordKey) : undefined;
  const inspectedPieceVisible = inspectedPiece
    ? isPieceVisibleToViewer(inspectedPiece, perspective)
    : false;

  const visibleCount = activeScenario.pieces.filter((piece) =>
    isPieceVisibleToViewer(piece, perspective),
  ).length;
  const maskedCount = activeScenario.pieces.length - visibleCount;

  return (
    <section
      id="simulateur"
      className="border-b border-white/[0.08] bg-[#0B0E14] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* En-tête de section */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#38BDF8]">
              Simulateur interactif · Plateau 9 × 9
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F3F5F8] sm:text-4xl">
              Ressentez l’asymétrie de l’information
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#9AA5B8]">
              Changez de perspective entre Joueur 1, Joueur 2 et Arbitre, puis parcourez six
              situations tactiques conformes au document de référence v1.0. Cliquez sur n’importe
              quelle case pour inspecter son statut.
            </p>
          </div>

          {/* Sélecteur de perspective */}
          <div
            role="group"
            aria-label="Choisir la perspective sur le plateau"
            className="inline-flex w-full rounded-lg border border-white/[0.09] bg-[#121722] p-1 sm:w-auto"
          >
            {(
              [
                { id: 'player1', label: 'Vue Joueur 1' },
                { id: 'player2', label: 'Vue Joueur 2' },
                { id: 'spectator', label: 'Vue Arbitre' },
              ] as const
            ).map((mode) => {
              const active = perspective === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPerspective(mode.id)}
                  className={`flex-1 min-h-[40px] rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] sm:flex-none ${
                    active
                      ? 'bg-[#E5A93C] text-[#0B0E14]'
                      : 'text-[#9AA5B8] hover:text-[#F3F5F8]'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sélecteur de scénarios tactiques */}
        <div
          role="tablist"
          aria-label="Scénarios tactiques Blind War"
          className="mt-8 flex flex-wrap gap-2"
        >
          {BOARD_SCENARIOS.map((scenario, idx) => {
            const isActive = scenario.id === activeScenario.id;
            return (
              <button
                key={scenario.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectScenario(scenario)}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] sm:text-sm ${
                  isActive
                    ? 'border-[#38BDF8]/60 bg-[#1A2232] text-[#F3F5F8]'
                    : 'border-white/[0.08] bg-[#121722] text-[#9AA5B8] hover:border-white/20 hover:text-[#F3F5F8]'
                }`}
              >
                <span className="font-mono text-xs tabular-nums text-[#E5A93C]">
                  0{idx + 1}
                </span>
                <span>{scenario.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Zone principale : Plateau 9x9 + Panneau d'analyse */}
        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Colonne plateau 9 × 9 */}
          <div className="rounded-xl border border-white/[0.09] bg-[#121722] p-3 sm:p-6 lg:col-span-7">
            {/* Barre d'état du plateau */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3 text-xs text-[#9AA5B8]">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-mono tabular-nums text-[#F3F5F8]">Grille 9 × 9</span>
                <span aria-hidden="true" className="text-white/20">
                  ·
                </span>
                <span className="font-mono tabular-nums">
                  Visibles : <strong className="text-[#E5A93C]">{visibleCount}</strong>
                </span>
                <span aria-hidden="true" className="text-white/20">
                  ·
                </span>
                <span className="font-mono tabular-nums">
                  Masquées : <strong className="text-[#F3F5F8]">{maskedCount}</strong>
                </span>
              </div>

              {selectedCell && (
                <button
                  type="button"
                  onClick={() => setSelectedCell(null)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#38BDF8] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Effacer la sélection
                </button>
              )}
            </div>

            {/* Coordonnées colonnes en haut */}
            <div className="mb-1.5 grid grid-cols-[20px_1fr] items-center gap-1.5 sm:grid-cols-[24px_1fr]">
              <div aria-hidden="true" />
              <div className="grid grid-cols-9 text-center font-mono text-[10px] text-[#9AA5B8]/80 sm:text-xs">
                {BOARD_COLUMNS.map((col) => (
                  <span key={col}>{col}</span>
                ))}
              </div>
            </div>

            {/* Grille 9 × 9 avec numéros de lignes */}
            <div className="grid grid-cols-[20px_1fr] items-stretch gap-1.5 sm:grid-cols-[24px_1fr]">
              <div className="grid grid-rows-9 items-center text-right font-mono text-[10px] tabular-nums text-[#9AA5B8]/80 sm:text-xs">
                {BOARD_ROWS.map((rowNum) => (
                  <span key={rowNum} className="pr-1">
                    {rowNum}
                  </span>
                ))}
              </div>

              <div
                role="grid"
                aria-label={`Plateau tactique 9 par 9 — ${activeScenario.title}`}
                className="grid aspect-square w-full grid-cols-9 grid-rows-9 overflow-hidden rounded-lg border border-white/[0.12] bg-[#0B0E14]"
              >
                {Array.from({ length: BOARD_SIZE * BOARD_SIZE }, (_, index) => {
                  const row = Math.floor(index / BOARD_SIZE);
                  const col = index % BOARD_SIZE;
                  const coordKey = `${row}-${col}`;
                  const coordLabel = getCoordLabel(row, col);
                  const piece = piecesByCoord.get(coordKey);
                  const highlight = highlightsByCoord.get(coordKey);
                  const isDarkTile = (row + col) % 2 === 1;
                  const isSelected =
                    selectedCell !== null &&
                    selectedCell.row === row &&
                    selectedCell.col === col;
                  const pieceVisible = piece
                    ? isPieceVisibleToViewer(piece, perspective)
                    : false;

                  const cellAriaLabel = piece
                    ? `Case ${coordLabel} : ${
                        pieceVisible
                          ? `${piece.characterName} (${piece.owner === 'player1' ? 'Joueur 1' : 'Joueur 2'})`
                          : `Pièce masquée (${piece.owner === 'player1' ? 'Joueur 1' : 'Joueur 2'})`
                      }${piece.isProtected ? ' — Protégée' : ''}`
                    : `Case ${coordLabel}${highlight?.label ? ` — ${highlight.label}` : ''}`;

                  return (
                    <button
                      key={coordKey}
                      type="button"
                      onClick={() => setSelectedCell({ row, col })}
                      aria-label={cellAriaLabel}
                      aria-pressed={isSelected}
                      className={`relative flex flex-col items-center justify-center border border-white/[0.045] p-0.5 transition-colors duration-150 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#E5A93C] ${
                        isDarkTile ? 'bg-[#0F141F]' : 'bg-[#141B29]'
                      } ${getHighlightClasses(highlight)} ${
                        isSelected ? 'z-10 ring-2 ring-inset ring-[#F3F5F8]' : 'hover:bg-white/[0.06]'
                      }`}
                    >
                      {/* Étiquette de zone ou marqueur rond de piège si la case est vide */}
                      {!piece && highlight?.type === 'trap' && (
                        <span className="pointer-events-none flex flex-col items-center justify-center">
                          <span className="h-3.5 w-3.5 rounded-full border-2 border-[#E5A93C] bg-[#0B0E14]/90 sm:h-4 sm:w-4" />
                          {highlight.label && (
                            <span className="mt-0.5 font-mono text-[7px] font-medium leading-none text-[#E5A93C] sm:text-[9px]">
                              {highlight.label}
                            </span>
                          )}
                        </span>
                      )}

                      {!piece && highlight && highlight.type !== 'trap' && highlight.label && (
                        <span className="pointer-events-none font-mono text-[8px] font-medium text-[#F3F5F8]/85 sm:text-[10px]">
                          {highlight.label}
                        </span>
                      )}

                      {/* Rendu d'une pièce */}
                      {piece && (
                        <div
                          className={`relative flex h-[84%] w-[84%] flex-col items-center justify-center rounded-md border transition-transform duration-150 ${
                            piece.owner === 'player1'
                              ? pieceVisible
                                ? 'border-[#E5A93C]/70 bg-[#1A2232] text-[#E5A93C]'
                                : 'border-[#E5A93C]/40 bg-[#0B0E14] text-[#9AA5B8]'
                              : pieceVisible
                                ? 'border-[#38BDF8]/70 bg-[#162336] text-[#38BDF8]'
                                : 'border-[#38BDF8]/35 bg-[#0B0E14] text-[#9AA5B8]'
                          } ${piece.isProtected ? 'ring-2 ring-[#38BDF8]/90 ring-offset-1 ring-offset-[#0B0E14]' : ''}`}
                        >
                          <TacticalEmblem
                            characterId={pieceVisible ? piece.characterId : 'masked'}
                            className="h-3.5 w-3.5 sm:h-5 sm:w-5"
                          />
                          <span className="mt-0.5 hidden max-w-full truncate px-0.5 text-[8px] font-medium leading-none text-[#F3F5F8]/90 sm:block">
                            {pieceVisible ? piece.characterName.slice(0, 6) : 'Masqué'}
                          </span>

                          {/* Repère visuel : révélé physiquement / annonce verbale / protection */}
                          {piece.physicallyRevealed && (
                            <span
                              title="Cache physique retiré"
                              className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#F43F5E]"
                            />
                          )}
                          {!piece.physicallyRevealed && piece.verballyAnnounced && (
                            <span
                              title="Annonce verbale (cache conservé)"
                              className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#E5A93C]"
                            />
                          )}
                          {piece.isProtected && (
                            <span
                              title="Pièce protégée (emplacement connu, identité masquée)"
                              className="absolute -bottom-0.5 -left-0.5 h-2.5 w-2.5 rounded-full border border-[#0B0E14] bg-[#38BDF8]"
                            />
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Légende sobre sous le plateau */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-white/[0.07] pt-3 text-xs text-[#9AA5B8]">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm border border-[#E5A93C]/80 bg-[#1A2232]" />
                  Camp Joueur 1 (bas)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm border border-[#38BDF8]/80 bg-[#162336]" />
                  Camp Joueur 2 (haut)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#F43F5E]" />
                  Cache retiré
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#E5A93C]" />
                  Annonce verbale
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#38BDF8]" />
                  Protection visible
                </span>
              </div>
            </div>
          </div>

          {/* Colonne droite : Briefing tactique & Inspecteur de case */}
          <div className="space-y-5 lg:col-span-5">
            {/* Carte scénario actif */}
            <div className="rounded-xl border border-white/[0.08] bg-[#121722] p-6">
              <p className="text-xs font-medium text-[#E5A93C]">
                Scénario actif ·{' '}
                {perspective === 'player1'
                  ? 'Vue Joueur 1'
                  : perspective === 'player2'
                    ? 'Vue Joueur 2'
                    : 'Vue Arbitre (tout visible)'}
              </p>
              <h3 className="mt-2 font-display text-xl font-semibold text-[#F3F5F8]">
                {activeScenario.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9AA5B8]">
                {activeScenario.subtitle}
              </p>

              {/* Encart d'annonce verbale si présent */}
              {activeScenario.verbalAnnouncement && (
                <div className="mt-5 rounded-lg border border-white/[0.09] bg-[#0B0E14] p-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#F3F5F8]">
                      <MessageSquare className="h-3.5 w-3.5 text-[#E5A93C]" aria-hidden="true" />
                      Annonce verbale (
                      {activeScenario.verbalAnnouncement.speaker === 'player1'
                        ? 'Joueur 1'
                        : 'Joueur 2'}
                      )
                    </span>
                    <span
                      className={
                        activeScenario.verbalAnnouncement.maskRemainsOn
                          ? 'font-medium text-[#E5A93C]'
                          : 'font-medium text-[#F43F5E]'
                      }
                    >
                      {activeScenario.verbalAnnouncement.maskStatusLabel ??
                        (activeScenario.verbalAnnouncement.maskRemainsOn
                          ? 'Cache physique conservé'
                          : 'Pion démasqué (cache retiré)')}
                    </span>
                  </div>
                  <p className="mt-2 text-sm italic text-[#F3F5F8]/95">
                    {activeScenario.verbalAnnouncement.text}
                  </p>
                </div>
              )}

              {/* Commentaire tactique en 3 temps */}
              <dl className="mt-6 space-y-4 border-t border-white/[0.07] pt-5 text-sm">
                <div>
                  <dt className="font-semibold text-[#F3F5F8]">Ce qui se passe</dt>
                  <dd className="mt-1 leading-relaxed text-[#9AA5B8]">
                    {activeScenario.commentary.whatHappened}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#38BDF8]">Ce qui reste caché</dt>
                  <dd className="mt-1 leading-relaxed text-[#9AA5B8]">
                    {activeScenario.commentary.whatIsHidden}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#E5A93C]">Ce qu’il faut mémoriser</dt>
                  <dd className="mt-1 leading-relaxed text-[#9AA5B8]">
                    {activeScenario.commentary.whatToMemorize}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Inspecteur de case sélectionnée */}
            <div className="rounded-xl border border-white/[0.08] bg-[#121722] p-5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-base font-semibold text-[#F3F5F8]">
                  Inspecteur de case
                </h4>
                <span className="font-mono text-xs tabular-nums text-[#9AA5B8]">
                  {selectedCell
                    ? `Case ${getCoordLabel(selectedCell.row, selectedCell.col)}`
                    : 'Aucune case sélectionnée'}
                </span>
              </div>

              {!selectedCell ? (
                <p className="mt-2.5 text-sm text-[#9AA5B8]">
                  Sélectionnez une case ou une pièce sur le plateau 9 × 9 pour vérifier ce que le
                  point de vue actif est autorisé à connaître.
                </p>
              ) : (
                <div className="mt-3 space-y-3 text-sm">
                  {inspectedPiece ? (
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/[0.12] bg-[#0B0E14] text-[#E5A93C]">
                        <TacticalEmblem
                          characterId={inspectedPieceVisible ? inspectedPiece.characterId : 'masked'}
                          className="h-6 w-6"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#F3F5F8]">
                          {inspectedPieceVisible
                            ? inspectedPiece.characterName
                            : 'Identité masquée'}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#9AA5B8]">
                          {inspectedPieceVisible ? (
                            <Eye className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5 text-[#9AA5B8]" aria-hidden="true" />
                          )}
                          <span>
                            {inspectedPiece.owner === 'player1' ? 'Camp Joueur 1' : 'Camp Joueur 2'}{' '}
                            ·{' '}
                            {inspectedPieceVisible
                              ? inspectedPiece.physicallyRevealed
                                ? 'Cache physique retiré'
                                : 'Visible pour cette vue'
                              : 'Cache physique fermé'}
                          </span>
                        </p>

                        {inspectedPiece.isProtected && (
                          <p className="mt-2 text-xs leading-relaxed text-[#38BDF8]">
                            {inspectedPieceVisible && inspectedPiece.protectionNote
                              ? inspectedPiece.protectionNote
                              : 'Pièce protégée par le Gardien (3 tours du protégé) : l’emplacement protégé est connu, mais l’identité reste masquée.'}
                          </p>
                        )}
                        {inspectedPiece.revealReason && inspectedPieceVisible && (
                          <p className="mt-2 text-xs leading-relaxed text-[#38BDF8]">
                            {inspectedPiece.revealReason}
                          </p>
                        )}
                        {inspectedPiece.announcementNote && (
                          <p className="mt-2 text-xs leading-relaxed text-[#E5A93C]">
                            {inspectedPieceVisible
                              ? inspectedPiece.announcementNote
                              : 'Cette pièce a récemment agi : seule votre mémoire permet de relier son annonce verbale à sa position actuelle.'}
                          </p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="flex items-center gap-2 text-sm text-[#9AA5B8]">
                      <Shield className="h-4 w-4 shrink-0 text-[#9AA5B8]" aria-hidden="true" />
                      <span>Case libre sur le plateau 9 × 9.</span>
                    </p>
                  )}

                  {inspectedHighlight && (
                    <p className="border-t border-white/[0.07] pt-3 text-xs leading-relaxed text-[#9AA5B8]">
                      <strong className="font-medium text-[#F3F5F8]">Effet de zone :</strong>{' '}
                      {describeHighlight(inspectedHighlight)}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
