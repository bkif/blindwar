export type CharacterCategory = 'offense' | 'defense' | 'support';

export type UltimateStatus = 'defined' | 'none' | 'tbd';

export type AccentTone = 'amber' | 'cyan' | 'crimson' | 'neutral';

export type CharacterId =
  | 'revelateur'
  | 'builder'
  | 'bombardier'
  | 'resurrecteur'
  | 'dummy'
  | 'assassin'
  | 'sniper'
  | 'phantom'
  | 'gardien'
  | 'piegeur'
  | 'illusionniste'
  | 'saboteur'
  | 'bodybuilder'
  | 'escanor'
  | 'provocateur'
  | 'flash';

export interface CharacterSpec {
  id: CharacterId;
  name: string;
  role: string;
  category: CharacterCategory;
  accent: AccentTone;
  abilityName: string;
  rangeSummary: string;
  durationCooldownSummary: string;
  ultimateStatus: UltimateStatus;
  ultimateSummary: string;
  ultimateDetails?: string[];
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

export interface StatusEffectRule {
  id: string;
  name: string;
  source: string;
  accent: AccentTone;
  summary: string;
  rules: string[];
}

export interface InteractionRule {
  interaction: string;
  result: string;
  group: 'protection' | 'effects' | 'combat' | 'terrain';
}

export type PlayerSide = 'player1' | 'player2';
export type PerspectiveMode = 'player1' | 'player2' | 'spectator';

export type CellHighlightType =
  | 'deploy-p1'
  | 'deploy-p2'
  | 'reveal-zone'
  | 'wall'
  | 'maison-wall'
  | 'phantom-path'
  | 'sniper-blocked'
  | 'bomb-center'
  | 'bomb-diagonal'
  | 'bomb-safe'
  | 'trap'
  | 'guard-zone'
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
  /** Cache physiquement retiré (ex. Révélateur pendant 2 tours, Provocateur lors de l'activation). */
  physicallyRevealed?: boolean;
  revealReason?: string;
  /** Pièce ayant annoncé une capacité (son cache physique reste en place). */
  verballyAnnounced?: boolean;
  announcementNote?: string;
  /** Pièce protégée par le Gardien (emplacement connu de l'adversaire, identité toujours masquée). */
  isProtected?: boolean;
  protectionNote?: string;
}

export interface BoardScenario {
  id:
    | 'deployment'
    | 'reveal'
    | 'wall-phantom'
    | 'bombardier'
    | 'provocateur'
    | 'maison-protection';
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
    maskStatusLabel?: string;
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
    'On voit les pièces adverses, mais pas nécessairement ce qu’elles sont.',
    'Chaque pièce cache une identité. Chaque action peut la trahir.',
    'Observe. Déduis. Mémorise. Attaque.',
  ],
} as const;

export const CORE_OVERVIEW_FACTS = [
  { label: 'Plateau', value: '9 × 9', detail: '81 cases · 2 rangées de départ' },
  { label: 'Armée secrète', value: '≤ 16 pions', detail: 'Max 3 Dummies · 2 Ultimes distincts' },
  { label: 'Condition de victoire', value: 'Capture totale', detail: 'Éliminer toutes les pièces adverses' },
  { label: 'Seuil d’Ultime', value: '5 → 6 → 7…', detail: 'Jauge collective (+1 / ultime)' },
] as const;

export const RULE_PILLARS: RuleCard[] = [
  {
    id: 'army-composition',
    number: '01',
    category: 'Préparation & Armée',
    title: 'Armée secrète sur plateau 9 × 9',
    summary:
      'Chaque joueur compose librement son armée en secret avant la partie et déploie ses pions masqués sur les deux premières lignes de son camp.',
    details: [
      'Plateau de 9 × 9 cases (81 cases), camps opposés, placement initial limité aux 2 premières lignes.',
      '16 pions maximum par armée (16 est le plafond connu, pas une obligation confirmée d’en jouer exactement 16).',
      'Maximum 1 exemplaire par personnage spécial, 3 Dummies maximum dans la composition initiale et 2 personnages différents possédant un Ultime.',
      'Victoire par élimination complète : il faut capturer toutes les pièces adverses (aucun Roi confirmé).',
    ],
    accent: 'amber',
  },
  {
    id: 'turns-and-announcements',
    number: '02',
    category: 'Actions & Révélation',
    title: 'Une action par tour, annonce et cache physique',
    summary:
      'Les joueurs alternent à raison d’une seule action par tour. Connaître une identité par annonce ne revient jamais à retirer le cache physique.',
    details: [
      '1 action obligatoire par tour (déplacement ou capacité), impossible de passer volontairement (exception : Flash).',
      'Capacité activable : annoncer le nom, le pion utilisateur et la cible avant résolution ; le cache reste en place (exception d’annonce : Illusionniste ; passifs sans annonce).',
      'Révélation physique indispensable : le Sniper et l’Exécution normale de l’Assassin/Ninja exigent que le cache de la cible soit physiquement retiré.',
      'Capacité qui échoue (y compris sur une case vide) : tour consommé, cooldown déclenché, aucun effet appliqué, remplacement impossible.',
    ],
    accent: 'cyan',
  },
  {
    id: 'counters-and-ultimates',
    number: '03',
    category: 'Horloges & Ultimes',
    title: 'Actions confondues, effets et jauge collective',
    summary:
      'Dans le système général, un tour vaut une action d’un seul joueur et les cooldowns avancent sur les actions des deux camps, tandis que la jauge d’Ultime est collective.',
    details: [
      'Cooldowns en actions de joueurs au total, tous joueurs confondus (un cycle des 2 joueurs = 2 actions). Certains cooldowns démarrent après la fin de l’effet (Révélateur, Gardien, Illusionniste).',
      'Durées propres au propriétaire de la pièce affectée : Protection du Gardien (3 tours) et Étourdissement du Phantom (2 tours).',
      'Jauge d’Ultime collective : 5 captures pour le 1er Ultime, puis remise à 0 et seuil augmenté de +1 (5 → 6 → 7 → 8…).',
      'Un Ultime consommé coûte une action complète, peut être conservé, est bloqué par Étourdissement ou Sabotage, et sa jauge reste intacte après capture d’un porteur ou résurrection.',
    ],
    accent: 'crimson',
  },
];

export const STATUS_EFFECT_RULES: StatusEffectRule[] = [
  {
    id: 'protection',
    name: 'Protection (Gardien)',
    source: '3 tours du protégé · CD 7 actions après disparition',
    accent: 'cyan',
    summary:
      'Absorbe la première attaque ou capacité négative atteignant la pièce protégée, annule l’effet et disparaît immédiatement.',
    rules: [
      'L’adversaire connaît l’emplacement de la pièce protégée, mais pas son identité.',
      'Les attaques suivantes fonctionnent normalement, y compris pendant le même tour.',
      'Impossible de protéger une pièce déjà protégée.',
      'Contre un piège : le piège est consommé et son effet annulé. Contre Sniper, Exécution normale et Ultime Shuriken : la protection est détruite et la cible survit (ultime bloqué).',
    ],
  },
  {
    id: 'stun',
    name: 'Étourdissement',
    source: 'Phantom (2 tours du propriétaire) · Bombardier diag. (à préciser)',
    accent: 'amber',
    summary:
      'Neutralise totalement les actions de la pièce ciblée tout en la laissant vulnérable aux captures.',
    rules: [
      'Ne peut pas se déplacer.',
      'Ne peut pas activer de capacité, y compris son Ultime.',
      'Peut toujours être capturée normalement.',
      'Cumulable avec le Sabotage : chaque effet garde son propre compteur et sa propre durée.',
    ],
  },
  {
    id: 'sabotage',
    name: 'Sabotage (Saboteur)',
    source: '3 actions de joueurs au total · CD 7 actions',
    accent: 'crimson',
    summary:
      'Verrouille toutes les capacités activables d’une pièce ennemie (même cachée) sans couper ses capacités passives.',
    rules: [
      'Bloque toutes les capacités activables, y compris les Ultimes.',
      'Ne bloque pas les capacités passives (ex. traversée de mur du Phantom).',
      'Impossible de saboter une pièce déjà sabotée tant que l’effet est actif.',
      'Si le Saboteur est capturé après application, l’effet continue jusqu’à sa fin. Si la cible est protégée, la protection casse et le sabotage est annulé.',
    ],
  },
];

export const ESTABLISHED_INTERACTIONS: InteractionRule[] = [
  {
    group: 'protection',
    interaction: 'Attaque sur une pièce protégée',
    result:
      'La première attaque est annulée et détruit la protection, sauf capacité qui ignore la protection ou règle spécifique contraire.',
  },
  {
    group: 'protection',
    interaction: 'Capacité négative sur une pièce protégée',
    result: 'La protection se brise et l’effet négatif est annulé.',
  },
  {
    group: 'protection',
    interaction: 'Attaques supplémentaires après la première',
    result: 'Elles peuvent fonctionner normalement, y compris pendant le même tour.',
  },
  {
    group: 'protection',
    interaction: 'Piège sur une pièce protégée',
    result: 'Le piège est consommé et son effet est annulé.',
  },
  {
    group: 'protection',
    interaction: 'Sniper / Assassin (Exécution & Ultime Shuriken) vs Protection',
    result:
      'La protection est détruite et la cible survit ; la protection du Gardien bloque également l’Ultime Shuriken.',
  },
  {
    group: 'effects',
    interaction: 'Étourdissement + Sabotage',
    result: 'Les deux effets peuvent coexister ; leurs compteurs sont indépendants et la fin de l’un ne met pas fin à l’autre.',
  },
  {
    group: 'effects',
    interaction: 'Pièce étourdie',
    result: 'Peut être capturée, mais ne peut ni bouger ni activer de capacité.',
  },
  {
    group: 'effects',
    interaction: 'Pièce sabotée',
    result: 'Ne peut pas utiliser ses capacités activables (Ultime inclus), mais conserve ses passifs.',
  },
  {
    group: 'effects',
    interaction: 'Saboteur capturé après sabotage',
    result: 'L’effet déjà appliqué continue jusqu’à la fin de sa durée (3 actions).',
  },
  {
    group: 'effects',
    interaction: 'Résurrection d’une pièce affectée & transformation',
    result:
      'Les effets antérieurs à la capture sont supprimés ; la pièce ressuscitée devient un Dummy après 9 actions de joueurs (même si le joueur a déjà 3 Dummies).',
  },
  {
    group: 'effects',
    interaction: 'Résurrecteur capturé',
    result: 'Ne peut plus ressusciter tant qu’il n’est pas lui-même ressuscité.',
  },
  {
    group: 'effects',
    interaction: 'Bodybuilder et effets actifs',
    result: 'La pièce alliée lancée conserve ses effets (protection, étourdissement, sabotage) et garde son cache en place.',
  },
  {
    group: 'effects',
    interaction: 'Illusionniste : cible copiée capturée ou Illusionniste entravé',
    result:
      'L’imitation continue jusqu’à la fin des 5 tours même si l’allié copié est capturé ; étourdi ou saboté, l’Illusionniste garde l’imitation mais ne peut pas utiliser la capacité copiée.',
  },
  {
    group: 'combat',
    interaction: 'Bombardier et alliés (tir ami)',
    result: 'Les alliés et le Bombardier lui-même subissent les mêmes effets que les ennemis dans l’explosion.',
  },
  {
    group: 'combat',
    interaction: 'Provocateur capturé pendant sa provocation',
    result: 'La provocation est immédiatement annulée.',
  },
  {
    group: 'combat',
    interaction: 'Révélation physique vs Identité connue',
    result:
      'Connaître une identité par annonce ou déduction ne suffit pas pour le Sniper ni pour l’Exécution normale de l’Assassin/Ninja : le cache doit être physiquement retiré.',
  },
  {
    group: 'terrain',
    interaction: 'Bombardier et murs',
    result:
      'Peut lancer au-dessus d’un mur et détruire un mur en le visant directement (y compris les siens) : 1 mur par bombe, pas de destruction en diagonale, murs de la Maison détruits un par un.',
  },
  {
    group: 'terrain',
    interaction: 'Bombardier / Escanor et pièges',
    result:
      'Les pièges du Piégeur peuvent être détruits par les bombes du Bombardier (y compris avec les diagonales) et par l’attaque d’Escanor.',
  },
  {
    group: 'terrain',
    interaction: 'Bodybuilder et murs',
    result: 'Peut lancer une pièce alliée au-dessus des murs vers une case libre.',
  },
  {
    group: 'terrain',
    interaction: 'Sniper et murs',
    result: 'Les murs du Builder bloquent complètement le tir du Sniper.',
  },
  {
    group: 'terrain',
    interaction: 'Assassin / Ninja et murs',
    result: 'L’Exécution normale (zone 3 × 3) peut attaquer à travers les murs.',
  },
  {
    group: 'terrain',
    interaction: 'Phantom et murs',
    result: 'Peut traverser les murs passivement ; cette traversée compte comme un déplacement et consomme son action (sans annonce).',
  },
];

export const CHARACTERS: CharacterSpec[] = [
  {
    id: 'revelateur',
    name: 'Révélateur',
    role: 'Information & découverte',
    category: 'support',
    accent: 'cyan',
    abilityName: 'Révélation',
    rangeSummary: 'Zone 3 × 3 autour de lui (1 cible)',
    durationCooldownSummary: 'Effet 2 tours · CD 5 actions après fin',
    ultimateStatus: 'tbd',
    ultimateSummary: 'Non défini',
    summary:
      'Retire physiquement le cache d’une seule pièce ennemie dans une zone de 3 × 3 autour de lui, ouvrant la cible au Sniper et à l’Assassin/Ninja.',
    establishedMechanics: [
      'Zone de 3 × 3 centrée autour du Révélateur : choisit une seule pièce ennemie dans cette zone.',
      'Le cache physique de la pièce choisie est retiré pendant 2 tours depuis l’activation.',
      'Cooldown de 5 actions de joueurs (tous joueurs confondus), qui commence uniquement à la fin de la révélation.',
      'Impossible de réactiver la capacité tant que la révélation en cours est active.',
    ],
    openQuestions: [
      'Décompte précis des 2 tours de révélation à harmoniser avec le système général.',
      'Interactions éventuelles avec d’autres effets de révélation.',
      'Ultime éventuel non défini.',
    ],
  },
  {
    id: 'builder',
    name: 'Builder',
    role: 'Défense & contrôle du plateau',
    category: 'defense',
    accent: 'amber',
    abilityName: 'Construction d’un mur',
    rangeSummary: 'Case libre à proximité (à préciser)',
    durationCooldownSummary: 'Mur : 5 actions · Maison : 7 actions',
    ultimateStatus: 'defined',
    ultimateSummary: 'Maison (4 murs · 7 actions)',
    ultimateDetails: [
      'Construit 4 murs sur les cases adjacentes autour d’un pion allié pour l’enfermer.',
      'La Maison dure 7 actions de joueurs au total.',
      'Le Bombardier doit viser et détruire chacun des 4 murs individuellement.',
    ],
    summary:
      'Verrouille le terrain avec un mur unique temporaire et protège un allié grâce à son Ultime « Maison » composé de quatre murs.',
    establishedMechanics: [
      'Construit un mur à proximité de lui sur une case libre ; un seul mur normal peut exister à la fois.',
      'Ne peut pas construire un nouveau mur tant que le précédent existe ; un mur normal dure 5 actions de joueurs au total.',
      'Bloque déplacements, attaques et capacités (exceptions : Phantom, future unité souterraine, exécution normale de l’Assassin/Ninja, lancer du Bodybuilder et bombe du Bombardier par-dessus).',
      'Le Bombardier peut détruire les murs en les visant directement, y compris ceux de son propre camp.',
    ],
    openQuestions: [
      'Portée exacte de construction du mur.',
      'Possibilité d’utiliser l’Ultime « Maison » lorsqu’un mur normal existe déjà.',
      'Possibilité pour la pièce enfermée de sortir et traitement de la Maison par les capacités de traversée.',
    ],
  },
  {
    id: 'bombardier',
    name: 'Bombardier',
    role: 'Explosifs & destruction de murs',
    category: 'offense',
    accent: 'crimson',
    abilityName: 'Bombe',
    rangeSummary: 'Portée min./max. à définir (par-dessus murs)',
    durationCooldownSummary: 'CD 7 actions (commun)',
    ultimateStatus: 'none',
    ultimateSummary: 'Aucun',
    summary:
      'Lance par-dessus les murs une bombe en X (centre + 4 diagonales) à tir ami, capable d’éliminer, d’étourdir, de raser les pièges et de détruire un mur ciblé.',
    establishedMechanics: [
      'Explosion en X : case d’impact + 1 case dans chacune des 4 diagonales adjacentes (les 4 cases orthogonales sont épargnées). Touche aussi les pièces cachées.',
      'Case centrale : élimine la pièce si non protégée ; détruit la protection et laisse la pièce en vie sinon.',
      '4 cases diagonales : élimine un Dummy ; étourdit un personnage non protégé ; détruit une protection sans étourdir.',
      'Murs & pièges : vise directement un mur pour le détruire (1 mur par bombe, jamais en diagonale, 1 par 1 sur la Maison) ; détruit les pièges y compris via les diagonales.',
      'Tir ami total : les alliés et le Bombardier lui-même subissent les mêmes effets. Cooldown de 7 actions de joueurs commun à toutes les utilisations.',
    ],
    openQuestions: [
      'Distances minimale et maximale exactes de lancer.',
      'Durée exacte de l’étourdissement infligé par les 4 cases diagonales.',
    ],
  },
  {
    id: 'resurrecteur',
    name: 'Résurrecteur',
    role: 'Récupération d’alliés capturés',
    category: 'support',
    accent: 'amber',
    abilityName: 'Résurrection',
    rangeSummary: 'Case libre adjacente',
    durationCooldownSummary: 'CD 12 actions · Dummy après 9 actions',
    ultimateStatus: 'tbd',
    ultimateSummary: 'Non défini',
    summary:
      'Ramène une pièce alliée capturée sur une case libre adjacente en préservant son anonymat, avant qu’elle ne se transforme en Dummy neuf actions plus tard.',
    establishedMechanics: [
      'Peut ressusciter toute catégorie de pièce alliée capturée (1 seule par activation) sur une case libre directement autour de lui.',
      'L’identité de la pièce ressuscitée reste cachée, tous ses effets antérieurs sont supprimés et elle peut agir à la prochaine occasion de son propriétaire.',
      'Transformation : la pièce ressuscitée devient un Dummy après 9 actions de joueurs au total (en restant cachée), autorisée même si l’armée compte déjà 3 Dummies.',
      'Cooldown de 12 actions de joueurs ; ne modifie pas le compteur de captures des Ultimes ; inactif s’il est capturé tant qu’il n’est pas lui-même ressuscité.',
    ],
    openQuestions: [
      'Confirmer si toutes les 8 cases adjacentes sont éligibles ou s’il existe une restriction supplémentaire.',
      'Comportement si aucune case adjacente n’est libre.',
      'Ultime éventuel non défini.',
    ],
  },
  {
    id: 'dummy',
    name: 'Dummy',
    role: 'Pièce de base & dissimulation',
    category: 'support',
    accent: 'neutral',
    armyLimitNote: '3 maximum dans la composition initiale',
    abilityName: 'Aucune capacité spéciale',
    rangeSummary: 'Déplacement 1 case · Capture en diagonale',
    durationCooldownSummary: 'Sans capacité',
    ultimateStatus: 'none',
    ultimateSummary: 'Aucun',
    summary:
      'Pièce de base sans capacité ni promotion qui se fond parmi les personnages spéciaux masqués et possède déjà ses règles complètes de déplacement et capture.',
    establishedMechanics: [
      'Déplacement d’1 case en avant, en arrière ou latéralement (le déplacement latéral est impossible si la case d’arrivée est occupée).',
      'Capture en diagonale dans les 4 directions (avant et arrière).',
      'Aucune promotion, aucune capacité spéciale et aucun Ultime.',
      'Limité à 3 exemplaires dans la composition initiale, mais une pièce ressuscitée peut se transformer en Dummy au-delà de cette limite.',
    ],
    openQuestions: [],
  },
  {
    id: 'assassin',
    name: 'Assassin / Ninja',
    role: 'Élimination ciblée',
    category: 'offense',
    accent: 'crimson',
    abilityName: 'Exécution',
    rangeSummary: 'Zone 3 × 3 (traverse les murs)',
    durationCooldownSummary: 'CD 5 actions',
    ultimateStatus: 'defined',
    ultimateSummary: 'Shuriken à distance (même caché)',
    ultimateDetails: [
      'Lance un shuriken à distance sur une seule cible ennemie, même si son cache est encore en place.',
      'Portée supérieure à l’Exécution normale ; ne touche pas les alliés.',
      'La protection du Gardien bloque l’Ultime.',
    ],
    summary:
      'Exécute à travers les murs toute cible ennemie physiquement démasquée en zone 3 × 3, et dispose d’un Ultime Shuriken capable de frapper même une cible cachée.',
    establishedMechanics: [
      'Exécution (zone 3 × 3 autour de lui, 1 cible) : attaque à travers les murs et peut éliminer un Dummy.',
      'Condition stricte : la cible doit avoir son cache physiquement retiré au moment de l’impact (une simple annonce ou déduction ne suffit pas).',
      'Si la cible est protégée par le Gardien, la protection est détruite et la cible survit. Cooldown de 5 actions de joueurs.',
      'Reste « à découvert » lorsqu’il utilise sa capacité normale ou son Ultime.',
    ],
    openQuestions: [
      'Nom définitif à confirmer entre « Assassin » et « Ninja ».',
      'Durée exacte pendant laquelle son cache est retiré après sa capacité ou son Ultime (temporaire ou permanente).',
      'Portée numérique exacte du Shuriken, interaction avec les murs et résolution sur case vide.',
    ],
  },
  {
    id: 'sniper',
    name: 'Sniper',
    role: 'Élimination longue distance',
    category: 'offense',
    accent: 'cyan',
    abilityName: 'Tir de précision',
    rangeSummary: 'Tout le plateau (bloqué par murs)',
    durationCooldownSummary: 'CD 7 actions',
    ultimateStatus: 'none',
    ultimateSummary: 'Aucun',
    summary:
      'Élimine à travers tout le plateau n’importe quelle pièce ennemie dont le cache est physiquement retiré, mais son tir est stoppé par les murs du Builder.',
    establishedMechanics: [
      'Portée : tout le plateau, une seule cible ennemie par tir.',
      'Condition stricte : peut uniquement cibler une pièce ennemie dont le cache est physiquement retiré.',
      'Peut tirer à travers les obstacles, mais les murs du Builder bloquent complètement le tir.',
      'Élimination immédiate si non protégée ; si protégée, la protection est détruite et la cible survit. Cooldown de 7 actions de joueurs ; aucun Ultime.',
    ],
    openQuestions: [
      'Comportement exact du tir vis-à-vis des autres pions faisant obstacle.',
      'Révélation éventuelle du Sniper au moment où il tire.',
    ],
  },
  {
    id: 'phantom',
    name: 'Phantom',
    role: 'Infiltration & neutralisation',
    category: 'offense',
    accent: 'cyan',
    abilityName: 'Traversée spectrale & Étourdissement',
    rangeSummary: 'Murs (passif) · Étourdissement à définir',
    durationCooldownSummary: 'Étourdissement 2 tours du propriétaire · CD à définir',
    ultimateStatus: 'tbd',
    ultimateSummary: 'Non défini',
    summary:
      'Franchit passivement les murs sans avoir à l’annoncer et neutralise un pion ennemi pendant deux tours grâce à son Étourdissement actif.',
    establishedMechanics: [
      'Passif — Traversée spectrale : peut traverser les murs ; cette traversée compte comme un déplacement, consomme l’action et ne nécessite aucune annonce.',
      'Actif — Étourdissement : cible un pion ennemi, qui ne peut plus bouger ni activer de capacité.',
      'L’étourdissement dure 2 tours du propriétaire de la pièce affectée.',
      'Une pièce étourdie peut toujours être capturée normalement.',
    ],
    openQuestions: [
      'Portée exacte et cooldown de la capacité active d’Étourdissement.',
      'Interactions précises avec la protection du Gardien, la Maison du Builder et les autres effets négatifs.',
      'Ultime éventuel non défini.',
    ],
  },
  {
    id: 'gardien',
    name: 'Gardien',
    role: 'Protection des pièces alliées',
    category: 'defense',
    accent: 'cyan',
    abilityName: 'Protection',
    rangeSummary: 'Zone 3 × 3 autour de lui (soi-même inclus)',
    durationCooldownSummary: '3 tours du protégé · CD 7 actions après fin',
    ultimateStatus: 'tbd',
    ultimateSummary: 'Non défini',
    summary:
      'Place un bouclier temporaire sur un allié (ou sur lui-même) dans sa zone 3 × 3 pour absorber la première attaque, capacité négative ou piège.',
    establishedMechanics: [
      'Protège n’importe quelle pièce alliée, y compris lui-même, dans une zone de 3 × 3 autour du Gardien ; impossible de protéger une pièce déjà protégée.',
      'L’adversaire connaît l’emplacement de la cible protégée, mais pas son identité.',
      'Dure 3 tours du propriétaire de la pièce protégée ; absorbe la 1re attaque ou capacité négative puis disparaît (les attaques suivantes passent, y compris le même tour).',
      'Contre un piège : annule l’effet et détruit le piège. Cooldown de 7 actions de joueurs, démarrant lorsque la protection disparaît.',
    ],
    openQuestions: [
      'Liste exhaustive des capacités qui ignorent éventuellement la protection ou donnent priorité à la capture.',
      'Ultime éventuel non défini.',
    ],
  },
  {
    id: 'piegeur',
    name: 'Piégeur',
    role: 'Contrôle des cases & pièges',
    category: 'defense',
    accent: 'amber',
    abilityName: 'Pose de piège',
    rangeSummary: 'Case libre (portée à définir)',
    durationCooldownSummary: 'Jusqu’au déclenchement · CD à définir',
    ultimateStatus: 'tbd',
    ultimateSummary: 'Non défini',
    summary:
      'Pose sur une case libre un piège visible des deux joueurs sous forme d’un petit rond illustré, dangereux pour les ennemis comme pour les alliés.',
    establishedMechanics: [
      'Un seul piège actif à la fois, placé sur une case libre ; visible des deux joueurs (petit rond illustré indiquant le type de piège).',
      'Alliés et ennemis peuvent le déclencher ; il reste sur le plateau jusqu’à son déclenchement ou sa destruction, puis disparaît immédiatement.',
      'Ne peut pas être déclenché volontairement par le Piégeur.',
      'Destructible par les bombes du Bombardier (y compris en diagonale) et par l’attaque d’Escanor ; si une pièce protégée le déclenche, la protection annule l’effet et le piège disparaît.',
    ],
    openQuestions: [
      'Types de pièges exacts, effets associés et méthode de choix du type.',
      'Portée de pose et cooldown commun.',
      'Ultime éventuel non défini.',
    ],
  },
  {
    id: 'illusionniste',
    name: 'Illusionniste',
    role: 'Imitation & tromperie',
    category: 'support',
    accent: 'cyan',
    abilityName: 'Imitation',
    rangeSummary: 'Allié en zone 3 × 3 autour de lui',
    durationCooldownSummary: '5 tours · CD à définir après fin',
    ultimateStatus: 'tbd',
    ultimateSummary: 'Non défini',
    summary:
      'Copie pendant cinq tours les déplacements et la capacité normale d’un allié proche, avec une annonce spéciale qui préserve l’emplacement de l’Illusionniste.',
    establishedMechanics: [
      'Choisit un allié en zone 3 × 3 : imite ses déplacements et sa capacité activable normale (jamais les passifs ni les Ultimes ; sur un Dummy, copie uniquement les déplacements).',
      'Annonce particulière : annonce « Imitation » et indique quel pion voit sa capacité imitée, sans révéler lequel de ses propres pions est l’Illusionniste.',
      'Dure 5 tours et permet d’utiliser la capacité copiée plusieurs fois selon son cooldown original ; à la fin, retrouve immédiatement ses attributs d’origine.',
      'Continue même si l’allié copié est capturé ; si l’Illusionniste est étourdi ou saboté, l’imitation continue mais il ne peut pas activer la capacité copiée.',
    ],
    openQuestions: [
      'Durée du cooldown (qui démarre après la fin des 5 tours d’imitation).',
      'Interaction avec les capacités à usage unique (ex. Provocateur) et détail exact des effets copiés.',
      'Ultime éventuel non défini.',
    ],
  },
  {
    id: 'saboteur',
    name: 'Saboteur',
    role: 'Neutralisation des capacités',
    category: 'offense',
    accent: 'crimson',
    abilityName: 'Sabotage',
    rangeSummary: 'Ennemi en zone 3 × 3 (même caché)',
    durationCooldownSummary: 'Effet 3 actions · CD 7 actions',
    ultimateStatus: 'tbd',
    ultimateSummary: 'Non défini',
    summary:
      'Verrouille toutes les capacités activables et Ultimes d’une pièce ennemie en zone 3 × 3 pendant trois actions, même si son identité demeure cachée.',
    establishedMechanics: [
      'Cible uniquement les pièces ennemies (même cachées) dans une zone de 3 × 3 autour du Saboteur ; impossible de saboter une pièce déjà sabotée.',
      'Bloque toutes les capacités activables, y compris les Ultimes ; ne bloque pas les capacités passives.',
      'Durée : 3 actions de joueurs au total. Cooldown : 7 actions de joueurs.',
      'Si la cible est protégée, la protection disparaît et le sabotage est annulé ; si le Saboteur est capturé après coup, le sabotage continue jusqu’à sa fin.',
    ],
    openQuestions: [
      'Éventuelles exceptions et résolution complète d’un sabotage bloqué par protection.',
      'Ultime éventuel non défini.',
    ],
  },
  {
    id: 'bodybuilder',
    name: 'Bodybuilder',
    role: 'Projection & repositionnement d’alliés',
    category: 'support',
    accent: 'amber',
    abilityName: 'Lancer',
    rangeSummary: 'Allié proche → case libre (min./max. à définir)',
    durationCooldownSummary: 'À définir',
    ultimateStatus: 'tbd',
    ultimateSummary: 'Non défini',
    summary:
      'Projette instantanément une pièce alliée proche vers une case libre, même par-dessus les murs, sans consommer l’action de la pièce lancée ni retirer son cache.',
    establishedMechanics: [
      'Sélectionne une pièce alliée à proximité et la lance instantanément vers une case libre (impossible sur une pièce ennemie).',
      'Peut lancer au-dessus des murs ; seule l’action du Bodybuilder est consommée.',
      'Peut lancer une pièce protégée, étourdie ou sabotée : tous ses effets actifs sont conservés et son cache physique reste en place.',
      'La portée du lancer est mesurée entre le Bodybuilder et la case d’arrivée.',
    ],
    openQuestions: [
      'Définir précisément « à proximité » pour la sélection de l’allié.',
      'Distances minimale et maximale définitives (2 à 5 cases évoquées comme exemple non figé) et cooldown.',
      'Cas où la pièce ciblée ne peut pas être lancée ; Ultime éventuel non défini.',
    ],
  },
  {
    id: 'escanor',
    name: 'Escanor',
    role: 'Attaque sur deux cases',
    category: 'offense',
    accent: 'amber',
    abilityName: 'Double frappe (provisoire)',
    rangeSummary: 'Les 2 cases devant lui',
    durationCooldownSummary: 'À définir',
    ultimateStatus: 'tbd',
    ultimateSummary: 'Non défini',
    summary:
      'Déclenche en une seule activation une double frappe obligatoire sur les deux cases situées devant lui, capable notamment de détruire les pièges du Piégeur.',
    establishedMechanics: [
      'Attaque obligatoirement les deux cases situées devant lui.',
      'Les deux attaques font partie de la même activation (1 action).',
      'Son attaque peut détruire les pièges du Piégeur.',
    ],
    openQuestions: [
      'Définition géométrique précise des deux cases situées devant lui.',
      'Effets exacts sur les pions, les protections, les murs et les alliés.',
      'Cooldown, résolution sur cible vide et Ultime éventuel.',
    ],
  },
  {
    id: 'provocateur',
    name: 'Provocateur',
    role: 'Redirection des capacités offensives',
    category: 'defense',
    accent: 'crimson',
    abilityName: 'Provocation',
    rangeSummary: 'Portée normale de la capacité ciblée',
    durationCooldownSummary: 'Prochain tour adverse · Usage unique',
    ultimateStatus: 'none',
    ultimateSummary: 'Aucun autre ultime défini',
    summary:
      'Capacité à usage unique : le Provocateur se démasque pour rediriger vers lui toutes les capacités offensives activables adverses durant le prochain tour ennemi.',
    establishedMechanics: [
      'Utilisable une seule fois par partie ; le Provocateur est démasqué lors de l’activation et l’effet vaut pour le prochain tour adverse.',
      'Concerne uniquement les capacités offensives activables (jamais les capacités défensives, passives ni les buffs sur alliés).',
      'L’adversaire annonce sa cible initiale avant redirection ; si le Provocateur n’est pas à portée normale, la capacité est annulée ; un effet multicible est entièrement redirigé vers lui.',
      'Si le Provocateur est capturé pendant le tour adverse, la provocation est annulée.',
    ],
    openQuestions: [
      'Clarifier si la provocation oblige l’adversaire à lancer une capacité offensive ou ne fait que détourner une capacité offensive choisie.',
      'Durée exacte de la révélation (cache retiré) du Provocateur après activation.',
    ],
  },
  {
    id: 'flash',
    name: 'Flash',
    role: 'Action supplémentaire & rapidité',
    category: 'support',
    accent: 'amber',
    abilityName: 'Mouvement rapide',
    rangeSummary: 'À définir',
    durationCooldownSummary: 'À définir',
    ultimateStatus: 'tbd',
    ultimateSummary: 'Non défini',
    summary:
      'Seule exception établie à la règle d’une action par tour : enchaîne un mouvement rapide avec un second déplacement ou l’activation d’une capacité.',
    establishedMechanics: [
      'Exception officielle à la règle d’une seule action par tour.',
      'Peut effectuer un mouvement rapide suivi d’un deuxième déplacement.',
      'Ou peut effectuer un mouvement rapide suivi de l’activation d’une capacité.',
    ],
    openQuestions: [
      'Caractéristiques et limites exactes du mouvement rapide.',
      'Cooldown éventuel et manière dont l’action supplémentaire s’intègre au comptage des actions.',
      'Ultime éventuel non défini.',
    ],
  },
];

export const BOARD_SCENARIOS: BoardScenario[] = [
  {
    id: 'deployment',
    shortLabel: 'Déploiement',
    title: 'Déploiement initial secret (2 premières rangées)',
    subtitle:
      'Chaque camp choisit son armée en secret (16 pions maximum, 1 exemplaire par spécial, 3 Dummies max au départ, 2 Ultimes différents) et la place sur ses deux premières lignes.',
    defaultPerspective: 'player1',
    pieces: [
      // Joueur 2 (lignes 9 et 8 -> row 0 et 1)
      { id: 'p2-1', characterId: 'builder', characterName: 'Builder', owner: 'player2', row: 0, col: 1 },
      { id: 'p2-2', characterId: 'bombardier', characterName: 'Bombardier', owner: 'player2', row: 0, col: 3 },
      { id: 'p2-3', characterId: 'sniper', characterName: 'Sniper', owner: 'player2', row: 0, col: 4 },
      { id: 'p2-4', characterId: 'resurrecteur', characterName: 'Résurrecteur', owner: 'player2', row: 0, col: 6 },
      { id: 'p2-5', characterId: 'revelateur', characterName: 'Révélateur', owner: 'player2', row: 1, col: 0 },
      { id: 'p2-6', characterId: 'dummy', characterName: 'Dummy', owner: 'player2', row: 1, col: 2 },
      { id: 'p2-7', characterId: 'gardien', characterName: 'Gardien', owner: 'player2', row: 1, col: 4 },
      { id: 'p2-8', characterId: 'assassin', characterName: 'Assassin / Ninja', owner: 'player2', row: 1, col: 5 },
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
        'Les deux armées sont déployées en secret sur leurs 2 premières rangées (16 pions maximum, max 3 Dummies initiaux, max 2 personnages distincts avec Ultime).',
      whatIsHidden:
        'En Vue Joueur 1, toutes les pièces adverses affichent une face masquée identique : vous ne connaissez ni l’identité de chaque pion ni la composition exacte de l’armée ennemie.',
      whatToMemorize:
        'Dès le premier mouvement ou la première capacité annoncée, mémorisez les déplacements pour distinguer les Dummies des pièces spéciales.',
    },
  },
  {
    id: 'reveal',
    shortLabel: 'Révélateur 3×3',
    title: 'Révélation physique (1 cible en 3 × 3) & synergie Sniper',
    subtitle:
      'Le Révélateur choisit une seule pièce ennemie dans une zone de 3 × 3 autour de lui pour retirer physiquement son cache pendant 2 tours, la rendant ciblable par le Sniper et l’Exécution de l’Assassin/Ninja.',
    defaultPerspective: 'player1',
    pieces: [
      {
        id: 'rev-p1',
        characterId: 'revelateur',
        characterName: 'Révélateur',
        owner: 'player1',
        row: 4,
        col: 4,
        verballyAnnounced: true,
        announcementNote:
          'A annoncé Révélation en E5 : son propre cache physique reste en place pour Joueur 2. CD de 5 actions après la fin des 2 tours.',
      },
      {
        id: 'rev-p1-sniper',
        characterId: 'sniper',
        characterName: 'Sniper',
        owner: 'player1',
        row: 7,
        col: 1,
        announcementNote:
          'Peut désormais viser D6 à travers tout le plateau car son cache est physiquement retiré (et aucun mur ne bloque la ligne).',
      },
      {
        id: 'rev-p1-assassin',
        characterId: 'assassin',
        characterName: 'Assassin / Ninja',
        owner: 'player1',
        row: 4,
        col: 2,
        announcementNote:
          'D6 est dans sa zone 3 × 3 et sans cache : l’Exécution normale est désormais possible.',
      },
      {
        id: 'rev-p2-1',
        characterId: 'bombardier',
        characterName: 'Bombardier',
        owner: 'player2',
        row: 3,
        col: 3,
        physicallyRevealed: true,
        revealReason:
          'Seule cible choisie par le Révélateur dans sa zone 3 × 3 : cache retiré pendant 2 tours.',
      },
      {
        id: 'rev-p2-2',
        characterId: 'dummy',
        characterName: 'Dummy',
        owner: 'player2',
        row: 3,
        col: 5,
        announcementNote:
          'Bien que présent dans la zone 3 × 3 autour du Révélateur, son cache reste fermé car le Révélateur ne choisit qu’une seule pièce ennemie.',
      },
      {
        id: 'rev-p2-3',
        characterId: 'saboteur',
        characterName: 'Saboteur',
        owner: 'player2',
        row: 1,
        col: 6,
      },
    ],
    highlights: [
      { row: 3, col: 3, type: 'reveal-zone' },
      { row: 3, col: 4, type: 'reveal-zone', label: '3×3' },
      { row: 3, col: 5, type: 'reveal-zone' },
      { row: 4, col: 3, type: 'reveal-zone' },
      { row: 4, col: 4, type: 'reveal-zone' },
      { row: 4, col: 5, type: 'reveal-zone' },
      { row: 5, col: 3, type: 'reveal-zone' },
      { row: 5, col: 4, type: 'reveal-zone' },
      { row: 5, col: 5, type: 'reveal-zone' },
    ],
    verbalAnnouncement: {
      speaker: 'player1',
      text: '« J’active Révélation avec mon Révélateur en E5, et je cible la pièce en D6. »',
      maskRemainsOn: true,
    },
    commentary: {
      whatHappened:
        'Dans la zone 3 × 3 autour du Révélateur (D4–F6), seule la pièce choisie en D6 (Bombardier) perd son cache physique pendant 2 tours. Le cooldown de 5 actions commencera après ces 2 tours.',
      whatIsHidden:
        'F6 est pourtant dans le 3 × 3 mais reste masquée (1 seule cible). En Vue Joueur 2, le Révélateur en E5 garde lui aussi son cache physique fermé malgré son annonce.',
      whatToMemorize:
        'Distinction clé : le Sniper (B2) et l’Exécution normale de l’Assassin/Ninja (C5) ne peuvent frapper D6 que parce que son cache est physiquement retiré — connaître une identité par annonce ne suffit pas.',
    },
  },
  {
    id: 'wall-phantom',
    shortLabel: 'Mur & Phantom',
    title: 'Mur unique du Builder (5 actions) vs Phantom & Sniper',
    subtitle:
      'Un Builder ne peut maintenir qu’un seul mur normal à la fois (durée : 5 actions). Il bloque déplacements et tirs du Sniper, mais le Phantom le traverse passivement sans annonce.',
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
        announcementNote:
          'A posé son unique mur normal en E5 (5 actions). Son cache physique reste en place.',
      },
      { id: 'wp-p2-g', characterId: 'gardien', characterName: 'Gardien', owner: 'player2', row: 2, col: 3 },
      {
        id: 'wp-p2-d',
        characterId: 'dummy',
        characterName: 'Dummy',
        owner: 'player2',
        row: 2,
        col: 4,
        physicallyRevealed: true,
        revealReason: 'Même démasqué, protégé du Sniper en E2 par le mur en E5.',
      },
      {
        id: 'wp-phantom',
        characterId: 'phantom',
        characterName: 'Phantom',
        owner: 'player1',
        row: 5,
        col: 4,
        announcementNote:
          'Traversée spectrale (passif, sans annonce) : franchit le mur en E5 en consommant son action de déplacement.',
      },
      {
        id: 'wp-p1-sniper',
        characterId: 'sniper',
        characterName: 'Sniper',
        owner: 'player1',
        row: 7,
        col: 4,
        announcementNote: 'Tir de précision bloqué complètement par le mur du Builder en E5.',
      },
      { id: 'wp-p1-bb', characterId: 'bodybuilder', characterName: 'Bodybuilder', owner: 'player1', row: 5, col: 2 },
    ],
    highlights: [
      { row: 4, col: 4, type: 'wall', label: 'Mur' },
      { row: 5, col: 4, type: 'phantom-path' },
      { row: 3, col: 4, type: 'phantom-path', label: 'Passe' },
      { row: 6, col: 4, type: 'sniper-blocked', label: 'Bloqué' },
    ],
    verbalAnnouncement: {
      speaker: 'player2',
      text: '« J’active Construction d’un mur avec mon Builder en E6, sur la case libre E5. »',
      maskRemainsOn: true,
    },
    commentary: {
      whatHappened:
        'Le Builder (E6) érige un seul mur normal sur la case libre E5 (durée : 5 actions de joueurs). Ce mur bloque totalement le tir du Sniper (E2), alors que le Phantom (E4) le traverse passivement sans annonce (en dépensant son action).',
      whatIsHidden:
        'En Vue Joueur 1, le Builder conserve son cache malgré son annonce. En Vue Joueur 2, le Phantom reste masqué : seul son passage à travers le mur trahit sa nature par déduction.',
      whatToMemorize:
        'Un Builder ne peut pas construire un second mur normal tant que E5 existe. Le Bodybuilder (C4) peut aussi lancer un allié par-dessus ce mur, et le Bombardier peut le détruire en le visant directement.',
    },
  },
  {
    id: 'bombardier',
    shortLabel: 'Bombe en X',
    title: 'Bombe en X du Bombardier : centre, diagonales, pièges et tir ami',
    subtitle:
      'Lancée même par-dessus les murs (CD 7 actions), la bombe élimine au centre, élimine les Dummies et étourdit les personnages en diagonale, détruit les pièges et frappe aussi les alliés.',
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
        announcementNote: 'A annoncé Bombe sur E6 : cache physique conservé. Cooldown : 7 actions.',
      },
      {
        id: 'bm-p1-ally',
        characterId: 'flash',
        characterName: 'Flash',
        owner: 'player1',
        row: 2,
        col: 5,
        announcementNote:
          'Tir ami : en F7 (diagonale), cet allié non protégé subit aussi l’étourdissement de la bombe.',
      },
      {
        id: 'bm-p2-c',
        characterId: 'escanor',
        characterName: 'Escanor',
        owner: 'player2',
        row: 3,
        col: 4,
        announcementNote: 'Case centrale E6 : éliminé immédiatement (non protégé).',
      },
      {
        id: 'bm-p2-d1',
        characterId: 'saboteur',
        characterName: 'Saboteur',
        owner: 'player2',
        row: 2,
        col: 3,
        announcementNote: 'Diagonale D7 : personnage non protégé → étourdi.',
      },
      {
        id: 'bm-p2-d2',
        characterId: 'dummy',
        characterName: 'Dummy',
        owner: 'player2',
        row: 4,
        col: 5,
        announcementNote: 'Diagonale F5 : un Dummy est éliminé même sur une case diagonale.',
      },
      {
        id: 'bm-p2-safe',
        characterId: 'gardien',
        characterName: 'Gardien',
        owner: 'player2',
        row: 3,
        col: 3,
        announcementNote: 'Case orthogonale D6 : totalement épargnée par l’explosion en X.',
      },
    ],
    highlights: [
      { row: 3, col: 4, type: 'bomb-center', label: 'Centre' },
      { row: 2, col: 3, type: 'bomb-diagonal', label: 'Étourdi' },
      { row: 2, col: 5, type: 'bomb-diagonal', label: 'Tir ami' },
      { row: 4, col: 3, type: 'trap', label: 'Piège ✕' },
      { row: 4, col: 5, type: 'bomb-diagonal', label: 'Dummy ✕' },
      { row: 2, col: 4, type: 'bomb-safe', label: 'Sauf' },
      { row: 4, col: 4, type: 'bomb-safe', label: 'Sauf' },
      { row: 3, col: 3, type: 'bomb-safe', label: 'Sauf' },
      { row: 3, col: 5, type: 'bomb-safe', label: 'Sauf' },
    ],
    verbalAnnouncement: {
      speaker: 'player1',
      text: '« J’active Bombe avec mon Bombardier en E2, et je cible la case E6. »',
      maskRemainsOn: true,
    },
    commentary: {
      whatHappened:
        'Centre E6 : Escanor est éliminé (s’il était protégé, seule la protection tomberait). Diagonales : le Saboteur (D7) et l’allié Flash (F7) sont étourdis, le Dummy (F5) est éliminé et le piège en D5 est détruit. D6 (orthogonale) est épargnée.',
      whatIsHidden:
        'Les pièces cachées sont touchées sans que l’explosion ne retire leur cache. Si le Bombardier vise directement un mur, il détruit 1 mur (un mur en diagonale n’est jamais détruit).',
      whatToMemorize:
        'Attention au tir ami : vos propres pièces (y compris le Bombardier lui-même) subissent les mêmes effets. Cooldown partagé de 7 actions de joueurs.',
    },
  },
  {
    id: 'provocateur',
    shortLabel: 'Provocation',
    title: 'Provocateur (usage unique) : démasqué & redirection offensive',
    subtitle:
      'Utilisable une seule fois par partie, la Provocation démasque le Provocateur et redirige vers lui toutes les capacités offensives activables adverses durant le prochain tour ennemi.',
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
        revealReason:
          'Démasqué lors de l’activation de Provocation (usage unique · durée exacte de révélation à préciser).',
      },
      { id: 'pr-p1-e', characterId: 'escanor', characterName: 'Escanor', owner: 'player1', row: 5, col: 2 },
      { id: 'pr-p1-f', characterId: 'flash', characterName: 'Flash', owner: 'player1', row: 6, col: 5 },
      { id: 'pr-p2-s', characterId: 'saboteur', characterName: 'Saboteur', owner: 'player2', row: 2, col: 3 },
      { id: 'pr-p2-b', characterId: 'bombardier', characterName: 'Bombardier', owner: 'player2', row: 2, col: 5 },
      { id: 'pr-p2-g', characterId: 'gardien', characterName: 'Gardien', owner: 'player2', row: 1, col: 4 },
    ],
    highlights: [
      { row: 4, col: 4, type: 'provoke-source', label: 'Cible' },
      { row: 2, col: 3, type: 'provoke-redirect', label: 'Dévié' },
      { row: 2, col: 5, type: 'provoke-redirect', label: 'Dévié' },
      { row: 3, col: 4, type: 'provoke-redirect' },
    ],
    verbalAnnouncement: {
      speaker: 'player1',
      text: '« J’active Provocation avec mon Provocateur en E5 (usage unique) : mon pion est démasqué pour le prochain tour adverse. »',
      maskRemainsOn: false,
      maskStatusLabel: 'Pion démasqué (usage unique)',
    },
    commentary: {
      whatHappened:
        'Durant le prochain tour adverse, toute capacité offensive activable (y compris multicible) est redirigée vers E5 après que l’adversaire a annoncé sa cible initiale. Si E5 est hors portée normale, la capacité est annulée.',
      whatIsHidden:
        'Les alliés en C4 et F3 restent masqués. Les capacités défensives, passives ou bénéfiques aux alliés (comme Protection du Gardien en E8) ne sont pas détournées.',
      whatToMemorize:
        'Si le Provocateur est capturé pendant le tour adverse, la provocation est immédiatement annulée. Point ouvert du règlement : confirmer la durée de révélation et si l’adversaire est contraint d’attaquer.',
    },
  },
  {
    id: 'maison-protection',
    shortLabel: 'Maison & Protection',
    title: 'Ultime Maison du Builder, Protection du Gardien & Piège visible',
    subtitle:
      'L’Ultime Maison enferme un allié derrière 4 murs (7 actions), le Gardien protège sans dévoiler l’identité de l’allié (3 tours) et le piège du Piégeur reste visible des deux camps.',
    defaultPerspective: 'player1',
    pieces: [
      {
        id: 'mp-builder',
        characterId: 'builder',
        characterName: 'Builder',
        owner: 'player2',
        row: 2,
        col: 2,
        verballyAnnounced: true,
        announcementNote: 'A activé son Ultime Maison (jauge remise à 0, seuil suivant +1).',
      },
      {
        id: 'mp-sniper',
        characterId: 'sniper',
        characterName: 'Sniper',
        owner: 'player2',
        row: 2,
        col: 4,
        announcementNote: 'Enfermé par les 4 murs de la Maison pendant 7 actions de joueurs.',
      },
      {
        id: 'mp-gardien',
        characterId: 'gardien',
        characterName: 'Gardien',
        owner: 'player1',
        row: 5,
        col: 2,
        verballyAnnounced: true,
        announcementNote:
          'A protégé D4 dans sa zone 3 × 3 (3 tours du protégé ; CD 7 actions après disparition).',
      },
      {
        id: 'mp-protected',
        characterId: 'resurrecteur',
        characterName: 'Résurrecteur',
        owner: 'player1',
        row: 5,
        col: 3,
        isProtected: true,
        protectionNote:
          'Protégé pour 3 tours : Joueur 2 voit que D4 est protégé, mais ignore son identité. Absorbe la 1re attaque, capacité négative ou piège.',
      },
      {
        id: 'mp-piegeur',
        characterId: 'piegeur',
        characterName: 'Piégeur',
        owner: 'player2',
        row: 4,
        col: 7,
        verballyAnnounced: true,
        announcementNote: 'A posé son unique piège actif en F4 (visible des deux camps).',
      },
    ],
    highlights: [
      { row: 1, col: 4, type: 'maison-wall', label: 'Maison' },
      { row: 3, col: 4, type: 'maison-wall', label: 'Maison' },
      { row: 2, col: 3, type: 'maison-wall', label: 'Maison' },
      { row: 2, col: 5, type: 'maison-wall', label: 'Maison' },
      { row: 4, col: 1, type: 'guard-zone' },
      { row: 4, col: 2, type: 'guard-zone' },
      { row: 4, col: 3, type: 'guard-zone' },
      { row: 5, col: 1, type: 'guard-zone' },
      { row: 5, col: 2, type: 'guard-zone' },
      { row: 5, col: 3, type: 'guard-zone' },
      { row: 6, col: 1, type: 'guard-zone' },
      { row: 6, col: 2, type: 'guard-zone' },
      { row: 6, col: 3, type: 'guard-zone' },
      { row: 5, col: 5, type: 'trap', label: 'Piège' },
    ],
    verbalAnnouncement: {
      speaker: 'player1',
      text: '« J’active Protection avec mon Gardien en C4, et je protège ma pièce en D4. »',
      maskRemainsOn: true,
    },
    commentary: {
      whatHappened:
        'En haut, la Maison enferme la pièce en E7 derrière 4 murs pendant 7 actions (le Bombardier doit les détruire un par un). En bas, le Gardien (C4) protège D4 (3 tours du protégé) tandis qu’un piège visible occupe F4.',
      whatIsHidden:
        'Basculez en Vue Joueur 2 : vous voyez que D4 est protégé (repère bleu visible), mais son identité de Résurrecteur reste masquée ! De même, le pion enfermé en E7 reste masqué pour Joueur 1.',
      whatToMemorize:
        'Le piège en F4 (petit rond illustré visible par les deux camps) se déclenche sur alliés comme ennemis. Si la pièce protégée D4 marche dessus, la protection annule l’effet et le piège disparaît.',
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
      '« Sur ce plateau de quatre-vingt-une cases, on voit les pièces adverses… mais pas ce qu’elles sont. »',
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
      'Montage sec en quatre temps : une onde cyan 3 × 3 du Révélateur soulève le cache d’une cible pour ouvrir la ligne au Sniper ; un mur du Builder s’élève aussitôt traversé par le Phantom ; une bombe en X rouge frappe centre et diagonales ; le Provocateur se démasque pour attirer l’assaut.',
    audioCue: 'Percussions minimalistes synchronisées à chaque capacité, montée rythmique maîtrisée.',
    voiceover:
      '« Démasque une cible pour deux tours. Bâtis un mur ou traverse-le. Frappe en X. Tombe le masque pour détourner l’assaut. Et n’oublie jamais : une capacité ratée consomme ton tour. »',
  },
  {
    id: 'seq-5',
    index: '05',
    timecode: '00:42 – 00:52',
    title: 'Jauge collective et capture totale',
    visualDirection:
      'Cinq pièces capturées s’alignent hors du plateau. Un repère doré passe de 5 à 6, puis 7. Sur le 9 × 9, l’étau se resserre sur les dernières silhouettes encore masquées.',
    audioCue: 'Crescendo sourd coupé net sur la cinquième capture.',
    voiceover:
      '« Pas de Roi à protéger. Cinq captures ouvrent un Ultime… puis six, puis sept. Pour gagner, il faudra capturer jusqu’à la dernière pièce. »',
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
