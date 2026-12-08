import { useEffect, useMemo, useState } from 'react';
import {
  Ban,
  Bot,
  Box,
  Crosshair,
  Eye,
  EyeOff,
  Footprints,
  Grid2X2,
  HelpCircle,
  MessageSquare,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { TacticalBoard3D } from './TacticalBoard3D';
import {
  BOARD_COLUMNS,
  BOARD_ROWS,
  BOARD_SIZE,
  type CharacterId,
  type PlayerSide,
} from '../data/blindWarData';
import {
  canUseAbility,
  canUseUltimate,
  CHARACTER_DISPLAY_NAMES,
  coordToLabel,
  createInitialDemoState,
  DEMO_ABILITY_META,
  executeAbility,
  executeMove,
  executeUltimate,
  getAbilityTargets,
  getBombAreaCoords,
  getLegalMoves,
  getMaisonWallCoords,
  getUltimateTargets,
  getUltimateThreshold,
  hasAnyLegalAction,
  runAiTurn,
  skipStunnedTurn,
  type Coord,
  type DemoGameState,
  type DemoPiece,
  type DemoPlayMode,
  type DemoPreset,
} from '../game/blindWarEngine';
import { TacticalEmblem } from './TacticalEmblems';

type ActionIntent = 'move' | 'ability' | 'ultimate';

const DEDUCTION_OPTIONS: CharacterId[] = [
  'revelateur',
  'builder',
  'bombardier',
  'assassin',
  'sniper',
  'phantom',
  'gardien',
  'saboteur',
  'resurrecteur',
  'piegeur',
  'flash',
  'dummy',
];

function coordKey(row: number, col: number): string {
  return `${row}-${col}`;
}

export function PlayableDemoSection() {
  const [boardView, setBoardView] = useState<'3d' | '2d'>('3d');
  const [playMode, setPlayMode] = useState<DemoPlayMode>('ai');
  const [preset, setPreset] = useState<DemoPreset>('skirmish8');
  const [gameState, setGameState] = useState<DemoGameState>(() =>
    createInitialDemoState('skirmish8'),
  );
  const [refereePeek, setRefereePeek] = useState(false);
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [intent, setIntent] = useState<ActionIntent>('move');
  const [bodybuilderAllyId, setBodybuilderAllyId] = useState<string | null>(null);
  const [selectedCapturedId, setSelectedCapturedId] = useState<string | null>(null);
  const [hoveredCoord, setHoveredCoord] = useState<Coord | null>(null);
  const [privacyCurtainFor, setPrivacyCurtainFor] = useState<PlayerSide | null>(null);
  const [deductionNotes, setDeductionNotes] = useState<Record<string, CharacterId>>({});

  const activeViewer: PlayerSide = playMode === 'ai' ? 'player1' : gameState.turn;
  const isAiThinking = playMode === 'ai' && gameState.turn === 'player2' && !gameState.winner;

  // Tour automatique de l'IA (Joueur 2) avec délai lisible
  useEffect(() => {
    if (!isAiThinking) return;
    const timer = window.setTimeout(() => {
      setGameState((prev) => runAiTurn(prev));
    }, 650);
    return () => window.clearTimeout(timer);
  }, [isAiThinking, gameState.totalActions]);

  const startNewGame = (nextPreset: DemoPreset, nextMode: DemoPlayMode) => {
    setPreset(nextPreset);
    setPlayMode(nextMode);
    setGameState(createInitialDemoState(nextPreset));
    setSelectedPieceId(null);
    setIntent('move');
    setBodybuilderAllyId(null);
    setSelectedCapturedId(null);
    setHoveredCoord(null);
    setPrivacyCurtainFor(null);
    setDeductionNotes({});
  };

  const selectedPiece = useMemo(
    () => gameState.pieces.find((p) => p.id === selectedPieceId) ?? null,
    [gameState.pieces, selectedPieceId],
  );

  const isOwnSelectedPiece =
    selectedPiece !== null &&
    selectedPiece.owner === gameState.turn &&
    !isAiThinking &&
    privacyCurtainFor === null;

  const effectiveCharId: CharacterId | null = selectedPiece
    ? selectedPiece.imitation
      ? selectedPiece.imitation.copiedCharacterId
      : selectedPiece.characterId
    : null;

  const abilityCheck = useMemo(
    () => (selectedPiece ? canUseAbility(gameState, selectedPiece) : { allowed: false }),
    [gameState, selectedPiece],
  );

  const ultimateCheck = useMemo(
    () => (selectedPiece ? canUseUltimate(gameState, selectedPiece) : { allowed: false }),
    [gameState, selectedPiece],
  );

  const legalMoveSet = useMemo(() => {
    if (!isOwnSelectedPiece || !selectedPiece || intent !== 'move') return new Set<string>();
    return new Set(getLegalMoves(gameState, selectedPiece).map((c) => coordKey(c.row, c.col)));
  }, [gameState, isOwnSelectedPiece, selectedPiece, intent]);

  const abilityTargetSet = useMemo(() => {
    if (!isOwnSelectedPiece || !selectedPiece || intent !== 'ability') return new Set<string>();
    return new Set(
      getAbilityTargets(gameState, selectedPiece, bodybuilderAllyId ?? undefined).map((c) =>
        coordKey(c.row, c.col),
      ),
    );
  }, [gameState, isOwnSelectedPiece, selectedPiece, intent, bodybuilderAllyId]);

  const ultimateTargetSet = useMemo(() => {
    if (!isOwnSelectedPiece || !selectedPiece || intent !== 'ultimate') return new Set<string>();
    return new Set(getUltimateTargets(gameState, selectedPiece).map((c) => coordKey(c.row, c.col)));
  }, [gameState, isOwnSelectedPiece, selectedPiece, intent]);

  // Aperçu de zone au survol (Bombe en X du Bombardier ou Ultime Maison du Builder)
  const previewArea = useMemo(() => {
    const centerSet = new Set<string>();
    const secondarySet = new Set<string>();
    if (!hoveredCoord || !selectedPiece || !isOwnSelectedPiece) {
      return { centerSet, secondarySet };
    }
    const hoverKey = coordKey(hoveredCoord.row, hoveredCoord.col);

    if (intent === 'ability' && effectiveCharId === 'bombardier' && abilityTargetSet.has(hoverKey)) {
      const { center, diagonals } = getBombAreaCoords(hoveredCoord);
      centerSet.add(coordKey(center.row, center.col));
      for (const d of diagonals) secondarySet.add(coordKey(d.row, d.col));
    } else if (
      intent === 'ultimate' &&
      selectedPiece.characterId === 'builder' &&
      ultimateTargetSet.has(hoverKey)
    ) {
      centerSet.add(hoverKey);
      for (const wc of getMaisonWallCoords(hoveredCoord, gameState)) {
        secondarySet.add(coordKey(wc.row, wc.col));
      }
    }
    return { centerSet, secondarySet };
  }, [
    hoveredCoord,
    selectedPiece,
    isOwnSelectedPiece,
    intent,
    effectiveCharId,
    abilityTargetSet,
    ultimateTargetSet,
    gameState,
  ]);

  const lastEffectSet = useMemo(
    () => new Set(gameState.lastEffectCoords.map((c) => coordKey(c.row, c.col))),
    [gameState.lastEffectCoords],
  );

  const piecesByCoord = useMemo(() => {
    const map = new Map<string, DemoPiece>();
    for (const p of gameState.pieces) map.set(coordKey(p.row, p.col), p);
    return map;
  }, [gameState.pieces]);

  const wallsByCoord = useMemo(() => {
    const map = new Map<string, DemoGameState['walls'][number]>();
    for (const w of gameState.walls) map.set(coordKey(w.row, w.col), w);
    return map;
  }, [gameState.walls]);

  const trapsByCoord = useMemo(() => {
    const map = new Map<string, DemoGameState['traps'][number]>();
    for (const t of gameState.traps) map.set(coordKey(t.row, t.col), t);
    return map;
  }, [gameState.traps]);

  const capturedAllies = useMemo(
    () => gameState.captured.filter((c) => c.owner === gameState.turn),
    [gameState.captured, gameState.turn],
  );

  const playerCanAct = useMemo(
    () => !isAiThinking && !gameState.winner && hasAnyLegalAction(gameState, gameState.turn),
    [gameState, isAiThinking],
  );

  const isPieceIdentityVisible = (piece: DemoPiece): boolean => {
    if (refereePeek || gameState.winner) return true;
    if (privacyCurtainFor !== null) return false;
    if (piece.owner === activeViewer) return true;
    return piece.revealOwnerTurns > 0;
  };

  const commitStateUpdate = (nextState: DemoGameState) => {
    const turnChanged = nextState.turn !== gameState.turn;
    setGameState(nextState);
    if (nextState.flashBonusPieceId) {
      setSelectedPieceId(nextState.flashBonusPieceId);
      setIntent('move');
    } else {
      setSelectedPieceId(null);
      setIntent('move');
    }
    setBodybuilderAllyId(null);
    setSelectedCapturedId(null);
    setHoveredCoord(null);

    if (playMode === 'local' && turnChanged && !nextState.winner && !refereePeek) {
      setPrivacyCurtainFor(nextState.turn);
    }
  };

  const handleCellClick = (row: number, col: number) => {
    if (isAiThinking || gameState.winner || privacyCurtainFor !== null) return;

    const key = coordKey(row, col);
    const clickedPiece = piecesByCoord.get(key);

    // 1. Si une pièce alliée est sélectionnée et la case cliquée est une cible active de l'intention en cours
    if (isOwnSelectedPiece && selectedPiece) {
      if (intent === 'move' && legalMoveSet.has(key)) {
        commitStateUpdate(executeMove(gameState, selectedPiece.id, { row, col }));
        return;
      }

      if (intent === 'ability' && abilityTargetSet.has(key)) {
        if (effectiveCharId === 'bodybuilder' && !bodybuilderAllyId && clickedPiece) {
          setBodybuilderAllyId(clickedPiece.id);
          return;
        }
        const capId =
          effectiveCharId === 'resurrecteur'
            ? (selectedCapturedId ?? capturedAllies[0]?.id)
            : undefined;
        commitStateUpdate(
          executeAbility(
            gameState,
            selectedPiece.id,
            { row, col },
            { allyPieceId: bodybuilderAllyId ?? undefined, capturedId: capId },
          ),
        );
        return;
      }

      if (intent === 'ultimate' && ultimateTargetSet.has(key)) {
        commitStateUpdate(executeUltimate(gameState, selectedPiece.id, { row, col }));
        return;
      }
    }

    // 2. Sinon, sélectionner une pièce (alliée pour jouer, ou ennemie pour inspecter/noter une déduction)
    if (clickedPiece) {
      // Si Flash est en action bonus, on ne peut jouer qu'avec Flash ce demi-tour
      if (
        gameState.flashBonusPieceId &&
        clickedPiece.owner === gameState.turn &&
        clickedPiece.id !== gameState.flashBonusPieceId
      ) {
        return;
      }
      setSelectedPieceId(clickedPiece.id);
      setIntent('move');
      setBodybuilderAllyId(null);
      return;
    }

    // 3. Case vide non ciblable : désélectionner
    setSelectedPieceId(null);
    setIntent('move');
    setBodybuilderAllyId(null);
  };

  const p1Count = gameState.pieces.filter((p) => p.owner === 'player1').length;
  const p2Count = gameState.pieces.filter((p) => p.owner === 'player2').length;
  const p1Threshold = getUltimateThreshold(gameState.gauges.player1);
  const p2Threshold = getUltimateThreshold(gameState.gauges.player2);

  return (
    <section
      id="demo"
      className="border-b border-white/[0.08] bg-[#0B0E14] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* En-tête + Sélecteurs de mode */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#E5A93C]">
              Démo interactive 3D & 2D · Prototype v1.0
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F3F5F8] sm:text-4xl">
              Jouez à Blind War sur plateau 3D en direct
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#9AA5B8]">
              Faites pivoter le plateau 9 × 9 en 3D et observez les caches physiques des pions
              adverses : utilisez le Révélateur pour démasquer une cible, bâtissez des murs 3D,
              posez des pièges visibles et déduisez l’armée ennemie.
            </p>
          </div>

          {/* Contrôles de partie */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Sélecteur 3D / 2D */}
            <div
              role="group"
              aria-label="Choisir l'affichage 3D ou 2D du plateau"
              className="inline-flex rounded-lg border border-white/[0.09] bg-[#121722] p-1"
            >
              <button
                type="button"
                aria-pressed={boardView === '3d'}
                onClick={() => setBoardView('3d')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                  boardView === '3d'
                    ? 'bg-[#38BDF8] text-[#0B0E14]'
                    : 'text-[#9AA5B8] hover:text-[#F3F5F8]'
                }`}
              >
                <Box className="h-3.5 w-3.5" aria-hidden="true" />
                3D
              </button>
              <button
                type="button"
                aria-pressed={boardView === '2d'}
                onClick={() => setBoardView('2d')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                  boardView === '2d'
                    ? 'bg-[#38BDF8] text-[#0B0E14]'
                    : 'text-[#9AA5B8] hover:text-[#F3F5F8]'
                }`}
              >
                <Grid2X2 className="h-3.5 w-3.5" aria-hidden="true" />
                2D
              </button>
            </div>

            {/* Mode Solo / Local */}
            <div
              role="group"
              aria-label="Mode de jeu de la démo"
              className="inline-flex rounded-lg border border-white/[0.09] bg-[#121722] p-1"
            >
              <button
                type="button"
                aria-pressed={playMode === 'ai'}
                onClick={() => startNewGame(preset, 'ai')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E5A93C] ${
                  playMode === 'ai'
                    ? 'bg-[#E5A93C] text-[#0B0E14]'
                    : 'text-[#9AA5B8] hover:text-[#F3F5F8]'
                }`}
              >
                <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                Solo vs IA
              </button>
              <button
                type="button"
                aria-pressed={playMode === 'local'}
                onClick={() => startNewGame(preset, 'local')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E5A93C] ${
                  playMode === 'local'
                    ? 'bg-[#E5A93C] text-[#0B0E14]'
                    : 'text-[#9AA5B8] hover:text-[#F3F5F8]'
                }`}
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                2 Joueurs
              </button>
            </div>

            {/* Format 8v8 / 12v12 */}
            <div
              role="group"
              aria-label="Format d'armée"
              className="inline-flex rounded-lg border border-white/[0.09] bg-[#121722] p-1"
            >
              <button
                type="button"
                aria-pressed={preset === 'skirmish8'}
                onClick={() => startNewGame('skirmish8', playMode)}
                className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                  preset === 'skirmish8'
                    ? 'bg-[#1A2232] text-[#F3F5F8]'
                    : 'text-[#9AA5B8] hover:text-[#F3F5F8]'
                }`}
              >
                8 vs 8
              </button>
              <button
                type="button"
                aria-pressed={preset === 'battle12'}
                onClick={() => startNewGame('battle12', playMode)}
                className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                  preset === 'battle12'
                    ? 'bg-[#1A2232] text-[#F3F5F8]'
                    : 'text-[#9AA5B8] hover:text-[#F3F5F8]'
                }`}
              >
                12 vs 12
              </button>
            </div>

            {/* Mode Arbitre */}
            <button
              type="button"
              aria-pressed={refereePeek}
              onClick={() => {
                setRefereePeek((v) => !v);
                setPrivacyCurtainFor(null);
              }}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                refereePeek
                  ? 'border-[#38BDF8]/60 bg-[#38BDF8]/15 text-[#38BDF8]'
                  : 'border-white/[0.1] bg-[#121722] text-[#9AA5B8] hover:border-white/25 hover:text-[#F3F5F8]'
              }`}
            >
              {refereePeek ? (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Arbitre
            </button>

            {/* Recommencer */}
            <button
              type="button"
              onClick={() => startNewGame(preset, playMode)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#121722] px-3 py-2 text-xs font-medium text-[#F3F5F8] transition-colors hover:border-white/25 hover:bg-[#1A2232] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E5A93C]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Rejouer
            </button>
          </div>
        </div>

        {/* Bandeau de statut de partie (Tour + Jauges d'Ultime collectives) */}
        <div className="mt-8 grid grid-cols-1 gap-3 rounded-xl border border-white/[0.08] bg-[#121722] p-4 sm:grid-cols-3 sm:items-center">
          {/* J1 */}
          <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E5A93C]/25 bg-[#0B0E14]/70 px-3.5 py-2.5">
            <div>
              <p className="text-xs font-semibold text-[#E5A93C]">Joueur 1 (Vous)</p>
              <p className="mt-0.5 font-mono text-xs tabular-nums text-[#9AA5B8]">
                {p1Count} pion{p1Count > 1 ? 's' : ''} restant{p1Count > 1 ? 's' : ''}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-[#9AA5B8]">Ultime</p>
              <p
                className={`font-mono text-sm font-semibold tabular-nums ${
                  gameState.gauges.player1.captures >= p1Threshold
                    ? 'text-[#E5A93C]'
                    : 'text-[#F3F5F8]'
                }`}
              >
                {gameState.gauges.player1.captures}/{p1Threshold}
              </p>
            </div>
          </div>

          {/* Statut central du tour */}
          <div className="text-center">
            {gameState.winner ? (
              <p className="inline-flex items-center gap-1.5 font-display text-base font-bold text-[#E5A93C]">
                <Trophy className="h-4 w-4" aria-hidden="true" />
                {gameState.winner === 'player1' ? 'Victoire Joueur 1 !' : 'Victoire Joueur 2 !'}
              </p>
            ) : (
              <p className="font-display text-base font-semibold text-[#F3F5F8]">
                {isAiThinking
                  ? 'Tour Joueur 2 (IA en cours…)'
                  : gameState.flashBonusPieceId
                    ? `Action bonus Flash — ${gameState.turn === 'player1' ? 'Joueur 1' : 'Joueur 2'}`
                    : gameState.turn === 'player1'
                      ? 'Tour du Joueur 1'
                      : 'Tour du Joueur 2'}
              </p>
            )}
            <p className="mt-0.5 font-mono text-xs tabular-nums text-[#9AA5B8]">
              Actions jouées : {gameState.totalActions}
              {gameState.provocation ? ' · Provocation active !' : ''}
            </p>
          </div>

          {/* J2 */}
          <div className="flex items-center justify-between gap-3 rounded-lg border border-[#38BDF8]/25 bg-[#0B0E14]/70 px-3.5 py-2.5">
            <div>
              <p className="text-xs font-semibold text-[#38BDF8]">
                Joueur 2 ({playMode === 'ai' ? 'IA' : 'Local'})
              </p>
              <p className="mt-0.5 font-mono text-xs tabular-nums text-[#9AA5B8]">
                {p2Count} pion{p2Count > 1 ? 's' : ''} restant{p2Count > 1 ? 's' : ''}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-[#9AA5B8]">Ultime</p>
              <p
                className={`font-mono text-sm font-semibold tabular-nums ${
                  gameState.gauges.player2.captures >= p2Threshold
                    ? 'text-[#38BDF8]'
                    : 'text-[#F3F5F8]'
                }`}
              >
                {gameState.gauges.player2.captures}/{p2Threshold}
              </p>
            </div>
          </div>
        </div>

        {/* Zone principale : Plateau 9×9 jouable + Panneau de commande & Journal */}
        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Colonne Plateau 9 × 9 */}
          <div className="relative rounded-xl border border-white/[0.09] bg-[#121722] p-3 sm:p-5 lg:col-span-7">
            {/* Rideau de confidentialité en mode 2 joueurs local */}
            {privacyCurtainFor !== null && !refereePeek && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-xl bg-[#0B0E14]/95 p-6 text-center backdrop-blur-sm">
                <EyeOff className="h-9 w-9 text-[#E5A93C]" aria-hidden="true" />
                <h3 className="mt-4 font-display text-2xl font-bold text-[#F3F5F8]">
                  Tour de {privacyCurtainFor === 'player1' ? 'Joueur 1' : 'Joueur 2'}
                </h3>
                <p className="mt-2 max-w-sm text-sm text-[#9AA5B8]">
                  Passez l’écran au joueur actif afin que l’adversaire ne voie pas les identités de
                  ses pièces.
                </p>
                <button
                  type="button"
                  onClick={() => setPrivacyCurtainFor(null)}
                  className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#E5A93C] px-5 py-2.5 text-sm font-semibold text-[#0B0E14] transition-colors hover:bg-[#EEB952]"
                >
                  Révéler mon camp et jouer
                </button>
              </div>
            )}

            {boardView === '3d' ? (
              <TacticalBoard3D
                gameState={gameState}
                activeViewer={activeViewer}
                refereePeek={refereePeek}
                privacyCurtainActive={privacyCurtainFor !== null && !refereePeek}
                selectedPieceId={selectedPieceId}
                legalMoveSet={legalMoveSet}
                abilityTargetSet={abilityTargetSet}
                ultimateTargetSet={ultimateTargetSet}
                previewCenterSet={previewArea.centerSet}
                previewSecondarySet={previewArea.secondarySet}
                lastEffectSet={lastEffectSet}
                deductionNotes={deductionNotes}
                onCellClick={handleCellClick}
                onCellHover={setHoveredCoord}
                onWebGLError={() => setBoardView('2d')}
              />
            ) : (
              <>
                {/* Coordonnées colonnes */}
                <div className="mb-1.5 grid grid-cols-[20px_1fr] items-center gap-1.5 sm:grid-cols-[24px_1fr]">
                  <div aria-hidden="true" />
                  <div className="grid grid-cols-9 text-center font-mono text-[10px] text-[#9AA5B8]/80 sm:text-xs">
                    {BOARD_COLUMNS.map((c) => (
                      <span key={c}>{c}</span>
                    ))}
                  </div>
                </div>

                {/* Grille 9 × 9 */}
            <div className="grid grid-cols-[20px_1fr] items-stretch gap-1.5 sm:grid-cols-[24px_1fr]">
              <div className="grid grid-rows-9 items-center text-right font-mono text-[10px] tabular-nums text-[#9AA5B8]/80 sm:text-xs">
                {BOARD_ROWS.map((r) => (
                  <span key={r} className="pr-1">
                    {r}
                  </span>
                ))}
              </div>

              <div
                role="grid"
                aria-label="Plateau jouable Blind War 9 par 9"
                onMouseLeave={() => setHoveredCoord(null)}
                className="grid aspect-square w-full grid-cols-9 grid-rows-9 overflow-hidden rounded-lg border border-white/[0.12] bg-[#0B0E14]"
              >
                {Array.from({ length: BOARD_SIZE * BOARD_SIZE }, (_, idx) => {
                  const row = Math.floor(idx / BOARD_SIZE);
                  const col = idx % BOARD_SIZE;
                  const key = coordKey(row, col);
                  const label = coordToLabel(row, col);
                  const piece = piecesByCoord.get(key);
                  const wall = wallsByCoord.get(key);
                  const trap = trapsByCoord.get(key);
                  const isDark = (row + col) % 2 === 1;

                  const isSelected = piece?.id === selectedPieceId;
                  const isMoveTarget = legalMoveSet.has(key);
                  const isAbilityTarget = abilityTargetSet.has(key);
                  const isUltimateTarget = ultimateTargetSet.has(key);
                  const isPreviewCenter = previewArea.centerSet.has(key);
                  const isPreviewSecondary = previewArea.secondarySet.has(key);
                  const isLastEffect = lastEffectSet.has(key);
                  const isCaptureTarget =
                    isMoveTarget && piece !== undefined && piece.owner !== gameState.turn;

                  const visible = piece ? isPieceIdentityVisible(piece) : false;
                  const memoGuess = piece && !visible ? deductionNotes[piece.id] : undefined;

                  let cellHighlightClass = '';
                  if (isPreviewCenter) {
                    cellHighlightClass = 'bg-[#F43F5E]/35 ring-2 ring-inset ring-[#F43F5E]';
                  } else if (isPreviewSecondary) {
                    cellHighlightClass = 'bg-[#E5A93C]/25 ring-1 ring-inset ring-[#E5A93C]/80';
                  } else if (isUltimateTarget) {
                    cellHighlightClass = 'bg-[#E5A93C]/20 ring-1 ring-inset ring-[#E5A93C]/80';
                  } else if (isAbilityTarget) {
                    cellHighlightClass = 'bg-[#38BDF8]/18 ring-1 ring-inset ring-[#38BDF8]/70';
                  } else if (isCaptureTarget) {
                    cellHighlightClass = 'bg-[#F43F5E]/22 ring-2 ring-inset ring-[#F43F5E]/80';
                  } else if (isMoveTarget) {
                    cellHighlightClass = 'bg-[#E5A93C]/10';
                  } else if (isLastEffect) {
                    cellHighlightClass = 'bg-white/[0.06]';
                  }

                  const ariaText = piece
                    ? `Case ${label} : ${visible ? piece.name : 'Pièce adverse masquée'}`
                    : wall
                      ? `Case ${label} : Mur (${wall.remainingActions} actions)`
                      : trap
                        ? `Case ${label} : Piège visible`
                        : `Case ${label}`;

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleCellClick(row, col)}
                      onMouseEnter={() => setHoveredCoord({ row, col })}
                      aria-label={ariaText}
                      className={`relative flex flex-col items-center justify-center border border-white/[0.045] p-0.5 transition-colors duration-100 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#E5A93C] ${
                        isDark ? 'bg-[#0F141F]' : 'bg-[#141B29]'
                      } ${cellHighlightClass} ${
                        isSelected ? 'z-10 ring-2 ring-inset ring-[#F3F5F8]' : 'hover:bg-white/[0.06]'
                      }`}
                    >
                      {/* Mur du Builder (normal ou Maison) */}
                      {wall && (
                        <div
                          title={`${wall.kind === 'maison' ? 'Mur Maison' : 'Mur Builder'} (${wall.remainingActions} actions)`}
                          className={`flex h-[84%] w-[84%] flex-col items-center justify-center rounded border text-[9px] font-mono font-semibold ${
                            wall.kind === 'maison'
                              ? 'border-[#E5A93C] bg-[#E5A93C]/30 text-[#F3F5F8]'
                              : 'border-[#E5A93C]/70 bg-[#E5A93C]/20 text-[#E5A93C]'
                          }`}
                        >
                          <span>{wall.kind === 'maison' ? 'H' : 'M'}</span>
                          <span className="text-[8px] opacity-85">{wall.remainingActions}</span>
                        </div>
                      )}

                      {/* Piège visible du Piégeur */}
                      {!piece && !wall && trap && (
                        <div
                          title="Piège visible : étourdit la 1re pièce (alliée ou ennemie) qui y marche"
                          className="flex flex-col items-center justify-center"
                        >
                          <span className="h-3.5 w-3.5 rounded-full border-2 border-[#E5A93C] bg-[#0B0E14] sm:h-4 sm:w-4" />
                          <span className="mt-0.5 hidden font-mono text-[7px] text-[#E5A93C] sm:block">
                            Piège
                          </span>
                        </div>
                      )}

                      {/* Pastille de déplacement légal sur case libre */}
                      {!piece && !wall && !trap && isMoveTarget && (
                        <span className="h-2.5 w-2.5 rounded-full bg-[#E5A93C]/75" />
                      )}

                      {/* Pièce sur la case */}
                      {piece && (
                        <div
                          className={`relative flex h-[86%] w-[86%] flex-col items-center justify-center rounded-md border transition-transform duration-100 ${
                            piece.owner === 'player1'
                              ? visible
                                ? 'border-[#E5A93C]/75 bg-[#1A2232] text-[#E5A93C]'
                                : 'border-[#E5A93C]/40 bg-[#0B0E14] text-[#9AA5B8]'
                              : visible
                                ? 'border-[#38BDF8]/75 bg-[#162336] text-[#38BDF8]'
                                : 'border-[#38BDF8]/40 bg-[#0B0E14] text-[#9AA5B8]'
                          } ${
                            piece.protectedOwnerTurns > 0
                              ? 'ring-2 ring-[#38BDF8] ring-offset-1 ring-offset-[#0B0E14]'
                              : ''
                          } ${piece.stunOwnerTurns > 0 ? 'opacity-65' : ''}`}
                        >
                          <TacticalEmblem
                            characterId={visible ? piece.characterId : 'masked'}
                            className="h-3.5 w-3.5 sm:h-5 sm:w-5"
                          />
                          <span className="mt-0.5 hidden max-w-full truncate px-0.5 text-[7.5px] font-medium leading-none text-[#F3F5F8]/90 sm:block">
                            {visible
                              ? piece.name.slice(0, 6)
                              : memoGuess
                                ? `?${CHARACTER_DISPLAY_NAMES[memoGuess].slice(0, 5)}`
                                : 'Masqué'}
                          </span>

                          {/* Repère : Révélé physiquement */}
                          {piece.revealOwnerTurns > 0 && (
                            <span
                              title={`Cache retiré (${piece.revealOwnerTurns}t)`}
                              className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#F43F5E]"
                            />
                          )}
                          {/* Repère : Annonce récente (cache conservé) */}
                          {piece.revealOwnerTurns === 0 && piece.recentlyAnnounced && (
                            <span
                              title="Vient d’annoncer une capacité (cache conservé)"
                              className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#E5A93C]"
                            />
                          )}
                          {/* Repère : Étourdi */}
                          {piece.stunOwnerTurns > 0 && (
                            <span
                              title={`Étourdi (${piece.stunOwnerTurns}t)`}
                              className="absolute -left-0.5 -top-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-[#E5A93C] text-[7px] font-bold text-[#0B0E14]"
                            >
                              !
                            </span>
                          )}
                          {/* Repère : Saboté */}
                          {piece.sabotageActions > 0 && (
                            <span
                              title={`Saboté (${piece.sabotageActions} act.)`}
                              className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-[#F43F5E] text-[7px] font-bold text-white"
                            >
                              ×
                            </span>
                          )}
                          {/* Repère : Protégé */}
                          {piece.protectedOwnerTurns > 0 && (
                            <span
                              title={`Protégé (${piece.protectedOwnerTurns}t)`}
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
              </>
            )}

            {/* Légende compacte */}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-white/[0.07] pt-3 text-[11px] text-[#9AA5B8]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#F43F5E]" />
                Cache retiré
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#38BDF8]" />
                Protection visible
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E5A93C] text-center text-[7px] font-bold leading-[10px] text-[#0B0E14]">
                  !
                </span>
                Étourdi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F43F5E] text-center text-[7px] font-bold leading-[10px] text-white">
                  ×
                </span>
                Saboté
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border border-[#E5A93C] bg-[#0B0E14]" />
                Piège visible
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block rounded border border-[#E5A93C]/70 bg-[#E5A93C]/20 px-1 font-mono text-[9px] text-[#E5A93C]">
                  M
                </span>
                Mur (actions restantes)
              </span>
            </div>
          </div>

          {/* Colonne droite : Panneau d'action + Journal tactique */}
          <div className="space-y-5 lg:col-span-5">
            {/* Victoire ou Alerte aucune action */}
            {gameState.winner && (
              <div className="rounded-xl border border-[#E5A93C]/50 bg-[#E5A93C]/10 p-5">
                <div className="flex items-center gap-2 text-[#E5A93C]">
                  <Trophy className="h-5 w-5" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold">
                    {gameState.winner === 'player1'
                      ? 'Victoire du Joueur 1 !'
                      : 'Victoire du Joueur 2 !'}
                  </h3>
                </div>
                <p className="mt-2 text-sm text-[#F3F5F8]/90">
                  Toutes les pièces adverses ont été capturées en{' '}
                  <strong className="font-mono">{gameState.totalActions}</strong> actions. Toutes
                  les identités restantes sont désormais révélées sur le plateau.
                </p>
                <button
                  type="button"
                  onClick={() => startNewGame(preset, playMode)}
                  className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#0B0E14] hover:bg-[#EEB952]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Rejouer une partie
                </button>
              </div>
            )}

            {!gameState.winner && !isAiThinking && !playerCanAct && privacyCurtainFor === null && (
              <div className="rounded-xl border border-[#F43F5E]/40 bg-[#F43F5E]/10 p-4">
                <p className="text-sm font-medium text-[#F3F5F8]">
                  Toutes vos pièces sont étourdies ou bloquées ce tour.
                </p>
                <button
                  type="button"
                  onClick={() => commitStateUpdate(skipStunnedTurn(gameState))}
                  className="mt-3 inline-flex min-h-[38px] items-center rounded-md bg-[#F43F5E] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#F43F5E]/90"
                >
                  Avancer le tour
                </button>
              </div>
            )}

            {/* Panneau de la pièce sélectionnée */}
            <div className="rounded-xl border border-white/[0.08] bg-[#121722] p-5">
              {!selectedPiece ? (
                <div>
                  <p className="text-xs font-medium text-[#E5A93C]">Guide rapide</p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-[#F3F5F8]">
                    Sélectionnez une pièce sur le plateau
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#9AA5B8]">
                    <li>
                      • Cliquez sur l’une de vos pièces ({activeViewer === 'player1' ? 'en bas' : 'en haut'}) pour
                      la <strong className="text-[#F3F5F8]">déplacer</strong>,{' '}
                      <strong className="text-[#F3F5F8]">capturer</strong> ou activer sa{' '}
                      <strong className="text-[#F3F5F8]">capacité</strong>.
                    </li>
                    <li>
                      • Cliquez sur une pièce adverse masquée pour noter votre{' '}
                      <strong className="text-[#38BDF8]">hypothèse de déduction</strong>.
                    </li>
                    <li>
                      • Rappel : le <strong className="text-[#F3F5F8]">Sniper</strong> et
                      l’<strong className="text-[#F3F5F8]">Exécution</strong> de l’Assassin exigent
                      une cible physiquement démasquée par le Révélateur.
                    </li>
                  </ul>
                </div>
              ) : isOwnSelectedPiece && effectiveCharId ? (
                <div>
                  {/* En-tête pièce alliée */}
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#E5A93C]/40 bg-[#0B0E14] text-[#E5A93C]">
                      <TacticalEmblem characterId={selectedPiece.characterId} className="h-6 w-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-lg font-semibold text-[#F3F5F8]">
                          {selectedPiece.name}
                        </h3>
                        <span className="font-mono text-xs text-[#9AA5B8]">
                          {coordToLabel(selectedPiece.row, selectedPiece.col)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#9AA5B8]">
                        {DEMO_ABILITY_META[effectiveCharId].cooldownLabel}
                      </p>
                    </div>
                  </div>

                  {/* Badges d'états actifs */}
                  <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                    {selectedPiece.protectedOwnerTurns > 0 && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#38BDF8]/15 px-2 py-0.5 font-medium text-[#38BDF8]">
                        <Shield className="h-3 w-3" aria-hidden="true" />
                        Protégé ({selectedPiece.protectedOwnerTurns}t)
                      </span>
                    )}
                    {selectedPiece.stunOwnerTurns > 0 && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#E5A93C]/20 px-2 py-0.5 font-medium text-[#E5A93C]">
                        Étourdi ({selectedPiece.stunOwnerTurns}t)
                      </span>
                    )}
                    {selectedPiece.sabotageActions > 0 && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#F43F5E]/20 px-2 py-0.5 font-medium text-[#F43F5E]">
                        <Ban className="h-3 w-3" aria-hidden="true" />
                        Saboté ({selectedPiece.sabotageActions} act.)
                      </span>
                    )}
                    {selectedPiece.revealOwnerTurns > 0 && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#F43F5E]/15 px-2 py-0.5 font-medium text-[#F43F5E]">
                        Démasqué ({selectedPiece.revealOwnerTurns}t)
                      </span>
                    )}
                    {selectedPiece.resurrectDummyActions !== undefined && (
                      <span className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 font-mono text-[#F3F5F8]">
                        Dummy dans {selectedPiece.resurrectDummyActions} act.
                      </span>
                    )}
                    {selectedPiece.imitation && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#38BDF8]/15 px-2 py-0.5 font-medium text-[#38BDF8]">
                        Imite {selectedPiece.imitation.copiedName} (
                        {selectedPiece.imitation.remainingOwnerTurns}t)
                      </span>
                    )}
                  </div>

                  {/* Boutons d'action */}
                  <div className="mt-4 grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIntent('move');
                        setBodybuilderAllyId(null);
                      }}
                      disabled={selectedPiece.stunOwnerTurns > 0}
                      className={`flex min-h-[42px] items-center justify-between rounded-lg border px-3.5 py-2 text-left text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                        intent === 'move'
                          ? 'border-[#E5A93C] bg-[#E5A93C]/15 text-[#F3F5F8]'
                          : 'border-white/[0.08] bg-[#0B0E14] text-[#9AA5B8] hover:border-white/20 hover:text-[#F3F5F8]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Footprints className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
                        Déplacer / Capturer
                      </span>
                      <span className="font-mono text-[11px] text-[#9AA5B8]">
                        {getLegalMoves(gameState, selectedPiece).length} cases
                      </span>
                    </button>

                    {effectiveCharId !== 'dummy' && (
                      <button
                        type="button"
                        disabled={!abilityCheck.allowed}
                        onClick={() => {
                          if (effectiveCharId === 'provocateur') {
                            commitStateUpdate(
                              executeAbility(gameState, selectedPiece.id, {
                                row: selectedPiece.row,
                                col: selectedPiece.col,
                              }),
                            );
                            return;
                          }
                          setIntent('ability');
                          setBodybuilderAllyId(null);
                          if (effectiveCharId === 'resurrecteur' && capturedAllies.length > 0) {
                            setSelectedCapturedId(capturedAllies[0]!.id);
                          }
                        }}
                        className={`flex min-h-[42px] items-center justify-between rounded-lg border px-3.5 py-2 text-left text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                          intent === 'ability'
                            ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#F3F5F8]'
                            : 'border-white/[0.08] bg-[#0B0E14] text-[#9AA5B8] hover:border-white/20 hover:text-[#F3F5F8]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <Crosshair className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
                          {DEMO_ABILITY_META[effectiveCharId].name}
                        </span>
                        <span className="font-mono text-[11px] text-[#38BDF8]">
                          {abilityCheck.allowed ? 'Prête' : abilityCheck.reason}
                        </span>
                      </button>
                    )}

                    {/* Bouton Ultime pour Builder & Assassin / Ninja */}
                    {(selectedPiece.characterId === 'builder' ||
                      selectedPiece.characterId === 'assassin') && (
                      <button
                        type="button"
                        disabled={!ultimateCheck.allowed}
                        onClick={() => {
                          setIntent('ultimate');
                          setBodybuilderAllyId(null);
                        }}
                        className={`flex min-h-[42px] items-center justify-between rounded-lg border px-3.5 py-2 text-left text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                          intent === 'ultimate'
                            ? 'border-[#E5A93C] bg-[#E5A93C]/20 text-[#E5A93C]'
                            : 'border-[#E5A93C]/30 bg-[#0B0E14] text-[#E5A93C] hover:border-[#E5A93C]/60'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <Zap className="h-4 w-4" aria-hidden="true" />
                          {DEMO_ABILITY_META[selectedPiece.characterId].ultimateName}
                        </span>
                        <span className="font-mono text-[11px]">
                          {ultimateCheck.allowed ? 'Disponible !' : ultimateCheck.reason}
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Description contextuelle & sélecteur spécifique */}
                  <p className="mt-3 text-xs leading-relaxed text-[#9AA5B8]">
                    {intent === 'ultimate' &&
                    DEMO_ABILITY_META[selectedPiece.characterId].ultimateDescription
                      ? DEMO_ABILITY_META[selectedPiece.characterId].ultimateDescription
                      : DEMO_ABILITY_META[effectiveCharId].description}
                  </p>

                  {/* Sélecteur de pièce à ressusciter (Résurrecteur) */}
                  {intent === 'ability' &&
                    effectiveCharId === 'resurrecteur' &&
                    capturedAllies.length > 0 && (
                      <div className="mt-3 rounded-lg border border-white/[0.08] bg-[#0B0E14] p-3">
                        <p className="text-[11px] font-medium text-[#E5A93C]">
                          1. Choisir l’allié capturé, puis cliquer une case libre adjacente :
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {capturedAllies.map((c) => {
                            const active = (selectedCapturedId ?? capturedAllies[0]?.id) === c.id;
                            return (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => setSelectedCapturedId(c.id)}
                                className={`rounded border px-2 py-1 text-xs font-medium ${
                                  active
                                    ? 'border-[#E5A93C] bg-[#E5A93C]/20 text-[#F3F5F8]'
                                    : 'border-white/10 text-[#9AA5B8] hover:text-[#F3F5F8]'
                                }`}
                              >
                                {c.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                  {/* Guidage 2 étapes du Bodybuilder */}
                  {intent === 'ability' && effectiveCharId === 'bodybuilder' && (
                    <p className="mt-3 rounded-lg border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3 py-2 text-xs text-[#F3F5F8]">
                      {bodybuilderAllyId
                        ? 'Étape 2/2 : cliquez sur une case libre en bleu (distance 2–5) pour lancer l’allié.'
                        : 'Étape 1/2 : cliquez sur un allié adjacent en bleu à projeter.'}
                    </p>
                  )}

                  {/* Aide Sniper / Assassin sans cible démasquée */}
                  {intent === 'ability' &&
                    (effectiveCharId === 'sniper' || effectiveCharId === 'assassin') &&
                    abilityTargetSet.size === 0 && (
                      <p className="mt-3 rounded-lg border border-[#E5A93C]/30 bg-[#E5A93C]/10 px-3 py-2 text-xs text-[#E5A93C]">
                        Aucune cible ennemie physiquement démasquée à portée. Utilisez d’abord le
                        Révélateur !
                      </p>
                    )}
                </div>
              ) : (
                /* Inspection d'une pièce adverse (Carnet de déduction) */
                <div>
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#38BDF8]/40 bg-[#0B0E14] text-[#38BDF8]">
                      <TacticalEmblem
                        characterId={
                          isPieceIdentityVisible(selectedPiece)
                            ? selectedPiece.characterId
                            : 'masked'
                        }
                        className="h-6 w-6"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-base font-semibold text-[#F3F5F8]">
                          {isPieceIdentityVisible(selectedPiece)
                            ? selectedPiece.name
                            : 'Pièce adverse masquée'}
                        </h3>
                        <span className="font-mono text-xs text-[#9AA5B8]">
                          {coordToLabel(selectedPiece.row, selectedPiece.col)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#9AA5B8]">
                        {isPieceIdentityVisible(selectedPiece)
                          ? selectedPiece.revealOwnerTurns > 0
                            ? `Démasquée physiquement (${selectedPiece.revealOwnerTurns}t restants)`
                            : 'Visible (mode Arbitre / fin de partie)'
                          : 'Cache physique fermé : utilisez votre mémoire et les annonces verbales.'}
                      </p>
                    </div>
                  </div>

                  {/* Carnet de déduction manuel si masquée */}
                  {!isPieceIdentityVisible(selectedPiece) && (
                    <div className="mt-4 border-t border-white/[0.07] pt-3">
                      <div className="flex items-center justify-between">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-[#38BDF8]">
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          Carnet de déduction (mémo personnel)
                        </p>
                        {deductionNotes[selectedPiece.id] && (
                          <button
                            type="button"
                            onClick={() =>
                              setDeductionNotes((prev) => {
                                const next = { ...prev };
                                delete next[selectedPiece.id];
                                return next;
                              })
                            }
                            className="text-[11px] text-[#9AA5B8] hover:text-[#F3F5F8]"
                          >
                            Effacer
                          </button>
                        )}
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {DEDUCTION_OPTIONS.map((charId) => {
                          const active = deductionNotes[selectedPiece.id] === charId;
                          return (
                            <button
                              key={charId}
                              type="button"
                              onClick={() =>
                                setDeductionNotes((prev) => ({
                                  ...prev,
                                  [selectedPiece.id]: charId,
                                }))
                              }
                              className={`rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                                active
                                  ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-[#F3F5F8]'
                                  : 'border-white/[0.08] bg-[#0B0E14] text-[#9AA5B8] hover:border-white/20 hover:text-[#F3F5F8]'
                              }`}
                            >
                              {CHARACTER_DISPLAY_NAMES[charId]}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Journal d'annonces verbales & événements */}
            <div className="rounded-xl border border-white/[0.08] bg-[#121722] p-5">
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
                <h3 className="flex items-center gap-2 font-display text-base font-semibold text-[#F3F5F8]">
                  <MessageSquare className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
                  Journal d’annonces & combat
                </h3>
                <span className="font-mono text-[11px] text-[#9AA5B8]">Temps réel</span>
              </div>

              <ol className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1 text-xs">
                {gameState.logs.map((entry) => {
                  const toneClass =
                    entry.kind === 'victory'
                      ? 'border-[#E5A93C]/60 bg-[#E5A93C]/15 text-[#F3F5F8]'
                      : entry.kind === 'ultimate'
                        ? 'border-[#E5A93C]/40 bg-[#E5A93C]/10 text-[#F3F5F8]'
                        : entry.kind === 'announcement'
                          ? 'border-[#38BDF8]/30 bg-[#38BDF8]/[0.07] text-[#F3F5F8]'
                          : entry.kind === 'combat'
                            ? 'border-[#F43F5E]/30 bg-[#F43F5E]/[0.07] text-[#F3F5F8]'
                            : 'border-white/[0.05] bg-[#0B0E14]/70 text-[#9AA5B8]';

                  return (
                    <li
                      key={entry.id}
                      className={`rounded-lg border px-3 py-2 leading-relaxed ${toneClass}`}
                    >
                      <span className="mr-2 font-mono text-[10px] text-[#9AA5B8]">
                        #{entry.actionNumber}
                      </span>
                      {entry.kind === 'combat' && (
                        <Swords
                          className="mr-1.5 inline h-3 w-3 text-[#F43F5E]"
                          aria-hidden="true"
                        />
                      )}
                      <span>{entry.text}</span>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Note transparente sur les paramètres calibrés pour la démo */}
            <div className="rounded-lg border border-white/[0.07] bg-[#121722]/70 p-3.5 text-[11px] leading-relaxed text-[#9AA5B8]">
              <p className="flex items-center gap-1.5 font-medium text-[#E5A93C]">
                <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Calibrage prototype (paramètres « à préciser » en v1.0)
              </p>
              <p className="mt-1">
                Le Dummy suit exactement ses règles v1.0. Les valeurs encore ouvertes dans le
                rapport (déplacement 1 case des autres pions, portée Bombe 2–5, piège étourdissant
                2t, CD démo de Phantom/Piégeur/Escanor/Flash) sont calibrées ici pour rendre la
                démo immédiatement jouable.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
