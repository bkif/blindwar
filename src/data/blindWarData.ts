export type CharacterStatus = 'established' | 'concept';

export type AccentTone = 'amber' | 'cyan' | 'crimson' | 'neutral';

export type CharacterId =
  | 'revelateur'
  | 'builder'
  | 'bombardier'
  | 'phantom'
  | 'gardien'
  | 'saboteur'
  | 'bodybuilder'
  | 'provocateur'
  | 'dummy'
  | 'flash'
  | 'escanor'
  | 'assassin'
  | 'sniper'
  | 'piegeur'
  | 'illusionniste'
  | 'resurrecteur';

export interface CharacterSpec {
  id: CharacterId;
  name: string;
  role: string;
  status: CharacterStatus;
  accent: AccentTone;
  summary: string;
  establishedMechanics: string[];
  openQuestions: string[];
  armyLimitNote?: string;
}

export interface RuleCard {
  id: string;
  number: string;
  category: string;
  title: string;
  summary: string;
  details: string[];
  accent: AccentTone;
}

export type PlayerSide = 'player1' | 'player2';
export type PerspectiveMode = 'player1' | 'player2' | 'spectator';

export type CellHighlightType =
  | 'deploy-p1'
  | 'deploy-p2'
  | 'reveal-zone'
  | 'wall'
  | 'phantom-path'
  | 'bomb-center'
  | 'bomb-diagonal'
  | 'bomb-safe'
  | 'provoke-source'
  | 'provoke-redirect';

export interface BoardCellHighlight {
  row: number; // 0..8 (0 = ligne 9 en haut, 8 = ligne 1 en bas)
  col: number; // 0..8 (0 = colonne A, 8 = colonne I)
  type: CellHighlightType;
  label?: string;
}

export interface BoardPiece {
  id: string;
  characterId: CharacterId;
  characterName: string;
  owner: PlayerSide;
  row: number;
  col: number;
  /** Retrait physique temporaire (ex: Révélateur 2 tours) ou permanent (ex: Provocateur). */
  physicallyRevealed?: boolean;
  revealReason?: string;
  /** Pièce ayant récemment fait une annonce verbale (cache toujours en place !). */
  verballyAnnounced?: boolean;
  announcementNote?: string;
}

export interface BoardScenario {
  id: 'deployment' | 'reveal' | 'wall-phantom' | 'bombardier' | 'provocateur';
  shortLabel: string;
  title: string;
  subtitle: string;
  defaultPerspective: PerspectiveMode;
  pieces: BoardPiece[];
  highlights: BoardCellHighlight[];
  verbalAnnouncement?: {
    speaker: PlayerSide;
    text: string;
    maskRemainsOn: boolean;
  };
  commentary: {
    whatHappened: string;
    whatIsHidden: string;
    whatToMemorize: string;
  };
}

export interface TrailerSequence {
  id: string;
  index: string;
  timecode: string;
  title: string;
  visualDirection: string;
  audioCue: string;
  voiceover: string;
}

export const BOARD_SIZE = 9;
export const BOARD_COLUMNS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'] as const;
export const BOARD_ROWS = [9, 8, 7, 6, 5, 4, 3, 2, 1] as const;

export const GAME_TAGLINES = {
  primaryHook: "Connais-tu vraiment l'armée qui te fait face ?",
  secondary: [
    'Chaque pièce cache une identité. Chaque action peut la trahir.',
    'Observe. Déduis. Mémorise. Attaque.',
    'Sur le plateau, toutes les pièces ne sont pas ce qu’elles semblent être.',
  ],
} as const;

export const CORE_OVERVIEW_FACTS = [
  { label: 'Plateau', value: '9 × 9', detail: '81 cases tactiques' },
  { label: 'Armée secrète', value: '≤ 16 pièces', detail: 'Déployées sur 2 rangées' },
  { label: 'Condition de victoire', value: 'Capture totale', detail: 'Aucune pièce adverse restante' },
  { label: 'Seuil d’Ultime', value: '5 → 6 → 7…', detail: 'Jauge collective (+1 / ultime)' },
] as const;

export const RULE_PILLARS: RuleCard[] = [
  {
    id: 'army-composition',
    number: '01',
    category: 'Construction & Déploiement',
    title: 'Armée secrète sur plateau 9 × 9',
    summary:
      'Avant le premier coup, chaque joueur compose son armée en secret et positionne ses pièces face masquée sur ses deux premières rangées.',
    details: [
      'Plateau strictement de 9 × 9 cases : aucun Roi, aucun échec et mat, aucun dé ni tirage aléatoire.',
      'Jusqu’à 16 pièces maximum par camp, placées librement sur les 2 premières lignes de départ.',
      'Maximum 1 exemplaire par personnage spécial, jusqu’à 3 Dummies (leurres) et 2 personnages distincts porteurs d’un Ultime.',
      'Victoire uniquement par élimination complète : il faut capturer toutes les pièces adverses.',
    ],
    accent: 'amber',
  },
  {
    id: 'turns-and-announcements',
    number: '02',
    category: 'Rythme & Information',
    title: 'Une action par tour et annonce verbale',
    summary:
      'Les joueurs alternent à raison d’une action unique par tour. Agir expose une information, mais le cache physique reste en place.',
    details: [
      '1 action obligatoire par tour : impossible de passer son tour volontairement (exception identifiée : Flash).',
      'Annonce verbale obligatoire lors d’une capacité : annoncer la capacité, le personnage et la cible sans retirer le cache physique.',
      'Pénalité d’échec : une action échouée consomme le tour et déclenche quand même le délai de récupération (cooldown).',
      'La mémoire devient une arme : une pièce qui a parlé et s’est déplacée reste visuellement identique aux autres.',
    ],
    accent: 'cyan',
  },
  {
    id: 'counters-and-ultimates',
    number: '03',
    category: 'Tempo & Jauge collective',
    title: 'Compteurs stricts et seuils d’Ultime',
    summary:
      'Les durées et délais suivent des horloges distinctes, tandis que les captures alimentent une jauge d’Ultime partagée par toute l’armée.',
    details: [
      'Les délais de récupération (cooldowns) se comptent en actions totales du joueur.',
      'Les durées d’effets (révélation, entrave, etc.) se comptent en tours du propriétaire de la pièce affectée.',
      'Jauge d’Ultime collective : 5 captures pour le 1er Ultime, puis réinitialisation et +1 au seuil suivant (5 → 6 → 7…).',
      'La capture d’un porteur d’Ultime n’affecte pas la jauge collective ; en revanche, un étourdissement (Stun) ou le Saboteur peuvent bloquer son déclenchement.',
    ],
    accent: 'crimson',
  },
];

export const CHARACTERS: CharacterSpec[] = [
  // --- 11 PERSONNAGES AUX MÉCANIQUES ÉTABLIES ---
  {
    id: 'revelateur',
    name: 'Révélateur',
    role: 'Information & Révélation',
    status: 'established',
    accent: 'cyan',
    summary:
      'Perce le brouillard visuel du plateau en retirant physiquement les caches adverses dans une zone carrée de 3 × 3.',
    establishedMechanics: [
      'Retire physiquement le cache des pièces ennemies présentes dans une zone 3 × 3.',
      'La révélation dure 2 tours, comptés en tours du propriétaire affecté.',
      'Se distingue de l’annonce verbale : l’identité devient directement lisible sur le plateau sans effort de mémorisation.',
    ],
    openQuestions: [
      'Portée exacte de ciblage de la zone 3 × 3.',
      'Délai de récupération (en actions du joueur) à équilibrer en playtest.',
    ],
  },
  {
    id: 'builder',
    name: 'Builder',
    role: 'Contrôle de terrain',
    status: 'established',
    accent: 'amber',
    summary:
      'Redessine la géométrie du 9 × 9 en érigeant des murs bloquants et prépare un Ultime axé sur une structure de « maison ».',
    establishedMechanics: [
      'Érige un mur sur le plateau pour bloquer des passages et cloisonner les lignes d’approche.',
      'Ses murs arrêtent la progression classique mais peuvent être traversés passivement par le Phantom.',
      'Possède un concept d’Ultime autour d’une maison / fortification.',
    ],
    openQuestions: [
      'Nombre maximal de murs simultanés, durée et conditions de destruction.',
      'Fonctionnement détaillé et effet exact de l’Ultime « maison ».',
      'Délai de récupération et portée de construction.',
    ],
  },
  {
    id: 'bombardier',
    name: 'Bombardier',
    role: 'Frappe de zone en X',
    status: 'established',
    accent: 'crimson',
    summary:
      'Déclenche une frappe géométrique en forme de X avec un impact renforcé sur la case centrale et un effet moindre sur les quatre diagonales adjacentes.',
    establishedMechanics: [
      'Frappe une zone en X composée d’une case centrale et des 4 cases diagonales immédiatement adjacentes.',
      'L’impact au centre est plus puissant que sur les 4 diagonales.',
      'Les 4 cases orthogonales autour du centre sont totalement épargnées par le motif en X.',
    ],
    openQuestions: [
      'Portées minimale et maximale exactes de tir.',
      'Différence mécanique précise entre l’impact central et l’impact diagonal.',
      'Délai de récupération.',
    ],
  },
  {
    id: 'phantom',
    name: 'Phantom',
    role: 'Infiltration & Traversée',
    status: 'established',
    accent: 'cyan',
    summary:
      'Ignore les obstacles bâtis en traversant passivement les murs, ouvrant des angles d’attaque inattendus.',
    establishedMechanics: [
      'Capacité passive lui permettant de traverser les murs (notamment ceux posés par le Builder).',
      'Brise les lignes défensives conçues pour verrouiller un couloir du plateau 9 × 9.',
    ],
    openQuestions: [
      'Amplitude exacte de déplacement et règles d’arrêt derrière un mur.',
      'Éventuelle capacité active secondaire ou interaction avec d’autres structures.',
    ],
  },
  {
    id: 'gardien',
    name: 'Gardien',
    role: 'Protection & Défense',
    status: 'established',
    accent: 'cyan',
    summary:
      'Pièce défensive dédiée à la sauvegarde d’alliés clés et à la sécurisation d’une position critique face à la pression adverse.',
    establishedMechanics: [
      'Rôle défensif établi dans le noyau du roster pour encaisser ou prévenir une menace dirigée contre une pièce alliée.',
      'Contraint l’adversaire à identifier son positionnement avant de lancer une offensive décisive.',
    ],
    openQuestions: [
      'Mécanisme exact de protection (zone adjacente, cible unique ou interception).',
      'Durée de protection (en tours du propriétaire) et délai de récupération.',
    ],
  },
  {
    id: 'saboteur',
    name: 'Saboteur',
    role: 'Perturbation & Neutralisation',
    status: 'established',
    accent: 'crimson',
    summary:
      'Cible les ressources tactiques adverses et peut verrouiller le déclenchement d’un Ultime au moment critique.',
    establishedMechanics: [
      'Perturbe les capacités adverses et bloque l’activation d’un Ultime (au même titre qu’un effet de Stun).',
      'Menace directement la rentabilité de la jauge d’Ultime collective adverse.',
    ],
    openQuestions: [
      'Portée exacte et cible (pièce unique ou zone).',
      'Durée exacte de l’entrave (en tours du propriétaire affecté) et délai de récupération.',
    ],
  },
  {
    id: 'bodybuilder',
    name: 'Bodybuilder',
    role: 'Pression & Impact',
    status: 'established',
    accent: 'amber',
    summary:
      'Unité d’impact pensée pour imposer un rapport de force physique et déplacer l’équilibre tactique au cœur du plateau.',
    establishedMechanics: [
      'Personnage établi orienté vers l’impact direct et la contestation de terrain à courte distance.',
      'Force l’adversaire à respecter son périmètre dès que sa présence est suspectée.',
    ],
    openQuestions: [
      'Portée minimale et maximale exacte de sa capacité.',
      'Effet précis d’impact ou de déplacement forcé et délai de récupération.',
    ],
  },
  {
    id: 'provocateur',
    name: 'Provocateur',
    role: 'Révélation volontaire & Redirection',
    status: 'established',
    accent: 'crimson',
    summary:
      'Sacrifie définitivement son anonymat en retirant son propre cache physique afin de détourner vers lui les capacités offensives adverses.',
    establishedMechanics: [
      'Retire définitivement son propre cache physique : son identité reste visible pour l’adversaire jusqu’à la fin de la partie.',
      'Détourne les capacités offensives adverses vers sa position pour protéger les pièces restées masquées.',
      'Incarne le compromis central du jeu entre information révélée et contrôle tactique.',
    ],
    openQuestions: [
      'Portée ou périmètre exact de la redirection offensive.',
      'Interactions précises avec les frappes de zone (comme le motif en X du Bombardier).',
    ],
  },
  {
    id: 'dummy',
    name: 'Dummy',
    role: 'Leurre & Dissimulation',
    status: 'established',
    accent: 'neutral',
    armyLimitNote: 'Jusqu’à 3 exemplaires par armée',
    summary:
      'Pièce leurre visuellement indiscernable d’un personnage spécial tant que son cache reste en place, idéale pour absorber l’attention ennemie.',
    establishedMechanics: [
      'Seule pièce autorisée jusqu’à 3 exemplaires dans une même armée (contre 1 exemplaire max pour chaque personnage spécial).',
      'Participe pleinement au bluff de déploiement sur les deux premières rangées et à la surcharge mentale adverse.',
      'Compte comme une pièce de l’armée à capturer pour la victoire totale.',
    ],
    openQuestions: [
      'Règles définitives de mobilité de base et d’éventuelle réaction lors de sa capture.',
    ],
  },
  {
    id: 'flash',
    name: 'Flash',
    role: 'Tempo & Accélération',
    status: 'established',
    accent: 'amber',
    summary:
      'Brise le tempo régulier d’une action unique par tour en introduisant l’exception officielle de rythme dans le système de Blind War.',
    establishedMechanics: [
      'Constitue l’exception établie à la règle stricte d’une seule action par tour.',
      'Permet de surprendre l’adversaire sur le timing d’un déplacement ou d’une capture.',
    ],
    openQuestions: [
      'Conditions exactes d’enchaînement d’actions et restrictions de combinaison.',
      'Délai de récupération (en actions du joueur).',
    ],
  },
  {
    id: 'escanor',
    name: 'Escanor',
    role: 'Menace croissante',
    status: 'established',
    accent: 'amber',
    summary:
      'Personnage établi conçu autour d’une présence dominante qui pèse sur le tempo de la partie et exige une réponse coordonnée.',
    establishedMechanics: [
      'Membre identifié du noyau des 11 personnages aux orientations mécaniques posées.',
      'Pense le rapport de force dans la durée plutôt que sur un seul échange isolé.',
    ],
    openQuestions: [
      'Conditions exactes de montée ou variation de puissance au fil des tours.',
      'Statut éventuel de porteur d’Ultime et délai de récupération.',
    ],
  },

  // --- 5 PERSONNAGES CONCEPTS EN COURS ---
  {
    id: 'assassin',
    name: 'Assassin',
    role: 'Élimination ciblée',
    status: 'concept',
    accent: 'crimson',
    summary:
      'Concept en cours de finalisation autour d’une exécution chirurgicale exploitant l’effet de surprise et les pièces isolées.',
    establishedMechanics: [
      'Positionné comme archétype d’élimination ponctuelle tirant profit de l’identité cachée.',
    ],
    openQuestions: [
      'Condition précise de capture ou de déclenchement.',
      'Mobilité spécifique, portée et délai de récupération entièrement à définir.',
      'Impact sur le cache physique après exécution.',
    ],
  },
  {
    id: 'sniper',
    name: 'Sniper',
    role: 'Pression à longue portée',
    status: 'concept',
    accent: 'cyan',
    summary:
      'Concept en cours de finalisation destiné à exercer une menace sur de longues lignes du plateau 9 × 9.',
    establishedMechanics: [
      'Pensé pour valoriser les axes ouverts et la lecture de la géométrie du plateau.',
    ],
    openQuestions: [
      'Portée minimale et maximale non encore arrêtées.',
      'Règles de ligne de vue et blocage par les murs du Builder ou les autres pièces.',
      'Délai de récupération et coût d’action.',
    ],
  },
  {
    id: 'piegeur',
    name: 'Piégeur',
    role: 'Contrôle dissimulé',
    status: 'concept',
    accent: 'amber',
    summary:
      'Concept en cours de finalisation ajoutant des menaces cachées sur les cases du plateau pour punir les déplacements imprudents.',
    establishedMechanics: [
      'Prolonge la philosophie d’information cachée de Blind War jusqu’au terrain lui-même.',
    ],
    openQuestions: [
      'Nombre de pièges simultanés et modalités de déclenchement.',
      'Visibilité face au Révélateur et protocole d’annonce verbale lors de la pose.',
    ],
  },
  {
    id: 'illusionniste',
    name: 'Illusionniste',
    role: 'Tromperie & Perception',
    status: 'concept',
    accent: 'cyan',
    summary:
      'Concept en cours de finalisation dédié à la manipulation de la mémoire adverse et au brouillage de la position réelle des pièces.',
    establishedMechanics: [
      'Axé sur la désinformation tactique et l’incertitude autour des identités déjà déduites.',
    ],
    openQuestions: [
      'Mécanique exacte (permutation, leurre temporaire ou brouillage) non finalisée.',
      'Articulation précise avec l’obligation d’annonce verbale sincère.',
    ],
  },
  {
    id: 'resurrecteur',
    name: 'Résurrecteur',
    role: 'Retour en jeu',
    status: 'concept',
    accent: 'amber',
    summary:
      'Concept en cours de finalisation capable de ramener une pièce capturée sur le plateau, modifiant la course à l’élimination totale.',
    establishedMechanics: [
      'Interagit directement avec la condition de victoire par capture de toutes les pièces adverses.',
    ],
    openQuestions: [
      'Conditions d’activation (capacité classique ou Ultime lié à la jauge collective).',
      'Case de réapparition et état du cache physique (masqué ou révélé) lors du retour.',
    ],
  },
];

export const BOARD_SCENARIOS: BoardScenario[] = [
  {
    id: 'deployment',
    shortLabel: 'Déploiement',
    title: 'Déploiement initial secret (2 premières rangées)',
    subtitle:
      'Chaque camp place jusqu’à 16 pièces sur ses deux premières lignes. Changez de point de vue pour constater l’asymétrie visuelle immédiate.',
    defaultPerspective: 'player1',
    pieces: [
      // Joueur 2 (lignes 9 et 8 -> row 0 et 1)
      { id: 'p2-1', characterId: 'builder', characterName: 'Builder', owner: 'player2', row: 0, col: 1 },
      { id: 'p2-2', characterId: 'bombardier', characterName: 'Bombardier', owner: 'player2', row: 0, col: 3 },
      { id: 'p2-3', characterId: 'escanor', characterName: 'Escanor', owner: 'player2', row: 0, col: 4 },
      { id: 'p2-4', characterId: 'saboteur', characterName: 'Saboteur', owner: 'player2', row: 0, col: 6 },
      { id: 'p2-5', characterId: 'revelateur', characterName: 'Révélateur', owner: 'player2', row: 1, col: 0 },
      { id: 'p2-6', characterId: 'dummy', characterName: 'Dummy', owner: 'player2', row: 1, col: 2 },
      { id: 'p2-7', characterId: 'gardien', characterName: 'Gardien', owner: 'player2', row: 1, col: 4 },
      { id: 'p2-8', characterId: 'provocateur', characterName: 'Provocateur', owner: 'player2', row: 1, col: 5 },
      { id: 'p2-9', characterId: 'phantom', characterName: 'Phantom', owner: 'player2', row: 1, col: 7 },
      { id: 'p2-10', characterId: 'dummy', characterName: 'Dummy', owner: 'player2', row: 1, col: 8 },
      // Joueur 1 (lignes 2 et 1 -> row 7 et 8)
      { id: 'p1-1', characterId: 'dummy', characterName: 'Dummy', owner: 'player1', row: 7, col: 0 },
      { id: 'p1-2', characterId: 'revelateur', characterName: 'Révélateur', owner: 'player1', row: 7, col: 2 },
      { id: 'p1-3', characterId: 'provocateur', characterName: 'Provocateur', owner: 'player1', row: 7, col: 4 },
      { id: 'p1-4', characterId: 'phantom', characterName: 'Phantom', owner: 'player1', row: 7, col: 6 },
      { id: 'p1-5', characterId: 'dummy', characterName: 'Dummy', owner: 'player1', row: 7, col: 8 },
      { id: 'p1-6', characterId: 'builder', characterName: 'Builder', owner: 'player1', row: 8, col: 1 },
      { id: 'p1-7', characterId: 'bombardier', characterName: 'Bombardier', owner: 'player1', row: 8, col: 3 },
      { id: 'p1-8', characterId: 'flash', characterName: 'Flash', owner: 'player1', row: 8, col: 4 },
      { id: 'p1-9', characterId: 'gardien', characterName: 'Gardien', owner: 'player1', row: 8, col: 5 },
      { id: 'p1-10', characterId: 'saboteur', characterName: 'Saboteur', owner: 'player1', row: 8, col: 7 },
    ],
    highlights: [
      ...Array.from({ length: 9 }, (_, col) => ({ row: 0, col, type: 'deploy-p2' as const })),
      ...Array.from({ length: 9 }, (_, col) => ({ row: 1, col, type: 'deploy-p2' as const })),
      ...Array.from({ length: 9 }, (_, col) => ({ row: 7, col, type: 'deploy-p1' as const })),
      ...Array.from({ length: 9 }, (_, col) => ({ row: 8, col, type: 'deploy-p1' as const })),
    ],
    commentary: {
      whatHappened:
        'Les deux armées sont déployées en secret sur leurs 2 premières rangées (jusqu’à 16 pièces max, dont au plus 3 Dummies et 2 porteurs d’Ultime distincts).',
      whatIsHidden:
        'En Vue Joueur 1, toutes les pièces du camp adverse affichent une face opaque identique : impossible de distinguer un Dummy d’un Bombardier.',
      whatToMemorize:
        'Dès le premier déplacement ou la première annonce, repérez les cases d’origine pour reconstituer progressivement la structure de l’armée ennemie.',
    },
  },
  {
    id: 'reveal',
    shortLabel: 'Annonce vs. Révélation',
    title: 'Annonce verbale vs. Révélation 3 × 3 du Révélateur',
    subtitle:
      'Le Révélateur annonce sa capacité sans retirer son propre cache, mais retire physiquement le cache des pièces adverses dans une zone 3 × 3 pendant 2 tours.',
    defaultPerspective: 'player1',
    pieces: [
      {
        id: 'rev-p1',
        characterId: 'revelateur',
        characterName: 'Révélateur',
        owner: 'player1',
        row: 5,
        col: 4,
        verballyAnnounced: true,
        announcementNote: 'A annoncé sa capacité : son propre cache physique reste en place pour Joueur 2.',
      },
      { id: 'rev-p1-b', characterId: 'dummy', characterName: 'Dummy', owner: 'player1', row: 6, col: 2 },
      { id: 'rev-p1-c', characterId: 'gardien', characterName: 'Gardien', owner: 'player1', row: 6, col: 6 },
      {
        id: 'rev-p2-1',
        characterId: 'bombardier',
        characterName: 'Bombardier',
        owner: 'player2',
        row: 2,
        col: 3,
        physicallyRevealed: true,
        revealReason: 'Cache retiré par le Révélateur (2 tours du propriétaire).',
      },
      {
        id: 'rev-p2-2',
        characterId: 'dummy',
        characterName: 'Dummy',
        owner: 'player2',
        row: 3,
        col: 5,
        physicallyRevealed: true,
        revealReason: 'Cache retiré par le Révélateur (2 tours du propriétaire).',
      },
      {
        id: 'rev-p2-3',
        characterId: 'saboteur',
        characterName: 'Saboteur',
        owner: 'player2',
        row: 1,
        col: 6,
      },
      {
        id: 'rev-p2-4',
        characterId: 'phantom',
        characterName: 'Phantom',
        owner: 'player2',
        row: 3,
        col: 1,
      },
    ],
    highlights: [
      { row: 1, col: 3, type: 'reveal-zone' },
      { row: 1, col: 4, type: 'reveal-zone' },
      { row: 1, col: 5, type: 'reveal-zone' },
      { row: 2, col: 3, type: 'reveal-zone' },
      { row: 2, col: 4, type: 'reveal-zone', label: '3×3' },
      { row: 2, col: 5, type: 'reveal-zone' },
      { row: 3, col: 3, type: 'reveal-zone' },
      { row: 3, col: 4, type: 'reveal-zone' },
      { row: 3, col: 5, type: 'reveal-zone' },
    ],
    verbalAnnouncement: {
      speaker: 'player1',
      text: '« Capacité Révélation — Révélateur — zone 3 × 3 centrée en E7. »',
      maskRemainsOn: true,
    },
    commentary: {
      whatHappened:
        'Le Révélateur (E4) a annoncé sa capacité. Dans la zone 3 × 3 ciblée (D6–F8), le Bombardier (D7) et le Dummy (F6) perdent leur cache physique pour 2 tours du Joueur 2.',
      whatIsHidden:
        'Basculez en Vue Joueur 2 : le Révélateur en E4 conserve son cache physique malgré son annonce verbale ! Hors zone 3 × 3, les autres pièces restent également masquées.',
      whatToMemorize:
        'Joueur 2 doit retenir que la pièce en E4 est le Révélateur avant qu’elle ne se déplace. Joueur 1 sait désormais que F6 n’est qu’un Dummy et que la vraie menace est en D7.',
    },
  },
  {
    id: 'wall-phantom',
    shortLabel: 'Mur & Traversée',
    title: 'Mur du Builder et traversée passive du Phantom',
    subtitle:
      'Le Builder cloisonne le centre du plateau avec un mur. Alors que les pièces classiques sont stoppées, le Phantom traverse passivement l’obstacle.',
    defaultPerspective: 'player1',
    pieces: [
      {
        id: 'wp-builder',
        characterId: 'builder',
        characterName: 'Builder',
        owner: 'player2',
        row: 3,
        col: 4,
        verballyAnnounced: true,
        announcementNote: 'A annoncé la pose d’un mur sans retirer son cache physique.',
      },
      { id: 'wp-p2-g', characterId: 'gardien', characterName: 'Gardien', owner: 'player2', row: 2, col: 3 },
      { id: 'wp-p2-d', characterId: 'dummy', characterName: 'Dummy', owner: 'player2', row: 2, col: 5 },
      {
        id: 'wp-phantom',
        characterId: 'phantom',
        characterName: 'Phantom',
        owner: 'player1',
        row: 5,
        col: 4,
        announcementNote: 'Traversée passive des murs : passe au travers de la case murée en E5.',
      },
      { id: 'wp-p1-b', characterId: 'bodybuilder', characterName: 'Bodybuilder', owner: 'player1', row: 5, col: 2 },
      { id: 'wp-p1-s', characterId: 'saboteur', characterName: 'Saboteur', owner: 'player1', row: 6, col: 6 },
    ],
    highlights: [
      { row: 4, col: 3, type: 'wall', label: 'Mur' },
      { row: 4, col: 4, type: 'wall', label: 'Mur' },
      { row: 4, col: 5, type: 'wall', label: 'Mur' },
      { row: 5, col: 4, type: 'phantom-path' },
      { row: 3, col: 4, type: 'phantom-path', label: 'Passage' },
    ],
    verbalAnnouncement: {
      speaker: 'player2',
      text: '« Capacité Mur — Builder — ligne centrale D5–F5. »',
      maskRemainsOn: true,
    },
    commentary: {
      whatHappened:
        'Le Builder (camp adverse) érige un barrage au centre du plateau pour bloquer l’avancée frontale. Le Phantom (E4) ignore cet obstacle grâce à sa traversée passive.',
      whatIsHidden:
        'En Vue Joueur 1, la pièce qui a bâti le mur garde son cache physique, et les pièces derrière le mur restent inconnues. En Vue Joueur 2, l’identité du Phantom reste masquée jusqu’à ce que son mouvement trahisse sa nature.',
      whatToMemorize:
        'Un déplacement à travers un mur révèle immédiatement par déduction qu’une pièce est le Phantom, même sans retrait de cache.',
    },
  },
  {
    id: 'bombardier',
    shortLabel: 'Zone en X',
    title: 'Zone en X du Bombardier (centre + 4 diagonales)',
    subtitle:
      'La frappe du Bombardier touche fortement la case centrale et plus légèrement les 4 cases diagonales adjacentes uniquement. Les 4 cases orthogonales sont épargnées.',
    defaultPerspective: 'player1',
    pieces: [
      {
        id: 'bm-bomb',
        characterId: 'bombardier',
        characterName: 'Bombardier',
        owner: 'player1',
        row: 7,
        col: 4,
        verballyAnnounced: true,
        announcementNote: 'A annoncé sa frappe en X centrée sur E6 : son cache physique reste fermé.',
      },
      { id: 'bm-p1-d', characterId: 'dummy', characterName: 'Dummy', owner: 'player1', row: 7, col: 2 },
      { id: 'bm-p2-c', characterId: 'escanor', characterName: 'Escanor', owner: 'player2', row: 3, col: 4 },
      { id: 'bm-p2-d1', characterId: 'saboteur', characterName: 'Saboteur', owner: 'player2', row: 2, col: 3 },
      { id: 'bm-p2-d2', characterId: 'dummy', characterName: 'Dummy', owner: 'player2', row: 4, col: 5 },
      { id: 'bm-p2-safe', characterId: 'gardien', characterName: 'Gardien', owner: 'player2', row: 3, col: 3 },
    ],
    highlights: [
      { row: 3, col: 4, type: 'bomb-center', label: 'Fort' },
      { row: 2, col: 3, type: 'bomb-diagonal', label: 'Diag' },
      { row: 2, col: 5, type: 'bomb-diagonal', label: 'Diag' },
      { row: 4, col: 3, type: 'bomb-diagonal', label: 'Diag' },
      { row: 4, col: 5, type: 'bomb-diagonal', label: 'Diag' },
      { row: 2, col: 4, type: 'bomb-safe', label: 'Sauf' },
      { row: 4, col: 4, type: 'bomb-safe', label: 'Sauf' },
      { row: 3, col: 3, type: 'bomb-safe', label: 'Sauf' },
      { row: 3, col: 5, type: 'bomb-safe', label: 'Sauf' },
    ],
    verbalAnnouncement: {
      speaker: 'player1',
      text: '« Capacité Frappe en X — Bombardier — centre en E6. »',
      maskRemainsOn: true,
    },
    commentary: {
      whatHappened:
        'Impact maximal sur E6 (centre) et impact secondaire uniquement sur D7, F7, D5 et F5 (les 4 diagonales). La pièce placée en D6 (case orthogonale) est totalement épargnée.',
      whatIsHidden:
        'Les identités adverses touchées ne sont pas dévoilées par l’explosion ; les portées exactes min/max du Bombardier font partie des paramètres en cours d’équilibrage.',
      whatToMemorize:
        'L’adversaire sait maintenant où se trouve votre Bombardier en E2 au moment du tir : déplacez-le ensuite parmi vos autres pièces masquées pour brouiller sa piste.',
    },
  },
  {
    id: 'provocateur',
    shortLabel: 'Provocation',
    title: 'Provocateur : révélation permanente & redirection',
    subtitle:
      'Le Provocateur retire définitivement son propre cache physique et force les capacités offensives adverses à converger vers lui.',
    defaultPerspective: 'player2',
    pieces: [
      {
        id: 'pr-prov',
        characterId: 'provocateur',
        characterName: 'Provocateur',
        owner: 'player1',
        row: 4,
        col: 4,
        physicallyRevealed: true,
        revealReason: 'Cache retiré définitivement par le Provocateur lui-même.',
      },
      { id: 'pr-p1-e', characterId: 'escanor', characterName: 'Escanor', owner: 'player1', row: 5, col: 2 },
      { id: 'pr-p1-f', characterId: 'flash', characterName: 'Flash', owner: 'player1', row: 6, col: 5 },
      { id: 'pr-p2-s', characterId: 'saboteur', characterName: 'Saboteur', owner: 'player2', row: 2, col: 3 },
      { id: 'pr-p2-b', characterId: 'bodybuilder', characterName: 'Bodybuilder', owner: 'player2', row: 2, col: 5 },
      { id: 'pr-p2-d', characterId: 'dummy', characterName: 'Dummy', owner: 'player2', row: 1, col: 4 },
    ],
    highlights: [
      { row: 4, col: 4, type: 'provoke-source', label: 'Aimant' },
      { row: 2, col: 3, type: 'provoke-redirect', label: 'Dévié' },
      { row: 2, col: 5, type: 'provoke-redirect', label: 'Dévié' },
      { row: 3, col: 4, type: 'provoke-redirect' },
    ],
    verbalAnnouncement: {
      speaker: 'player1',
      text: '« Capacité Provocation — Provocateur en E5 : je retire définitivement mon cache. »',
      maskRemainsOn: false,
    },
    commentary: {
      whatHappened:
        'En retirant définitivement son cache physique en E5, le Provocateur devient visible de façon permanente pour Joueur 2 et détourne les capacités offensives adverses vers sa case.',
      whatIsHidden:
        'Tandis que toute l’attention se concentre sur le Provocateur exposé, les pièces alliées en C4 et F3 conservent leur anonymat intact.',
      whatToMemorize:
        'Contrairement à une annonce classique où le cache reste fermé, la Provocation sacrifie définitivement le secret de cette pièce pour protéger le reste de la formation.',
    },
  },
];

export const TRAILER_SEQUENCES: TrailerSequence[] = [
  {
    id: 'seq-1',
    index: '01',
    timecode: '00:00 – 00:08',
    title: 'Le silence des 81 cases',
    visualDirection:
      'Plan lent en plongée rasante sur un plateau 9 × 9 en pierre sombre. Les pièces s’alignent silencieusement sur les deux premières rangées. Aucune icône n’est visible du côté opposé.',
    audioCue: 'Battement grave isolé, léger frottement de pierre sur le plateau.',
    voiceover:
      '« Sur ce plateau de quatre-vingt-une cases, toutes les pièces ne sont pas ce qu’elles semblent être. »',
  },
  {
    id: 'seq-2',
    index: '02',
    timecode: '00:08 – 00:18',
    title: 'L’asymétrie du regard',
    visualDirection:
      'Bascule fluide de caméra d’un joueur à l’autre : côté propriétaire, les emblèmes tactiques s’illuminent discrètement ; côté adverse, seize silhouettes noires parfaitement identiques.',
    audioCue: 'Nappe sonore tendue, double souffle métallique à la bascule de perspective.',
    voiceover:
      '« Tu connais ton armée. Seize pièces au maximum, choisies en secret, déployées sur tes deux premières lignes. Mais en face… aucune certitude. »',
  },
  {
    id: 'seq-3',
    index: '03',
    timecode: '00:18 – 00:30',
    title: 'L’annonce sans dévoilement',
    visualDirection:
      'Une main avance une pièce. Un halo bref signale une annonce verbale, mais le cache physique demeure fermé. La pièce se déplace ensuite et se fond de nouveau parmi deux Dummies.',
    audioCue: 'Impulsion sèche suivie d’un écho discret évoquant la mémorisation.',
    voiceover:
      '« Chaque pièce cache une identité. Chaque action peut la trahir. On annonce sa capacité à voix haute, mais le cache ne tombe pas : seule ta mémoire suit la trace. »',
  },
  {
    id: 'seq-4',
    index: '04',
    timecode: '00:30 – 00:42',
    title: 'Choc des capacités tactiques',
    visualDirection:
      'Montage sec en quatre temps : une onde cyan 3 × 3 du Révélateur soulève deux caches ; un mur du Builder s’élève aussitôt traversé par le Phantom ; une croix en X rouge frappe centre et diagonales ; le Provocateur renverse son cache face visible.',
    audioCue: 'Percussions minimalistes synchronisées à chaque capacité, montée rythmique maîtrisée.',
    voiceover:
      '« Révèle une zone pour deux tours. Bâtis un mur ou traverse-le. Frappe en X. Tombe le masque pour détourner l’assaut. Et n’oublie jamais : une action ratée consomme ton tour. »',
  },
  {
    id: 'seq-5',
    index: '05',
    timecode: '00:42 – 00:52',
    title: 'Jauge collective et capture totale',
    visualDirection:
      'Cinq pièces capturées s’alignent hors du plateau. Un repère doré passe de 5 à 6, puis 7. Sur le 9 × 9, il ne reste aucun Roi : l’étau se resserre sur les dernières silhouettes.',
    audioCue: 'Crescendo sourd coupé net sur la cinquième capture.',
    voiceover:
      '« Pas de Roi à protéger. Pas de hasard. Cinq captures ouvrent un Ultime… puis six, puis sept. Pour gagner, il faudra capturer jusqu’à la dernière pièce. »',
  },
  {
    id: 'seq-6',
    index: '06',
    timecode: '00:52 – 01:05',
    title: 'Signature — BLIND WAR',
    visualDirection:
      'Plan zénithal sur une ultime pièce encore masquée au centre du 9 × 9. Lumière rasante, fondu au noir, apparition typographique de BLIND WAR et de la phrase d’accroche.',
    audioCue: 'Silence suspendu, ultime note grave résonnante.',
    voiceover:
      '« Observe. Déduis. Mémorise. Attaque. Blind War. Connais-tu vraiment l’armée qui te fait face ? »',
  },
];

export const FULL_VOICEOVER_SCRIPT = TRAILER_SEQUENCES.map((seq) => ({
  id: seq.id,
  timecode: seq.timecode,
  line: seq.voiceover,
}));
