import {
  BOARD_COLUMNS,
  BOARD_ROWS,
  BOARD_SIZE,
  type CharacterId,
  type PlayerSide,
} from '../data/blindWarData';

export type DemoPreset = 'skirmish8' | 'battle12';
export type DemoPlayMode = 'ai' | 'local';

export interface Coord {
  row: number;
  col: number;
}

export interface DemoWall {
  id: string;
  row: number;
  col: number;
  owner: PlayerSide;
  kind: 'normal' | 'maison';
  remainingActions: number;
}

export interface DemoTrap {
  id: string;
  row: number;
  col: number;
  owner: PlayerSide;
}

export interface DemoPiece {
  id: string;
  characterId: CharacterId;
  name: string;
  owner: PlayerSide;
  row: number;
  col: number;
  /** Retrait physique du cache (visible par l'adversaire + ciblable par Sniper & Assassin). */
  revealOwnerTurns: number;
  /** Protection du Gardien (en tours du propriétaire de la pièce protégée). */
  protectedOwnerTurns: number;
  /** Étourdissement (en tours du propriétaire de la pièce étourdie). */
  stunOwnerTurns: number;
  /** Sabotage (en actions de joueurs au total, tous joueurs confondus). */
  sabotageActions: number;
  /** Cooldown en actions de joueurs au total. */
  cooldownActions: number;
  /** Départ différé du cooldown (Révélateur: 5 après fin, Gardien: 7 après fin, Illusionniste: 6 après fin). */
  pendingCooldownAfterEffect?: {
    targetPieceId: string;
    effectType: 'reveal' | 'protect' | 'imitate';
    cooldownDuration: number;
  };
  /** Capacité à usage unique déjà utilisée (Provocateur). */
  singleUseSpent?: boolean;
  /** Compte à rebours avant transformation en Dummy après résurrection (9 actions totales). */
  resurrectDummyActions?: number;
  /** Imitation active de l'Illusionniste (copie capacité normale + déplacements pendant 5 tours). */
  imitation?: {
    copiedCharacterId: CharacterId;
    copiedName: string;
    remainingOwnerTurns: number;
  };
  /** Indique si la pièce a parlé lors de la dernière action (repère visuel d'annonce, cache conservé). */
  recentlyAnnounced?: boolean;
}

export interface CapturedPieceRecord {
  id: string;
  characterId: CharacterId;
  name: string;
  owner: PlayerSide;
}

export interface ActiveProvocation {
  provocateurId: string;
  owner: PlayerSide;
  /** Valide uniquement pendant le prochain tour de l'adversaire. */
  targetSide: PlayerSide;
}

export interface DemoLogEntry {
  id: string;
  actionNumber: number;
  actor: PlayerSide | 'system';
  kind: 'announcement' | 'move' | 'combat' | 'status' | 'ultimate' | 'victory';
  text: string;
}

export interface UltimateGaugeState {
  captures: number;
  ultimatesUsed: number;
}

export interface DemoGameState {
  preset: DemoPreset;
  turn: PlayerSide;
  totalActions: number;
  pieces: DemoPiece[];
  captured: CapturedPieceRecord[];
  walls: DemoWall[];
  traps: DemoTrap[];
  gauges: Record<PlayerSide, UltimateGaugeState>;
  provocation: ActiveProvocation | null;
  /** Si Flash vient d'effectuer un Mouvement rapide, il dispose d'une 2e action gratuite ce tour. */
  flashBonusPieceId: string | null;
  winner: PlayerSide | null;
  logs: DemoLogEntry[];
  lastEffectCoords: Coord[];
}

export interface AbilityMeta {
  name: string;
  description: string;
  cooldownLabel: string;
  isOffensive: boolean;
  requiresStepTwo?: 'bodybuilder-land' | 'resurrect-pick';
  ultimateName?: string;
  ultimateDescription?: string;
}

export const CHARACTER_DISPLAY_NAMES: Record<CharacterId, string> = {
  revelateur: 'Révélateur',
  builder: 'Builder',
  bombardier: 'Bombardier',
  resurrecteur: 'Résurrecteur',
  dummy: 'Dummy',
  assassin: 'Assassin / Ninja',
  sniper: 'Sniper',
  phantom: 'Phantom',
  gardien: 'Gardien',
  piegeur: 'Piégeur',
  illusionniste: 'Illusionniste',
  saboteur: 'Saboteur',
  bodybuilder: 'Bodybuilder',
  escanor: 'Escanor',
  provocateur: 'Provocateur',
  flash: 'Flash',
};

export const DEMO_ABILITY_META: Record<CharacterId, AbilityMeta> = {
  revelateur: {
    name: 'Révélation',
    description: 'Retire physiquement le cache d’1 ennemi en zone 3×3 pendant 2 tours.',
    cooldownLabel: 'CD 5 actions (après effet)',
    isOffensive: true,
  },
  builder: {
    name: 'Construire un mur',
    description: 'Érige 1 mur normal sur une case libre adjacente (5 actions, 1 max).',
    cooldownLabel: '1 mur actif max',
    isOffensive: false,
    ultimateName: 'Ultime : Maison',
    ultimateDescription: 'Construit 4 murs autour d’un allié pendant 7 actions.',
  },
  bombardier: {
    name: 'Bombe en X',
    description: 'Portée 2–5 (par-dessus murs). Centre élimine, diagonales étourdissent/éliminent Dummy & pièges. Tir ami.',
    cooldownLabel: 'CD 7 actions',
    isOffensive: true,
  },
  resurrecteur: {
    name: 'Résurrection',
    description: 'Ressuscite 1 allié capturé sur une case libre adjacente (devient Dummy après 9 actions).',
    cooldownLabel: 'CD 12 actions',
    isOffensive: false,
    requiresStepTwo: 'resurrect-pick',
  },
  dummy: {
    name: 'Aucune capacité',
    description: 'Avance, recule, bouge latéralement d’1 case (case libre) et capture en diagonale.',
    cooldownLabel: '—',
    isOffensive: false,
  },
  assassin: {
    name: 'Exécution',
    description: 'Zone 3×3 (traverse murs) : élimine 1 ennemi physiquement démasqué. Révèle le Ninja.',
    cooldownLabel: 'CD 5 actions',
    isOffensive: true,
    ultimateName: 'Ultime : Shuriken',
    ultimateDescription: 'Portée 5 : élimine 1 ennemi même caché (bloqué par Protection). Révèle le Ninja.',
  },
  sniper: {
    name: 'Tir de précision',
    description: 'Tout le plateau : élimine 1 ennemi physiquement démasqué (bloqué par les murs).',
    cooldownLabel: 'CD 7 actions',
    isOffensive: true,
  },
  phantom: {
    name: 'Étourdissement',
    description: 'Étourdit 1 ennemi en zone 3×3 pendant 2 tours (passif : traverse les murs sans annonce).',
    cooldownLabel: 'CD 6 actions (démo)',
    isOffensive: true,
  },
  gardien: {
    name: 'Protection',
    description: 'Protège 1 allié (ou soi-même) en 3×3 pendant 3 tours. Absorbe 1 attaque/effet/piège.',
    cooldownLabel: 'CD 7 actions (après fin)',
    isOffensive: false,
  },
  piegeur: {
    name: 'Poser un piège',
    description: 'Pose 1 piège visible (portée 2, 1 max) qui étourdit la 1re pièce (alliée ou ennemie) qui y marche.',
    cooldownLabel: 'CD 5 actions (démo)',
    isOffensive: false,
  },
  illusionniste: {
    name: 'Imitation',
    description: 'Copie la capacité normale d’1 allié en 3×3 pendant 5 tours sans révéler sa propre position.',
    cooldownLabel: 'CD 6 actions (après fin)',
    isOffensive: false,
  },
  saboteur: {
    name: 'Sabotage',
    description: 'Bloque les capacités activables et Ultimes d’1 ennemi en 3×3 (même caché) pendant 3 actions.',
    cooldownLabel: 'CD 7 actions',
    isOffensive: true,
  },
  bodybuilder: {
    name: 'Lancer un allié',
    description: 'Projette 1 allié adjacent vers une case libre (distance 2–5), même par-dessus les murs.',
    cooldownLabel: 'CD 5 actions (démo)',
    isOffensive: false,
    requiresStepTwo: 'bodybuilder-land',
  },
  escanor: {
    name: 'Double frappe',
    description: 'Frappe simultanément les 2 cases devant lui (élimine ennemis non protégés et détruit les pièges).',
    cooldownLabel: 'CD 5 actions (démo)',
    isOffensive: true,
  },
  provocateur: {
    name: 'Provocation',
    description: 'Usage unique : se démasque et redirige vers lui les capacités offensives adverses au prochain tour.',
    cooldownLabel: 'Usage unique',
    isOffensive: false,
  },
  flash: {
    name: 'Mouvement rapide',
    description: 'Déplace Flash d’1 case puis accorde immédiatement une 2e action ce tour (déplacement ou capacité).',
    cooldownLabel: 'CD 5 actions (démo)',
    isOffensive: false,
  },
};

export function coordToLabel(row: number, col: number): string {
  const colChar = BOARD_COLUMNS[col] ?? '?';
  const rowNum = BOARD_ROWS[row] ?? 0;
  return `${colChar}${rowNum}`;
}

export function getUltimateThreshold(gauge: UltimateGaugeState): number {
  return 5 + gauge.ultimatesUsed;
}

export function isUltimateReady(state: DemoGameState, side: PlayerSide): boolean {
  const gauge = state.gauges[side];
  return gauge.captures >= getUltimateThreshold(gauge);
}

export function getOpponent(side: PlayerSide): PlayerSide {
  return side === 'player1' ? 'player2' : 'player1';
}

function inBounds(row: number, col: number): boolean {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

function chebyshev(a: Coord, b: Coord): number {
  return Math.max(Math.abs(a.row - b.row), Math.abs(a.col - b.col));
}

function getEffectiveCharacterId(piece: DemoPiece): CharacterId {
  return piece.imitation ? piece.imitation.copiedCharacterId : piece.characterId;
}

function getPieceAt(pieces: DemoPiece[], row: number, col: number): DemoPiece | undefined {
  return pieces.find((p) => p.row === row && p.col === col);
}

function getWallAt(walls: DemoWall[], row: number, col: number): DemoWall | undefined {
  return walls.find((w) => w.row === row && w.col === col);
}

function getTrapAt(traps: DemoTrap[], row: number, col: number): DemoTrap | undefined {
  return traps.find((t) => t.row === row && t.col === col);
}

/** Vérifie si un mur bloque la ligne entre deux cases (algorithme de supercover simplifié pour Sniper). */
export function isLineBlockedByWall(from: Coord, to: Coord, walls: DemoWall[]): boolean {
  const dr = to.row - from.row;
  const dc = to.col - from.col;
  const steps = Math.max(Math.abs(dr), Math.abs(dc)) * 4;
  if (steps === 0) return false;
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    const r = Math.round(from.row + dr * t);
    const c = Math.round(from.col + dc * t);
    if ((r === from.row && c === from.col) || (r === to.row && c === to.col)) {
      continue;
    }
    if (getWallAt(walls, r, c)) {
      return true;
    }
  }
  return false;
}

function createPiece(
  id: string,
  characterId: CharacterId,
  owner: PlayerSide,
  row: number,
  col: number,
): DemoPiece {
  return {
    id,
    characterId,
    name: CHARACTER_DISPLAY_NAMES[characterId],
    owner,
    row,
    col,
    revealOwnerTurns: 0,
    protectedOwnerTurns: 0,
    stunOwnerTurns: 0,
    sabotageActions: 0,
    cooldownActions: 0,
  };
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  return arr;
}

/** Crée une nouvelle partie jouable (8v8 Escarmouche ou 12v12 Bataille), placement ennemi secret randomisé sur ses 2 rangées. */
export function createInitialDemoState(preset: DemoPreset = 'skirmish8'): DemoGameState {
  const p1Skirmish: Array<{ char: CharacterId; row: number; col: number }> = [
    { char: 'revelateur', row: 7, col: 2 },
    { char: 'phantom', row: 7, col: 4 },
    { char: 'dummy', row: 7, col: 6 },
    { char: 'assassin', row: 7, col: 1 },
    { char: 'builder', row: 8, col: 2 },
    { char: 'bombardier', row: 8, col: 4 },
    { char: 'gardien', row: 8, col: 5 },
    { char: 'sniper', row: 8, col: 7 },
  ];

  const p1Battle: Array<{ char: CharacterId; row: number; col: number }> = [
    { char: 'dummy', row: 7, col: 0 },
    { char: 'revelateur', row: 7, col: 2 },
    { char: 'provocateur', row: 7, col: 3 },
    { char: 'escanor', row: 7, col: 4 },
    { char: 'phantom', row: 7, col: 5 },
    { char: 'saboteur', row: 7, col: 7 },
    { char: 'builder', row: 8, col: 1 },
    { char: 'bombardier', row: 8, col: 2 },
    { char: 'assassin', row: 8, col: 3 },
    { char: 'gardien', row: 8, col: 4 },
    { char: 'resurrecteur', row: 8, col: 5 },
    { char: 'sniper', row: 8, col: 7 },
  ];

  const p2SkirmishChars: CharacterId[] = [
    'revelateur',
    'builder',
    'bombardier',
    'phantom',
    'gardien',
    'saboteur',
    'assassin',
    'dummy',
  ];

  const p2BattleChars: CharacterId[] = [
    'revelateur',
    'builder',
    'bombardier',
    'resurrecteur',
    'assassin',
    'sniper',
    'phantom',
    'gardien',
    'piegeur',
    'saboteur',
    'flash',
    'dummy',
  ];

  const p1Spec = preset === 'skirmish8' ? p1Skirmish : p1Battle;
  const p2Chars = shuffleArray(preset === 'skirmish8' ? p2SkirmishChars : p2BattleChars);

  const p2Slots = shuffleArray(
    Array.from({ length: 18 }, (_, i) => ({
      row: Math.floor(i / 9), // row 0 or 1
      col: i % 9,
    })),
  );

  const pieces: DemoPiece[] = [
    ...p1Spec.map((item, idx) => createPiece(`p1-${idx + 1}`, item.char, 'player1', item.row, item.col)),
    ...p2Chars.map((char, idx) => {
      const slot = p2Slots[idx]!;
      return createPiece(`p2-${idx + 1}`, char, 'player2', slot.row, slot.col);
    }),
  ];

  return {
    preset,
    turn: 'player1',
    totalActions: 0,
    pieces,
    captured: [],
    walls: [],
    traps: [],
    gauges: {
      player1: { captures: 0, ultimatesUsed: 0 },
      player2: { captures: 0, ultimatesUsed: 0 },
    },
    provocation: null,
    flashBonusPieceId: null,
    winner: null,
    lastEffectCoords: [],
    logs: [
      {
        id: 'log-init',
        actionNumber: 0,
        actor: 'system',
        kind: 'status',
        text: `Partie lancée (${preset === 'skirmish8' ? 'Escarmouche 8 vs 8' : 'Bataille 12 vs 12'}). L’armée adverse est masquée : observez ses déplacements et annonces pour déduire ses identités.`,
      },
    ],
  };
}

/** Retourne les cases de déplacement / capture valides pour une pièce. */
export function getLegalMoves(state: DemoGameState, piece: DemoPiece): Coord[] {
  if (state.winner || piece.stunOwnerTurns > 0) {
    return [];
  }

  const moves: Coord[] = [];
  const effectiveChar = getEffectiveCharacterId(piece);

  if (effectiveChar === 'dummy') {
    // Règle v1.0 exacte du Dummy : avance, recule, bouge latéralement d'1 case si libre ; capture en diagonale (4 directions).
    const orthos: Coord[] = [
      { row: piece.row - 1, col: piece.col },
      { row: piece.row + 1, col: piece.col },
      { row: piece.row, col: piece.col - 1 },
      { row: piece.row, col: piece.col + 1 },
    ];
    for (const c of orthos) {
      if (!inBounds(c.row, c.col)) continue;
      if (getWallAt(state.walls, c.row, c.col)) continue;
      if (!getPieceAt(state.pieces, c.row, c.col)) {
        moves.push(c);
      }
    }
    const diags: Coord[] = [
      { row: piece.row - 1, col: piece.col - 1 },
      { row: piece.row - 1, col: piece.col + 1 },
      { row: piece.row + 1, col: piece.col - 1 },
      { row: piece.row + 1, col: piece.col + 1 },
    ];
    for (const c of diags) {
      if (!inBounds(c.row, c.col)) continue;
      if (getWallAt(state.walls, c.row, c.col)) continue;
      const occupant = getPieceAt(state.pieces, c.row, c.col);
      if (occupant && occupant.owner !== piece.owner) {
        moves.push(c);
      }
    }
    return moves;
  }

  // Déplacement standard de démo pour les personnages spéciaux (1 case dans les 8 directions).
  // Passif du Phantom : traverse un mur en sautant sur la case juste derrière (sans annonce).
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const nr = piece.row + dr;
      const nc = piece.col + dc;
      if (!inBounds(nr, nc)) continue;

      const wall = getWallAt(state.walls, nr, nc);
      if (wall) {
        // Capacité passive du Phantom (même saboté, les passifs ne sont PAS bloqués !)
        if (piece.characterId === 'phantom') {
          const beyondR = nr + dr;
          const beyondC = nc + dc;
          if (
            inBounds(beyondR, beyondC) &&
            !getWallAt(state.walls, beyondR, beyondC)
          ) {
            const occ = getPieceAt(state.pieces, beyondR, beyondC);
            if (!occ || occ.owner !== piece.owner) {
              moves.push({ row: beyondR, col: beyondC });
            }
          }
        }
        continue;
      }

      const occupant = getPieceAt(state.pieces, nr, nc);
      if (!occupant || occupant.owner !== piece.owner) {
        moves.push({ row: nr, col: nc });
      }
    }
  }

  return moves;
}

/** Vérifie si la capacité normale d'une pièce peut être activée maintenant. */
export function canUseAbility(
  state: DemoGameState,
  piece: DemoPiece,
): { allowed: boolean; reason?: string } {
  if (state.winner) return { allowed: false, reason: 'Partie terminée' };
  const charId = getEffectiveCharacterId(piece);
  if (charId === 'dummy') return { allowed: false, reason: 'Aucune capacité spéciale' };
  if (piece.stunOwnerTurns > 0) return { allowed: false, reason: `Étourdi (${piece.stunOwnerTurns}t)` };
  if (piece.sabotageActions > 0) return { allowed: false, reason: `Saboté (${piece.sabotageActions} act.)` };
  if (piece.singleUseSpent && charId === 'provocateur') {
    return { allowed: false, reason: 'Usage unique déjà utilisé' };
  }
  if (piece.pendingCooldownAfterEffect) {
    return { allowed: false, reason: 'Effet encore actif' };
  }
  if (piece.cooldownActions > 0) {
    return { allowed: false, reason: `CD : ${piece.cooldownActions} action${piece.cooldownActions > 1 ? 's' : ''}` };
  }
  if (charId === 'builder') {
    const hasNormalWall = state.walls.some((w) => w.owner === piece.owner && w.kind === 'normal');
    if (hasNormalWall) {
      return { allowed: false, reason: '1 seul mur normal actif à la fois' };
    }
  }
  if (charId === 'piegeur') {
    const hasTrap = state.traps.some((t) => t.owner === piece.owner);
    if (hasTrap) {
      return { allowed: false, reason: '1 seul piège actif à la fois' };
    }
  }
  if (charId === 'resurrecteur') {
    const hasCapturedAlly = state.captured.some((c) => c.owner === piece.owner);
    if (!hasCapturedAlly) {
      return { allowed: false, reason: 'Aucun allié capturé à ressusciter' };
    }
  }
  if (charId === 'flash' && state.flashBonusPieceId === piece.id) {
    return { allowed: false, reason: 'Déjà en action bonus' };
  }
  return { allowed: true };
}

/** Vérifie si une pièce peut déclencher son Ultime. */
export function canUseUltimate(
  state: DemoGameState,
  piece: DemoPiece,
): { allowed: boolean; reason?: string } {
  if (piece.characterId !== 'builder' && piece.characterId !== 'assassin') {
    return { allowed: false, reason: 'Pas d’Ultime défini' };
  }
  if (state.winner) return { allowed: false, reason: 'Partie terminée' };
  if (piece.stunOwnerTurns > 0) return { allowed: false, reason: 'Bloqué (Étourdi)' };
  if (piece.sabotageActions > 0) return { allowed: false, reason: 'Bloqué (Saboté)' };
  const gauge = state.gauges[piece.owner];
  const threshold = getUltimateThreshold(gauge);
  if (gauge.captures < threshold) {
    return { allowed: false, reason: `${gauge.captures}/${threshold} captures` };
  }
  return { allowed: true };
}

/** Retourne les cases cibles valides pour la capacité normale d'une pièce. */
export function getAbilityTargets(
  state: DemoGameState,
  piece: DemoPiece,
  stepTwoAllyId?: string,
): Coord[] {
  if (!canUseAbility(state, piece).allowed) return [];
  const charId = getEffectiveCharacterId(piece);
  const targets: Coord[] = [];

  switch (charId) {
    case 'revelateur': {
      for (const p of state.pieces) {
        if (p.owner !== piece.owner && chebyshev(piece, p) <= 1) {
          targets.push({ row: p.row, col: p.col });
        }
      }
      break;
    }
    case 'builder': {
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          if (dr === 0 && dc === 0) continue;
          const r = piece.row + dr;
          const c = piece.col + dc;
          if (inBounds(r, c) && !getPieceAt(state.pieces, r, c) && !getWallAt(state.walls, r, c)) {
            targets.push({ row: r, col: c });
          }
        }
      }
      break;
    }
    case 'bombardier': {
      // Portée de démo : 2 à 5 cases (peut viser une case vide, une pièce ou un mur ; passe par-dessus les murs).
      for (let r = 0; r < BOARD_SIZE; r += 1) {
        for (let c = 0; c < BOARD_SIZE; c += 1) {
          const d = chebyshev(piece, { row: r, col: c });
          if (d >= 2 && d <= 5) {
            targets.push({ row: r, col: c });
          }
        }
      }
      break;
    }
    case 'resurrecteur': {
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          if (dr === 0 && dc === 0) continue;
          const r = piece.row + dr;
          const c = piece.col + dc;
          if (inBounds(r, c) && !getPieceAt(state.pieces, r, c) && !getWallAt(state.walls, r, c)) {
            targets.push({ row: r, col: c });
          }
        }
      }
      break;
    }
    case 'assassin': {
      // Exécution normale : zone 3×3 (traverse les murs), cible ennemie physiquement sans cache !
      for (const p of state.pieces) {
        if (p.owner !== piece.owner && p.revealOwnerTurns > 0 && chebyshev(piece, p) <= 1) {
          targets.push({ row: p.row, col: p.col });
        }
      }
      break;
    }
    case 'sniper': {
      // Tir de précision : tout le plateau, cible ennemie physiquement sans cache, non bloquée par mur !
      for (const p of state.pieces) {
        if (
          p.owner !== piece.owner &&
          p.revealOwnerTurns > 0 &&
          !isLineBlockedByWall(piece, p, state.walls)
        ) {
          targets.push({ row: p.row, col: p.col });
        }
      }
      break;
    }
    case 'phantom': {
      for (const p of state.pieces) {
        if (p.owner !== piece.owner && chebyshev(piece, p) <= 1) {
          targets.push({ row: p.row, col: p.col });
        }
      }
      break;
    }
    case 'gardien': {
      for (const p of state.pieces) {
        if (p.owner === piece.owner && p.protectedOwnerTurns === 0 && chebyshev(piece, p) <= 1) {
          targets.push({ row: p.row, col: p.col });
        }
      }
      break;
    }
    case 'piegeur': {
      for (let r = 0; r < BOARD_SIZE; r += 1) {
        for (let c = 0; c < BOARD_SIZE; c += 1) {
          const d = chebyshev(piece, { row: r, col: c });
          if (
            d >= 1 &&
            d <= 2 &&
            !getPieceAt(state.pieces, r, c) &&
            !getWallAt(state.walls, r, c) &&
            !getTrapAt(state.traps, r, c)
          ) {
            targets.push({ row: r, col: c });
          }
        }
      }
      break;
    }
    case 'illusionniste': {
      for (const p of state.pieces) {
        if (p.owner === piece.owner && p.id !== piece.id && chebyshev(piece, p) <= 1) {
          targets.push({ row: p.row, col: p.col });
        }
      }
      break;
    }
    case 'saboteur': {
      for (const p of state.pieces) {
        if (p.owner !== piece.owner && p.sabotageActions === 0 && chebyshev(piece, p) <= 1) {
          targets.push({ row: p.row, col: p.col });
        }
      }
      break;
    }
    case 'bodybuilder': {
      if (!stepTwoAllyId) {
        // Étape 1 : choisir un allié adjacent
        for (const p of state.pieces) {
          if (p.owner === piece.owner && p.id !== piece.id && chebyshev(piece, p) <= 1) {
            targets.push({ row: p.row, col: p.col });
          }
        }
      } else {
        // Étape 2 : case libre à distance 2–5 du Bodybuilder (par-dessus murs)
        for (let r = 0; r < BOARD_SIZE; r += 1) {
          for (let c = 0; c < BOARD_SIZE; c += 1) {
            const d = chebyshev(piece, { row: r, col: c });
            if (d >= 2 && d <= 5 && !getPieceAt(state.pieces, r, c) && !getWallAt(state.walls, r, c)) {
              targets.push({ row: r, col: c });
            }
          }
        }
      }
      break;
    }
    case 'escanor': {
      const dir = piece.owner === 'player1' ? -1 : 1;
      const front1 = { row: piece.row + dir, col: piece.col };
      const front2 = { row: piece.row + dir * 2, col: piece.col };
      if (inBounds(front1.row, front1.col)) targets.push(front1);
      if (inBounds(front2.row, front2.col)) targets.push(front2);
      break;
    }
    case 'provocateur': {
      // Auto-activation sur sa propre case
      targets.push({ row: piece.row, col: piece.col });
      break;
    }
    case 'flash': {
      // Mouvement rapide : 1 case libre ou capture dans les 8 directions
      return getLegalMoves(state, piece);
    }
    case 'dummy':
      break;
  }

  return targets;
}

/** Retourne les cases cibles valides pour l'Ultime d'une pièce (Builder ou Assassin/Ninja). */
export function getUltimateTargets(state: DemoGameState, piece: DemoPiece): Coord[] {
  if (!canUseUltimate(state, piece).allowed) return [];
  if (piece.characterId === 'builder') {
    // Choisir n'importe quel allié (y compris lui-même) à enfermer dans une Maison
    return state.pieces
      .filter((p) => p.owner === piece.owner)
      .map((p) => ({ row: p.row, col: p.col }));
  }
  if (piece.characterId === 'assassin') {
    // Ultime Shuriken à distance (portée 5 dans la démo) : toute pièce ennemie, même cachée !
    return state.pieces
      .filter((p) => p.owner !== piece.owner && chebyshev(piece, p) <= 5)
      .map((p) => ({ row: p.row, col: p.col }));
  }
  return [];
}

/** Calcule les cases de la zone d'impact en X du Bombardier (centre + 4 diagonales). */
export function getBombAreaCoords(center: Coord): { center: Coord; diagonals: Coord[] } {
  const diagonals = [
    { row: center.row - 1, col: center.col - 1 },
    { row: center.row - 1, col: center.col + 1 },
    { row: center.row + 1, col: center.col - 1 },
    { row: center.row + 1, col: center.col + 1 },
  ].filter((c) => inBounds(c.row, c.col));
  return { center, diagonals };
}

/** Calcule les 4 murs de la Maison autour d'un allié. */
export function getMaisonWallCoords(center: Coord, state: DemoGameState): Coord[] {
  return [
    { row: center.row - 1, col: center.col },
    { row: center.row + 1, col: center.col },
    { row: center.row, col: center.col - 1 },
    { row: center.row, col: center.col + 1 },
  ].filter(
    (c) => inBounds(c.row, c.col) && !getPieceAt(state.pieces, c.row, c.col) && !getWallAt(state.walls, c.row, c.col),
  );
}

/** Clone proprement l'état avant mutation fonctionnelle. */
function cloneState(state: DemoGameState): DemoGameState {
  return {
    ...state,
    pieces: state.pieces.map((p) => ({
      ...p,
      pendingCooldownAfterEffect: p.pendingCooldownAfterEffect
        ? { ...p.pendingCooldownAfterEffect }
        : undefined,
      imitation: p.imitation ? { ...p.imitation } : undefined,
      recentlyAnnounced: false,
    })),
    captured: [...state.captured],
    walls: state.walls.map((w) => ({ ...w })),
    traps: state.traps.map((t) => ({ ...t })),
    gauges: {
      player1: { ...state.gauges.player1 },
      player2: { ...state.gauges.player2 },
    },
    provocation: state.provocation ? { ...state.provocation } : null,
    logs: [...state.logs],
    lastEffectCoords: [],
  };
}

function pushLog(
  state: DemoGameState,
  actor: PlayerSide | 'system',
  kind: DemoLogEntry['kind'],
  text: string,
) {
  state.logs.unshift({
    id: `log-${state.totalActions}-${state.logs.length}-${Math.random().toString(36).slice(2, 6)}`,
    actionNumber: state.totalActions,
    actor,
    kind,
    text,
  });
  if (state.logs.length > 40) {
    state.logs.length = 40;
  }
}

/** Déclenche le cooldown différé (Gardien, Révélateur) si l'effet sur la cible disparaît. */
function triggerPendingCooldown(
  state: DemoGameState,
  targetPieceId: string,
  effectType: 'reveal' | 'protect' | 'imitate',
) {
  for (const p of state.pieces) {
    if (
      p.pendingCooldownAfterEffect &&
      p.pendingCooldownAfterEffect.targetPieceId === targetPieceId &&
      p.pendingCooldownAfterEffect.effectType === effectType
    ) {
      p.cooldownActions = p.pendingCooldownAfterEffect.cooldownDuration;
      p.pendingCooldownAfterEffect = undefined;
    }
  }
}

/** Capture une pièce ennemie (ou alliée en cas de tir ami Bombardier) et met à jour jauge / provocation / victoire. */
function eliminatePiece(
  state: DemoGameState,
  targetId: string,
  killerSide: PlayerSide,
  reason: string,
) {
  const idx = state.pieces.findIndex((p) => p.id === targetId);
  if (idx === -1) return;
  const victim = state.pieces[idx]!;
  state.pieces.splice(idx, 1);

  state.captured.push({
    id: victim.id,
    characterId: victim.characterId,
    name: victim.name,
    owner: victim.owner,
  });

  // Si la victime avait une protection ou révélation liée à un cooldown différé, lancer le CD
  triggerPendingCooldown(state, victim.id, 'protect');
  triggerPendingCooldown(state, victim.id, 'reveal');

  // Si le Provocateur est capturé pendant sa provocation, la provocation est annulée
  if (state.provocation && state.provocation.provocateurId === victim.id) {
    state.provocation = null;
    pushLog(state, 'system', 'status', 'Provocation annulée suite à la capture du Provocateur.');
  }

  // Jauge collective d'Ultime : créditée uniquement pour une capture adverse
  if (victim.owner !== killerSide) {
    state.gauges[killerSide].captures += 1;
  }

  pushLog(state, killerSide, 'combat', reason);
}

/** Gère le déclenchement éventuel d'un piège lorsqu'une pièce arrive sur une case. */
function resolveTrapIfPresent(state: DemoGameState, piece: DemoPiece) {
  const trapIdx = state.traps.findIndex((t) => t.row === piece.row && t.col === piece.col);
  if (trapIdx === -1) return;
  state.traps.splice(trapIdx, 1);

  if (piece.protectedOwnerTurns > 0) {
    piece.protectedOwnerTurns = 0;
    triggerPendingCooldown(state, piece.id, 'protect');
    pushLog(
      state,
      'system',
      'status',
      `Piège en ${coordToLabel(piece.row, piece.col)} déclenché : la Protection absorbe l’effet et le piège disparaît.`,
    );
  } else {
    piece.stunOwnerTurns = Math.max(piece.stunOwnerTurns, 2);
    pushLog(
      state,
      'system',
      'status',
      `Piège en ${coordToLabel(piece.row, piece.col)} déclenché ! La pièce est étourdie pendant 2 tours et le piège disparaît.`,
    );
  }
}

/** Finalise une action : incrémente le compteur global, décrémente les cooldowns/durées et passe le tour. */
function finalizeAction(
  state: DemoGameState,
  actingSide: PlayerSide,
  keepTurnForFlashPieceId: string | null = null,
) {
  state.totalActions += 1;

  // 1. Décompte des effets et cooldowns en ACTIONS TOTALES (tous joueurs confondus)
  for (const p of state.pieces) {
    if (p.cooldownActions > 0) {
      p.cooldownActions = Math.max(0, p.cooldownActions - 1);
    }
    if (p.sabotageActions > 0) {
      p.sabotageActions = Math.max(0, p.sabotageActions - 1);
    }
    if (p.resurrectDummyActions !== undefined && p.resurrectDummyActions > 0) {
      p.resurrectDummyActions -= 1;
      if (p.resurrectDummyActions === 0) {
        p.characterId = 'dummy';
        p.name = 'Dummy';
        p.resurrectDummyActions = undefined;
        p.imitation = undefined;
        p.cooldownActions = 0;
        pushLog(
          state,
          'system',
          'status',
          `La pièce ressuscitée en ${coordToLabel(p.row, p.col)} se transforme en Dummy (après 9 actions, cache conservé).`,
        );
      }
    }
  }

  // Murs (5 actions normal, 7 actions Maison)
  state.walls = state.walls
    .map((w) => ({ ...w, remainingActions: w.remainingActions - 1 }))
    .filter((w) => w.remainingActions > 0);

  // 2. Décompte des durées propres au PROPRIÉTAIRE à la fin du tour du joueur actif
  if (!keepTurnForFlashPieceId) {
    for (const p of state.pieces) {
      if (p.owner !== actingSide) continue;

      if (p.protectedOwnerTurns > 0) {
        p.protectedOwnerTurns -= 1;
        if (p.protectedOwnerTurns === 0) {
          triggerPendingCooldown(state, p.id, 'protect');
        }
      }
      if (p.stunOwnerTurns > 0) {
        p.stunOwnerTurns -= 1;
      }
      if (p.revealOwnerTurns > 0) {
        p.revealOwnerTurns -= 1;
        if (p.revealOwnerTurns === 0) {
          triggerPendingCooldown(state, p.id, 'reveal');
        }
      }
      if (p.imitation) {
        p.imitation.remainingOwnerTurns -= 1;
        if (p.imitation.remainingOwnerTurns <= 0) {
          p.imitation = undefined;
          triggerPendingCooldown(state, p.id, 'imitate');
        }
      }
    }

    // Si une provocation ciblait ce joueur, elle expire à la fin de son tour
    if (state.provocation && state.provocation.targetSide === actingSide) {
      state.provocation = null;
    }

    state.flashBonusPieceId = null;
    state.turn = getOpponent(actingSide);
  } else {
    state.flashBonusPieceId = keepTurnForFlashPieceId;
  }

  // 3. Vérifier la condition de victoire (toutes les pièces adverses capturées)
  const p1Alive = state.pieces.some((p) => p.owner === 'player1');
  const p2Alive = state.pieces.some((p) => p.owner === 'player2');
  if (!p2Alive) {
    state.winner = 'player1';
    pushLog(state, 'player1', 'victory', 'Victoire du Joueur 1 : toutes les pièces adverses ont été capturées !');
  } else if (!p1Alive) {
    state.winner = 'player2';
    pushLog(state, 'player2', 'victory', 'Victoire du Joueur 2 : toutes les pièces adverses ont été capturées !');
  }
}

/** Exécute un déplacement ou une capture standard. */
export function executeMove(
  prevState: DemoGameState,
  pieceId: string,
  target: Coord,
): DemoGameState {
  const state = cloneState(prevState);
  const piece = state.pieces.find((p) => p.id === pieceId);
  if (!piece || piece.owner !== state.turn || state.winner) return prevState;

  const legal = getLegalMoves(state, piece);
  if (!legal.some((c) => c.row === target.row && c.col === target.col)) {
    return prevState;
  }

  const fromLabel = coordToLabel(piece.row, piece.col);
  const toLabel = coordToLabel(target.row, target.col);
  const traversedWall = chebyshev(piece, target) === 2 && piece.characterId === 'phantom';

  const occupant = getPieceAt(state.pieces, target.row, target.col);
  if (occupant && occupant.owner !== piece.owner) {
    if (occupant.protectedOwnerTurns > 0) {
      occupant.protectedOwnerTurns = 0;
      triggerPendingCooldown(state, occupant.id, 'protect');
      state.lastEffectCoords = [target];
      pushLog(
        state,
        piece.owner,
        'combat',
        `Assaut de ${fromLabel} vers ${toLabel} : la Protection du Gardien absorbe l’attaque et disparaît (cible sauve).`,
      );
      finalizeAction(state, piece.owner);
      return state;
    }

    eliminatePiece(
      state,
      occupant.id,
      piece.owner,
      `Capture en ${toLabel} par la pièce venant de ${fromLabel}.`,
    );
  } else {
    pushLog(
      state,
      piece.owner,
      'move',
      traversedWall
        ? `Déplacement ${fromLabel} → ${toLabel} (traversée d’un mur sans annonce).`
        : `Déplacement ${fromLabel} → ${toLabel}.`,
    );
  }

  piece.row = target.row;
  piece.col = target.col;
  state.lastEffectCoords = [target];

  resolveTrapIfPresent(state, piece);
  finalizeAction(state, piece.owner);
  return state;
}

/** Redirige la cible si la Provocation adverse est active pour une capacité offensive. */
function applyProvocationIfNeeded(
  state: DemoGameState,
  caster: DemoPiece,
  intendedTarget: Coord,
  maxRange: number,
  checkWallBlock = false,
): { redirected: boolean; cancelled: boolean; finalTarget: Coord } {
  if (
    !state.provocation ||
    state.provocation.targetSide !== caster.owner
  ) {
    return { redirected: false, cancelled: false, finalTarget: intendedTarget };
  }
  const prov = state.pieces.find((p) => p.id === state.provocation!.provocateurId);
  if (!prov) {
    return { redirected: false, cancelled: false, finalTarget: intendedTarget };
  }

  const dist = chebyshev(caster, prov);
  const blocked = checkWallBlock && isLineBlockedByWall(caster, prov, state.walls);
  if (dist > maxRange || blocked) {
    pushLog(
      state,
      'system',
      'status',
      `Provocation active en ${coordToLabel(prov.row, prov.col)} (hors portée normale) : la capacité est annulée, tour et cooldown consommés.`,
    );
    return { redirected: true, cancelled: true, finalTarget: { row: prov.row, col: prov.col } };
  }

  pushLog(
    state,
    'system',
    'status',
    `Provocation : la capacité offensive annoncée sur ${coordToLabel(intendedTarget.row, intendedTarget.col)} est redirigée vers le Provocateur en ${coordToLabel(prov.row, prov.col)} !`,
  );
  return { redirected: true, cancelled: false, finalTarget: { row: prov.row, col: prov.col } };
}

/** Exécute la capacité normale d'une pièce. */
export function executeAbility(
  prevState: DemoGameState,
  pieceId: string,
  target: Coord,
  options?: { allyPieceId?: string; capturedId?: string },
): DemoGameState {
  const state = cloneState(prevState);
  const piece = state.pieces.find((p) => p.id === pieceId);
  if (!piece || piece.owner !== state.turn || state.winner) return prevState;
  if (!canUseAbility(state, piece).allowed) return prevState;

  const charId = getEffectiveCharacterId(piece);
  const fromLabel = coordToLabel(piece.row, piece.col);
  const toLabel = coordToLabel(target.row, target.col);
  const sideLabel = piece.owner === 'player1' ? 'Joueur 1' : 'Joueur 2';

  // Annonce verbale (sauf Illusionniste qui a son annonce spéciale)
  if (charId !== 'illusionniste') {
    piece.recentlyAnnounced = true;
    pushLog(
      state,
      piece.owner,
      'announcement',
      `${sideLabel} annonce : « ${DEMO_ABILITY_META[charId].name} — ${CHARACTER_DISPLAY_NAMES[charId]} en ${fromLabel} → cible ${toLabel}. »`,
    );
  }

  switch (charId) {
    case 'revelateur': {
      const prov = applyProvocationIfNeeded(state, piece, target, 1);
      if (prov.cancelled) {
        piece.cooldownActions = 5;
        finalizeAction(state, piece.owner);
        return state;
      }
      const enemy = getPieceAt(state.pieces, prov.finalTarget.row, prov.finalTarget.col);
      if (enemy && enemy.owner !== piece.owner) {
        enemy.revealOwnerTurns = 2;
        piece.pendingCooldownAfterEffect = {
          targetPieceId: enemy.id,
          effectType: 'reveal',
          cooldownDuration: 5,
        };
        state.lastEffectCoords = [{ row: enemy.row, col: enemy.col }];
        pushLog(
          state,
          piece.owner,
          'status',
          `Révélation physique sur ${coordToLabel(enemy.row, enemy.col)} (${enemy.name}) pendant 2 tours. CD de 5 actions à la fin.`,
        );
      } else {
        piece.cooldownActions = 5;
        pushLog(state, piece.owner, 'status', 'Révélation sans cible valide : tour et cooldown consommés.');
      }
      finalizeAction(state, piece.owner);
      return state;
    }

    case 'builder': {
      if (!getPieceAt(state.pieces, target.row, target.col) && !getWallAt(state.walls, target.row, target.col)) {
        state.walls.push({
          id: `wall-${state.totalActions}-${target.row}-${target.col}`,
          row: target.row,
          col: target.col,
          owner: piece.owner,
          kind: 'normal',
          remainingActions: 6, // +1 car finalizeAction décrémente de 1 immédiatement -> dure 5 actions complètes après pose
        });
        state.lastEffectCoords = [target];
        pushLog(state, piece.owner, 'status', `Mur normal érigé en ${toLabel} (dure 5 actions).`);
      }
      finalizeAction(state, piece.owner);
      return state;
    }

    case 'bombardier': {
      piece.cooldownActions = 8; // 7 actions après celle-ci
      const prov = applyProvocationIfNeeded(state, piece, target, 5);
      if (prov.cancelled) {
        finalizeAction(state, piece.owner);
        return state;
      }

      const center = prov.finalTarget;
      const { diagonals } = getBombAreaCoords(center);
      state.lastEffectCoords = [center, ...diagonals];

      // 1. Mur visé directement (un seul mur détruit par bombe)
      const directWallIdx = state.walls.findIndex((w) => w.row === center.row && w.col === center.col);
      if (directWallIdx !== -1) {
        state.walls.splice(directWallIdx, 1);
        pushLog(state, piece.owner, 'combat', `Bombe directe sur le mur en ${coordToLabel(center.row, center.col)} : mur détruit !`);
      }

      // 2. Piège au centre ou en diagonale : tous détruits !
      for (const c of [center, ...diagonals]) {
        const tIdx = state.traps.findIndex((t) => t.row === c.row && t.col === c.col);
        if (tIdx !== -1) {
          state.traps.splice(tIdx, 1);
          pushLog(state, piece.owner, 'combat', `Piège détruit par la bombe en ${coordToLabel(c.row, c.col)}.`);
        }
      }

      // 3. Pièce sur la case centrale (tir ami inclus)
      const centerPiece = getPieceAt(state.pieces, center.row, center.col);
      if (centerPiece) {
        if (centerPiece.protectedOwnerTurns > 0) {
          centerPiece.protectedOwnerTurns = 0;
          triggerPendingCooldown(state, centerPiece.id, 'protect');
          pushLog(state, piece.owner, 'combat', `Impact central en ${coordToLabel(center.row, center.col)} : Protection brisée, la cible survit.`);
        } else {
          eliminatePiece(
            state,
            centerPiece.id,
            piece.owner,
            `Impact central en ${coordToLabel(center.row, center.col)} : pièce éliminée${centerPiece.owner === piece.owner ? ' (tir ami !)' : ''}.`,
          );
        }
      }

      // 4. Pièces sur les 4 diagonales (élimine Dummy, étourdit personnage non protégé, brise protection sans étourdir)
      for (const dCoord of diagonals) {
        const diagPiece = getPieceAt(state.pieces, dCoord.row, dCoord.col);
        if (!diagPiece) continue;
        if (diagPiece.protectedOwnerTurns > 0) {
          diagPiece.protectedOwnerTurns = 0;
          triggerPendingCooldown(state, diagPiece.id, 'protect');
          pushLog(
            state,
            piece.owner,
            'combat',
            `Explosion diagonale en ${coordToLabel(dCoord.row, dCoord.col)} : Protection brisée (cible non étourdie).`,
          );
        } else if (diagPiece.characterId === 'dummy') {
          eliminatePiece(
            state,
            diagPiece.id,
            piece.owner,
            `Explosion diagonale en ${coordToLabel(dCoord.row, dCoord.col)} : Dummy éliminé${diagPiece.owner === piece.owner ? ' (tir ami !)' : ''}.`,
          );
        } else {
          diagPiece.stunOwnerTurns = Math.max(diagPiece.stunOwnerTurns, 2);
          pushLog(
            state,
            piece.owner,
            'status',
            `Explosion diagonale en ${coordToLabel(dCoord.row, dCoord.col)} : pièce étourdie${diagPiece.owner === piece.owner ? ' (tir ami !)' : ''}.`,
          );
        }
      }

      finalizeAction(state, piece.owner);
      return state;
    }

    case 'resurrecteur': {
      piece.cooldownActions = 13; // 12 actions après celle-ci
      const capturedIdx = options?.capturedId
        ? state.captured.findIndex((c) => c.id === options.capturedId && c.owner === piece.owner)
        : state.captured.findIndex((c) => c.owner === piece.owner);

      if (
        capturedIdx !== -1 &&
        !getPieceAt(state.pieces, target.row, target.col) &&
        !getWallAt(state.walls, target.row, target.col)
      ) {
        const rec = state.captured.splice(capturedIdx, 1)[0]!;
        const revived = createPiece(
          `${rec.id}-rev-${state.totalActions}`,
          rec.characterId,
          piece.owner,
          target.row,
          target.col,
        );
        revived.resurrectDummyActions = 10; // 9 actions complètes après celle-ci
        state.pieces.push(revived);
        state.lastEffectCoords = [target];
        pushLog(
          state,
          piece.owner,
          'status',
          `Une pièce alliée est ressuscitée (masquée) en ${toLabel}. Elle deviendra un Dummy dans 9 actions. Compteur d’Ultime inchangé.`,
        );
        resolveTrapIfPresent(state, revived);
      }
      finalizeAction(state, piece.owner);
      return state;
    }

    case 'assassin': {
      piece.cooldownActions = 6; // 5 actions après celle-ci
      piece.revealOwnerTurns = Math.max(piece.revealOwnerTurns, 2); // Reste à découvert (2 tours dans la démo)
      const prov = applyProvocationIfNeeded(state, piece, target, 1);
      if (prov.cancelled) {
        finalizeAction(state, piece.owner);
        return state;
      }
      const victim = getPieceAt(state.pieces, prov.finalTarget.row, prov.finalTarget.col);
      state.lastEffectCoords = [prov.finalTarget];
      if (victim && victim.owner !== piece.owner && victim.revealOwnerTurns > 0) {
        if (victim.protectedOwnerTurns > 0) {
          victim.protectedOwnerTurns = 0;
          triggerPendingCooldown(state, victim.id, 'protect');
          pushLog(state, piece.owner, 'combat', `Exécution sur ${coordToLabel(victim.row, victim.col)} : Protection détruite, la cible survit. Le Ninja est à découvert.`);
        } else {
          eliminatePiece(
            state,
            victim.id,
            piece.owner,
            `Exécution réussie sur ${victim.name} en ${coordToLabel(victim.row, victim.col)} ! Le Ninja reste à découvert.`,
          );
        }
      } else {
        pushLog(state, piece.owner, 'status', 'Exécution échouée (cible absente ou non démasquée) : tour et cooldown consommés.');
      }
      finalizeAction(state, piece.owner);
      return state;
    }

    case 'sniper': {
      piece.cooldownActions = 8; // 7 actions après celle-ci
      const prov = applyProvocationIfNeeded(state, piece, target, 9, true);
      if (prov.cancelled) {
        finalizeAction(state, piece.owner);
        return state;
      }
      const victim = getPieceAt(state.pieces, prov.finalTarget.row, prov.finalTarget.col);
      state.lastEffectCoords = [prov.finalTarget];
      if (
        victim &&
        victim.owner !== piece.owner &&
        victim.revealOwnerTurns > 0 &&
        !isLineBlockedByWall(piece, victim, state.walls)
      ) {
        if (victim.protectedOwnerTurns > 0) {
          victim.protectedOwnerTurns = 0;
          triggerPendingCooldown(state, victim.id, 'protect');
          pushLog(state, piece.owner, 'combat', `Tir de précision sur ${coordToLabel(victim.row, victim.col)} : Protection brisée, la cible survit.`);
        } else {
          eliminatePiece(
            state,
            victim.id,
            piece.owner,
            `Tir de précision réussi : ${victim.name} éliminé en ${coordToLabel(victim.row, victim.col)} !`,
          );
        }
      } else {
        pushLog(state, piece.owner, 'status', 'Tir de précision échoué (bloqué ou cible non démasquée) : tour et cooldown consommés.');
      }
      finalizeAction(state, piece.owner);
      return state;
    }

    case 'phantom': {
      piece.cooldownActions = 7; // 6 actions démo
      const prov = applyProvocationIfNeeded(state, piece, target, 1);
      if (prov.cancelled) {
        finalizeAction(state, piece.owner);
        return state;
      }
      const victim = getPieceAt(state.pieces, prov.finalTarget.row, prov.finalTarget.col);
      state.lastEffectCoords = [prov.finalTarget];
      if (victim && victim.owner !== piece.owner) {
        if (victim.protectedOwnerTurns > 0) {
          victim.protectedOwnerTurns = 0;
          triggerPendingCooldown(state, victim.id, 'protect');
          pushLog(state, piece.owner, 'status', `Étourdissement bloqué par la Protection en ${coordToLabel(victim.row, victim.col)}.`);
        } else {
          victim.stunOwnerTurns = 2;
          pushLog(state, piece.owner, 'status', `Pièce en ${coordToLabel(victim.row, victim.col)} étourdie pendant 2 tours de son propriétaire.`);
        }
      }
      finalizeAction(state, piece.owner);
      return state;
    }

    case 'gardien': {
      const ally = getPieceAt(state.pieces, target.row, target.col);
      if (ally && ally.owner === piece.owner && ally.protectedOwnerTurns === 0) {
        ally.protectedOwnerTurns = 3;
        piece.pendingCooldownAfterEffect = {
          targetPieceId: ally.id,
          effectType: 'protect',
          cooldownDuration: 7,
        };
        state.lastEffectCoords = [target];
        pushLog(
          state,
          piece.owner,
          'status',
          `Protection appliquée sur ${toLabel} pour 3 tours (emplacement visible, identité masquée). CD 7 actions après disparition.`,
        );
      }
      finalizeAction(state, piece.owner);
      return state;
    }

    case 'piegeur': {
      piece.cooldownActions = 6; // 5 actions démo
      if (
        !getPieceAt(state.pieces, target.row, target.col) &&
        !getWallAt(state.walls, target.row, target.col) &&
        !getTrapAt(state.traps, target.row, target.col)
      ) {
        state.traps.push({
          id: `trap-${state.totalActions}-${target.row}-${target.col}`,
          row: target.row,
          col: target.col,
          owner: piece.owner,
        });
        state.lastEffectCoords = [target];
        pushLog(state, piece.owner, 'status', `Piège visible posé en ${toLabel} (déclenchable par alliés et ennemis).`);
      }
      finalizeAction(state, piece.owner);
      return state;
    }

    case 'illusionniste': {
      const ally = getPieceAt(state.pieces, target.row, target.col);
      if (ally && ally.owner === piece.owner && ally.id !== piece.id) {
        piece.imitation = {
          copiedCharacterId: ally.characterId,
          copiedName: ally.name,
          remainingOwnerTurns: 5,
        };
        piece.pendingCooldownAfterEffect = {
          targetPieceId: piece.id,
          effectType: 'imitate',
          cooldownDuration: 6,
        };
        state.lastEffectCoords = [target];
        // Annonce particulière de l'Illusionniste : ne révèle PAS sa propre case !
        pushLog(
          state,
          piece.owner,
          'announcement',
          `${sideLabel} annonce : « Imitation — j’imite le pion en ${toLabel} pendant 5 tours » (position de l’Illusionniste non révélée).`,
        );
      }
      finalizeAction(state, piece.owner);
      return state;
    }

    case 'saboteur': {
      piece.cooldownActions = 8; // 7 actions après celle-ci
      const prov = applyProvocationIfNeeded(state, piece, target, 1);
      if (prov.cancelled) {
        finalizeAction(state, piece.owner);
        return state;
      }
      const victim = getPieceAt(state.pieces, prov.finalTarget.row, prov.finalTarget.col);
      state.lastEffectCoords = [prov.finalTarget];
      if (victim && victim.owner !== piece.owner && victim.sabotageActions === 0) {
        if (victim.protectedOwnerTurns > 0) {
          victim.protectedOwnerTurns = 0;
          triggerPendingCooldown(state, victim.id, 'protect');
          pushLog(state, piece.owner, 'status', `Sabotage annulé par la Protection en ${coordToLabel(victim.row, victim.col)} (Protection brisée).`);
        } else {
          victim.sabotageActions = 4; // 3 actions complètes après celle-ci
          pushLog(state, piece.owner, 'status', `Pièce en ${coordToLabel(victim.row, victim.col)} sabotée pendant 3 actions (capacités activables & Ultimes bloqués).`);
        }
      }
      finalizeAction(state, piece.owner);
      return state;
    }

    case 'bodybuilder': {
      piece.cooldownActions = 6; // 5 actions démo
      const ally = options?.allyPieceId
        ? state.pieces.find((p) => p.id === options.allyPieceId && p.owner === piece.owner)
        : undefined;
      if (
        ally &&
        !getPieceAt(state.pieces, target.row, target.col) &&
        !getWallAt(state.walls, target.row, target.col)
      ) {
        const allyFrom = coordToLabel(ally.row, ally.col);
        ally.row = target.row;
        ally.col = target.col;
        state.lastEffectCoords = [target];
        pushLog(
          state,
          piece.owner,
          'status',
          `Lancer du Bodybuilder : l’allié en ${allyFrom} est projeté en ${toLabel} (effets et cache conservés).`,
        );
        resolveTrapIfPresent(state, ally);
      }
      finalizeAction(state, piece.owner);
      return state;
    }

    case 'escanor': {
      piece.cooldownActions = 6; // 5 actions démo
      const dir = piece.owner === 'player1' ? -1 : 1;
      const cells = [
        { row: piece.row + dir, col: piece.col },
        { row: piece.row + dir * 2, col: piece.col },
      ].filter((c) => inBounds(c.row, c.col));

      state.lastEffectCoords = cells;
      let hitSomething = false;
      for (const c of cells) {
        const tIdx = state.traps.findIndex((t) => t.row === c.row && t.col === c.col);
        if (tIdx !== -1) {
          state.traps.splice(tIdx, 1);
          hitSomething = true;
          pushLog(state, piece.owner, 'combat', `Double frappe d’Escanor détruit le piège en ${coordToLabel(c.row, c.col)}.`);
        }
        const enemy = getPieceAt(state.pieces, c.row, c.col);
        if (enemy && enemy.owner !== piece.owner) {
          hitSomething = true;
          if (enemy.protectedOwnerTurns > 0) {
            enemy.protectedOwnerTurns = 0;
            triggerPendingCooldown(state, enemy.id, 'protect');
            pushLog(state, piece.owner, 'combat', `Double frappe en ${coordToLabel(c.row, c.col)} : Protection brisée, cible sauve.`);
          } else {
            eliminatePiece(state, enemy.id, piece.owner, `Double frappe d’Escanor élimine la pièce en ${coordToLabel(c.row, c.col)} !`);
          }
        }
      }
      if (!hitSomething) {
        pushLog(state, piece.owner, 'status', 'Double frappe dans le vide : tour et cooldown consommés.');
      }
      finalizeAction(state, piece.owner);
      return state;
    }

    case 'provocateur': {
      piece.singleUseSpent = true;
      piece.revealOwnerTurns = 2; // Démasqué (2 tours dans la démo)
      state.provocation = {
        provocateurId: piece.id,
        owner: piece.owner,
        targetSide: getOpponent(piece.owner),
      };
      state.lastEffectCoords = [{ row: piece.row, col: piece.col }];
      pushLog(
        state,
        piece.owner,
        'status',
        `Provocation active en ${fromLabel} (usage unique) : le Provocateur est démasqué et détourne les capacités offensives au prochain tour adverse.`,
      );
      finalizeAction(state, piece.owner);
      return state;
    }

    case 'flash': {
      piece.cooldownActions = 6; // 5 actions démo
      const legal = getLegalMoves(state, piece);
      if (legal.some((c) => c.row === target.row && c.col === target.col)) {
        const occupant = getPieceAt(state.pieces, target.row, target.col);
        if (occupant && occupant.owner !== piece.owner) {
          if (occupant.protectedOwnerTurns > 0) {
            occupant.protectedOwnerTurns = 0;
            triggerPendingCooldown(state, occupant.id, 'protect');
            pushLog(state, piece.owner, 'combat', `Mouvement rapide vers ${toLabel} : Protection brisée ! Flash obtient une 2e action.`);
            finalizeAction(state, piece.owner, piece.id);
            return state;
          }
          eliminatePiece(state, occupant.id, piece.owner, `Mouvement rapide : capture en ${toLabel} ! Flash obtient une 2e action.`);
        } else {
          pushLog(state, piece.owner, 'move', `Mouvement rapide ${fromLabel} → ${toLabel} : Flash obtient une 2e action ce tour !`);
        }
        piece.row = target.row;
        piece.col = target.col;
        state.lastEffectCoords = [target];
        resolveTrapIfPresent(state, piece);
        // Si Flash est étourdi par un piège, il perd son action bonus
        finalizeAction(state, piece.owner, piece.stunOwnerTurns > 0 ? null : piece.id);
        return state;
      }
      finalizeAction(state, piece.owner);
      return state;
    }

    case 'dummy':
      return prevState;
  }
}

/** Exécute un Ultime (Builder : Maison, ou Assassin / Ninja : Shuriken à distance). */
export function executeUltimate(
  prevState: DemoGameState,
  pieceId: string,
  target: Coord,
): DemoGameState {
  const state = cloneState(prevState);
  const piece = state.pieces.find((p) => p.id === pieceId);
  if (!piece || piece.owner !== state.turn || state.winner) return prevState;
  if (!canUseUltimate(state, piece).allowed) return prevState;

  const sideLabel = piece.owner === 'player1' ? 'Joueur 1' : 'Joueur 2';
  const fromLabel = coordToLabel(piece.row, piece.col);
  const toLabel = coordToLabel(target.row, target.col);

  // Réinitialisation de la jauge collective et palier suivant +1 (5 → 6 → 7…)
  state.gauges[piece.owner].captures = 0;
  state.gauges[piece.owner].ultimatesUsed += 1;
  piece.recentlyAnnounced = true;

  if (piece.characterId === 'builder') {
    const wallCoords = getMaisonWallCoords(target, state);
    for (const wc of wallCoords) {
      state.walls.push({
        id: `maison-${state.totalActions}-${wc.row}-${wc.col}`,
        row: wc.row,
        col: wc.col,
        owner: piece.owner,
        kind: 'maison',
        remainingActions: 8, // 7 actions complètes après celle-ci
      });
    }
    state.lastEffectCoords = [target, ...wallCoords];
    pushLog(
      state,
      piece.owner,
      'ultimate',
      `${sideLabel} déclenche l’Ultime Maison (${fromLabel}) autour de ${toLabel} : ${wallCoords.length} murs dressés pour 7 actions ! Prochain seuil : ${getUltimateThreshold(state.gauges[piece.owner])} captures.`,
    );
    finalizeAction(state, piece.owner);
    return state;
  }

  if (piece.characterId === 'assassin') {
    piece.revealOwnerTurns = Math.max(piece.revealOwnerTurns, 2); // Ninja à découvert
    const prov = applyProvocationIfNeeded(state, piece, target, 5);
    if (prov.cancelled) {
      finalizeAction(state, piece.owner);
      return state;
    }
    const victim = getPieceAt(state.pieces, prov.finalTarget.row, prov.finalTarget.col);
    state.lastEffectCoords = [prov.finalTarget];
    pushLog(
      state,
      piece.owner,
      'ultimate',
      `${sideLabel} déclenche l’Ultime Shuriken à distance (${fromLabel}) sur ${coordToLabel(prov.finalTarget.row, prov.finalTarget.col)} !`,
    );
    if (victim && victim.owner !== piece.owner) {
      if (victim.protectedOwnerTurns > 0) {
        victim.protectedOwnerTurns = 0;
        triggerPendingCooldown(state, victim.id, 'protect');
        pushLog(state, piece.owner, 'combat', `Ultime Shuriken bloqué par la Protection en ${coordToLabel(victim.row, victim.col)} (Protection brisée, cible sauve).`);
      } else {
        eliminatePiece(
          state,
          victim.id,
          piece.owner,
          `Ultime Shuriken : pièce en ${coordToLabel(victim.row, victim.col)} éliminée (même masquée) !`,
        );
      }
    }
    finalizeAction(state, piece.owner);
    return state;
  }

  return prevState;
}

/** Indique si le joueur actif dispose d'au moins un déplacement, une capacité ou un Ultime légal. */
export function hasAnyLegalAction(state: DemoGameState, side: PlayerSide): boolean {
  if (state.winner) return false;
  const pieces = state.pieces.filter((p) => p.owner === side);
  for (const p of pieces) {
    if (getLegalMoves(state, p).length > 0) return true;
    if (canUseAbility(state, p).allowed && getAbilityTargets(state, p).length > 0) return true;
    if (canUseUltimate(state, p).allowed && getUltimateTargets(state, p).length > 0) return true;
  }
  return false;
}

/** Avance le tour uniquement lorsque toutes les pièces d'un camp sont étourdies/bloquées (évite tout blocage). */
export function skipStunnedTurn(prevState: DemoGameState): DemoGameState {
  if (prevState.winner) return prevState;
  const state = cloneState(prevState);
  const sideLabel = state.turn === 'player1' ? 'Joueur 1' : 'Joueur 2';
  pushLog(
    state,
    'system',
    'status',
    `${sideLabel} n’a aucune action légale disponible (pièces étourdies ou bloquées) : le tour avance.`,
  );
  finalizeAction(state, state.turn);
  return state;
}

/** IA tactique pour Joueur 2 en mode Solo : privilégie captures, Ultimes, combos Révélation/Sniper/Assassin, Bombes, Protections et avancée. */
export function runAiTurn(state: DemoGameState): DemoGameState {
  if (state.winner || state.turn !== 'player2') return state;

  const aiPieces = state.pieces.filter((p) => p.owner === 'player2' && p.stunOwnerTurns === 0);
  const enemies = state.pieces.filter((p) => p.owner === 'player1');
  if (enemies.length === 0) return state;
  if (aiPieces.length === 0) return skipStunnedTurn(state);

  // 1. Déclencher l'Ultime Shuriken s'il est prêt
  const assassin = aiPieces.find((p) => p.characterId === 'assassin');
  if (assassin && canUseUltimate(state, assassin).allowed) {
    const ultTargets = getUltimateTargets(state, assassin);
    if (ultTargets.length > 0) {
      const target = ultTargets.find((t) => {
        const occ = getPieceAt(state.pieces, t.row, t.col);
        return occ && occ.protectedOwnerTurns === 0;
      }) ?? ultTargets[0]!;
      return executeUltimate(state, assassin.id, target);
    }
  }

  // 2. Sniper / Assassin sur cible physiquement démasquée
  for (const killerId of ['sniper', 'assassin'] as const) {
    const killer = aiPieces.find((p) => p.characterId === killerId);
    if (killer && canUseAbility(state, killer).allowed) {
      const targets = getAbilityTargets(state, killer);
      if (targets.length > 0) {
        return executeAbility(state, killer.id, targets[0]!);
      }
    }
  }

  // 3. Bombardier si une bombe touche au moins 1 ennemi sans toucher un allié au centre
  const bombardier = aiPieces.find((p) => p.characterId === 'bombardier');
  if (bombardier && canUseAbility(state, bombardier).allowed) {
    const bombTargets = getAbilityTargets(state, bombardier);
    let bestBomb: { coord: Coord; score: number } | null = null;
    for (const c of bombTargets) {
      const { diagonals } = getBombAreaCoords(c);
      let score = 0;
      const centerP = getPieceAt(state.pieces, c.row, c.col);
      if (centerP) {
        score += centerP.owner === 'player1' ? 12 : -20;
      }
      for (const d of diagonals) {
        const dp = getPieceAt(state.pieces, d.row, d.col);
        if (dp) {
          score += dp.owner === 'player1' ? (dp.characterId === 'dummy' ? 7 : 5) : -8;
        }
      }
      if (score >= 10 && (!bestBomb || score > bestBomb.score)) {
        bestBomb = { coord: c, score };
      }
    }
    if (bestBomb) {
      return executeAbility(state, bombardier.id, bestBomb.coord);
    }
  }

  // 4. Capture directe par déplacement (priorité aux cibles non protégées)
  const captureMoves: Array<{ piece: DemoPiece; target: Coord; score: number }> = [];
  for (const p of aiPieces) {
    for (const m of getLegalMoves(state, p)) {
      const occ = getPieceAt(state.pieces, m.row, m.col);
      if (occ && occ.owner === 'player1') {
        captureMoves.push({
          piece: p,
          target: m,
          score: occ.protectedOwnerTurns > 0 ? 5 : 15,
        });
      }
    }
  }
  if (captureMoves.length > 0) {
    captureMoves.sort((a, b) => b.score - a.score);
    const pick = captureMoves[0]!;
    return executeMove(state, pick.piece.id, pick.target);
  }

  // 5. Capacités tactiques utiles (Résurrecteur, Révélateur, Saboteur, Phantom Stun, Gardien, Builder, Piégeur)
  const resurrecteur = aiPieces.find((p) => p.characterId === 'resurrecteur');
  if (resurrecteur && canUseAbility(state, resurrecteur).allowed) {
    const spots = getAbilityTargets(state, resurrecteur);
    if (spots.length > 0) {
      return executeAbility(state, resurrecteur.id, spots[0]!);
    }
  }

  const revelateur = aiPieces.find((p) => p.characterId === 'revelateur');
  if (revelateur && canUseAbility(state, revelateur).allowed) {
    const targets = getAbilityTargets(state, revelateur);
    if (targets.length > 0) {
      return executeAbility(state, revelateur.id, targets[0]!);
    }
  }

  const saboteur = aiPieces.find((p) => p.characterId === 'saboteur');
  if (saboteur && canUseAbility(state, saboteur).allowed) {
    const targets = getAbilityTargets(state, saboteur);
    if (targets.length > 0) {
      return executeAbility(state, saboteur.id, targets[0]!);
    }
  }

  const phantom = aiPieces.find((p) => p.characterId === 'phantom');
  if (phantom && canUseAbility(state, phantom).allowed) {
    const targets = getAbilityTargets(state, phantom);
    if (targets.length > 0) {
      return executeAbility(state, phantom.id, targets[0]!);
    }
  }

  const gardien = aiPieces.find((p) => p.characterId === 'gardien');
  if (gardien && canUseAbility(state, gardien).allowed && Math.random() < 0.45) {
    const allies = getAbilityTargets(state, gardien);
    if (allies.length > 0) {
      return executeAbility(state, gardien.id, allies[Math.floor(Math.random() * allies.length)]!);
    }
  }

  const builder = aiPieces.find((p) => p.characterId === 'builder');
  if (builder && canUseUltimate(state, builder).allowed) {
    const allies = getUltimateTargets(state, builder);
    if (allies.length > 0) {
      return executeUltimate(state, builder.id, allies[0]!);
    }
  }
  if (builder && canUseAbility(state, builder).allowed && Math.random() < 0.35) {
    const spots = getAbilityTargets(state, builder).filter((c) => c.row >= builder.row);
    if (spots.length > 0) {
      return executeAbility(state, builder.id, spots[0]!);
    }
  }

  const piegeur = aiPieces.find((p) => p.characterId === 'piegeur');
  if (piegeur && canUseAbility(state, piegeur).allowed && Math.random() < 0.4) {
    const spots = getAbilityTargets(state, piegeur).filter((c) => c.row > piegeur.row);
    if (spots.length > 0) {
      return executeAbility(state, piegeur.id, spots[0]!);
    }
  }

  // 6. Avancer vers l'ennemi le plus proche (en évitant les pièges visibles)
  let bestMove: { piece: DemoPiece; target: Coord; score: number } | null = null;
  for (const p of aiPieces) {
    for (const m of getLegalMoves(state, p)) {
      if (getTrapAt(state.traps, m.row, m.col)) continue;
      let minDist = 99;
      for (const e of enemies) {
        minDist = Math.min(minDist, chebyshev(m, e));
      }
      // Bonus d'avancée vers le bas + légère variété
      const score = (10 - minDist) * 2 + (m.row - p.row) + Math.random() * 1.4;
      if (!bestMove || score > bestMove.score) {
        bestMove = { piece: p, target: m, score };
      }
    }
  }

  if (bestMove) {
    return executeMove(state, bestMove.piece.id, bestMove.target);
  }

  // Fallback absolu (même si seul mouvement passe sur un piège)
  for (const p of aiPieces) {
    const moves = getLegalMoves(state, p);
    if (moves.length > 0) {
      return executeMove(state, p.id, moves[0]!);
    }
  }

  return skipStunnedTurn(state);
}
