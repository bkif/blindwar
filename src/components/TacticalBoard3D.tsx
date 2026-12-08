import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Compass, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import {
  BOARD_COLUMNS,
  BOARD_ROWS,
  BOARD_SIZE,
  type CharacterId,
  type PlayerSide,
} from '../data/blindWarData';
import {
  CHARACTER_DISPLAY_NAMES,
  type Coord,
  type DemoGameState,
  type DemoPiece,
} from '../game/blindWarEngine';

export interface TacticalBoard3DProps {
  gameState: DemoGameState;
  activeViewer: PlayerSide;
  refereePeek: boolean;
  privacyCurtainActive: boolean;
  selectedPieceId: string | null;
  legalMoveSet: Set<string>;
  abilityTargetSet: Set<string>;
  ultimateTargetSet: Set<string>;
  previewCenterSet: Set<string>;
  previewSecondarySet: Set<string>;
  lastEffectSet: Set<string>;
  deductionNotes: Record<string, CharacterId>;
  onCellClick: (row: number, col: number) => void;
  onCellHover: (coord: Coord | null) => void;
  onWebGLError?: () => void;
}

function coordKey(row: number, col: number): string {
  return `${row}-${col}`;
}

function boardToWorld(row: number, col: number): { x: number; z: number } {
  return { x: col - 4, z: row - 4 };
}

/** Dessine un emblème géométrique net sur un Canvas 2D pour les faces des pions 3D. */
function drawCharacterGlyph(
  ctx: CanvasRenderingContext2D,
  charId: CharacterId | 'masked',
  cx: number,
  cy: number,
  r: number,
  strokeColor: string,
) {
  ctx.save();
  ctx.strokeStyle = strokeColor;
  ctx.fillStyle = strokeColor;
  ctx.lineWidth = r * 0.13;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (charId) {
    case 'masked': {
      ctx.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const a = (Math.PI / 3) * i - Math.PI / 2;
        const x = cx + Math.cos(a) * r * 0.85;
        const y = cy + Math.sin(a) * r * 0.85;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.font = `700 ${Math.round(r * 0.9)}px "IBM Plex Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', cx, cy + r * 0.05);
      break;
    }
    case 'revelateur': {
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.9, cy);
      ctx.quadraticCurveTo(cx, cy - r * 0.72, cx + r * 0.9, cy);
      ctx.quadraticCurveTo(cx, cy + r * 0.72, cx - r * 0.9, cy);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.28, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'builder': {
      const w = r * 1.45;
      const h = r * 1.1;
      ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
      ctx.beginPath();
      ctx.moveTo(cx - w / 2, cy - h * 0.12);
      ctx.lineTo(cx + w / 2, cy - h * 0.12);
      ctx.moveTo(cx - w / 2, cy + h * 0.22);
      ctx.lineTo(cx + w / 2, cy + h * 0.22);
      ctx.moveTo(cx, cy - h / 2);
      ctx.lineTo(cx, cy - h * 0.12);
      ctx.moveTo(cx - w * 0.22, cy - h * 0.12);
      ctx.lineTo(cx - w * 0.22, cy + h * 0.22);
      ctx.moveTo(cx + w * 0.22, cy - h * 0.12);
      ctx.lineTo(cx + w * 0.22, cy + h * 0.22);
      ctx.stroke();
      break;
    }
    case 'bombardier': {
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.75, cy - r * 0.75);
      ctx.lineTo(cx + r * 0.75, cy + r * 0.75);
      ctx.moveTo(cx + r * 0.75, cy - r * 0.75);
      ctx.lineTo(cx - r * 0.75, cy + r * 0.75);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'phantom': {
      ctx.setLineDash([r * 0.22, r * 0.18]);
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.85);
      ctx.lineTo(cx, cy + r * 0.85);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.75, cy);
      ctx.lineTo(cx + r * 0.7, cy);
      ctx.moveTo(cx + r * 0.35, cy - r * 0.35);
      ctx.lineTo(cx + r * 0.75, cy);
      ctx.lineTo(cx + r * 0.35, cy + r * 0.35);
      ctx.stroke();
      break;
    }
    case 'gardien': {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.85);
      ctx.lineTo(cx + r * 0.7, cy - r * 0.45);
      ctx.lineTo(cx + r * 0.7, cy + r * 0.15);
      ctx.quadraticCurveTo(cx + r * 0.45, cy + r * 0.7, cx, cy + r * 0.9);
      ctx.quadraticCurveTo(cx - r * 0.45, cy + r * 0.7, cx - r * 0.7, cy + r * 0.15);
      ctx.lineTo(cx - r * 0.7, cy - r * 0.45);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.35);
      ctx.lineTo(cx, cy + r * 0.4);
      ctx.moveTo(cx - r * 0.32, cy);
      ctx.lineTo(cx + r * 0.32, cy);
      ctx.stroke();
      break;
    }
    case 'sniper': {
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.92);
      ctx.lineTo(cx, cy - r * 0.35);
      ctx.moveTo(cx, cy + r * 0.35);
      ctx.lineTo(cx, cy + r * 0.92);
      ctx.moveTo(cx - r * 0.92, cy);
      ctx.lineTo(cx - r * 0.35, cy);
      ctx.moveTo(cx + r * 0.35, cy);
      ctx.lineTo(cx + r * 0.92, cy);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.14, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'assassin': {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.88);
      ctx.lineTo(cx + r * 0.48, cy);
      ctx.lineTo(cx, cy + r * 0.88);
      ctx.lineTo(cx - r * 0.48, cy);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.45);
      ctx.lineTo(cx, cy + r * 0.45);
      ctx.stroke();
      break;
    }
    case 'saboteur': {
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.55, cy - r * 0.55);
      ctx.lineTo(cx + r * 0.55, cy + r * 0.55);
      ctx.stroke();
      break;
    }
    case 'provocateur': {
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.88);
      ctx.lineTo(cx, cy - r * 0.42);
      ctx.moveTo(cx, cy + r * 0.88);
      ctx.lineTo(cx, cy + r * 0.42);
      ctx.moveTo(cx - r * 0.88, cy);
      ctx.lineTo(cx - r * 0.42, cy);
      ctx.moveTo(cx + r * 0.88, cy);
      ctx.lineTo(cx + r * 0.42, cy);
      ctx.stroke();
      break;
    }
    case 'resurrecteur': {
      ctx.beginPath();
      ctx.moveTo(cx, cy + r * 0.65);
      ctx.lineTo(cx, cy - r * 0.65);
      ctx.moveTo(cx - r * 0.38, cy - r * 0.25);
      ctx.lineTo(cx, cy - r * 0.65);
      ctx.lineTo(cx + r * 0.38, cy - r * 0.25);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + r * 0.25, r * 0.62, 0.2, Math.PI - 0.2);
      ctx.stroke();
      break;
    }
    case 'piegeur': {
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.78, cy + r * 0.25);
      ctx.lineTo(cx - r * 0.4, cy - r * 0.25);
      ctx.lineTo(cx, cy + r * 0.18);
      ctx.lineTo(cx + r * 0.4, cy - r * 0.25);
      ctx.lineTo(cx + r * 0.78, cy + r * 0.25);
      ctx.moveTo(cx - r * 0.78, cy + r * 0.6);
      ctx.lineTo(cx + r * 0.78, cy + r * 0.6);
      ctx.stroke();
      break;
    }
    case 'escanor': {
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.38, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i += 1) {
        const a = (Math.PI / 4) * i;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r * 0.56, cy + Math.sin(a) * r * 0.56);
        ctx.lineTo(cx + Math.cos(a) * r * 0.88, cy + Math.sin(a) * r * 0.88);
        ctx.stroke();
      }
      break;
    }
    case 'flash': {
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.15, cy - r * 0.85);
      ctx.lineTo(cx - r * 0.55, cy + r * 0.08);
      ctx.lineTo(cx, cy + r * 0.08);
      ctx.lineTo(cx - r * 0.15, cy + r * 0.85);
      ctx.lineTo(cx + r * 0.55, cy - r * 0.08);
      ctx.lineTo(cx, cy - r * 0.08);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'bodybuilder': {
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.75, cy);
      ctx.lineTo(cx + r * 0.75, cy);
      ctx.moveTo(cx - r * 0.6, cy - r * 0.45);
      ctx.lineTo(cx - r * 0.6, cy + r * 0.45);
      ctx.moveTo(cx + r * 0.6, cy - r * 0.45);
      ctx.lineTo(cx + r * 0.6, cy + r * 0.45);
      ctx.stroke();
      break;
    }
    case 'illusionniste': {
      ctx.strokeRect(cx - r * 0.68, cy - r * 0.55, r * 0.85, r * 0.85);
      ctx.setLineDash([r * 0.18, r * 0.15]);
      ctx.strokeRect(cx - r * 0.15, cy - r * 0.25, r * 0.85, r * 0.85);
      ctx.setLineDash([]);
      break;
    }
    case 'dummy': {
      ctx.setLineDash([r * 0.2, r * 0.16]);
      ctx.strokeRect(cx - r * 0.62, cy - r * 0.62, r * 1.24, r * 1.24);
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

/** Crée une CanvasTexture haute définition pour une face de pion 3D (emblème ou cache). */
function createPieceFaceTexture(
  kind: 'emblem' | 'cache',
  charId: CharacterId | 'masked',
  owner: PlayerSide,
  labelText: string,
  physicallyRevealed: boolean,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  const accent = owner === 'player1' ? '#F0B84D' : '#4CC9F8';
  const bgTop = kind === 'cache' ? '#131A27' : owner === 'player1' ? '#252E42' : '#162D45';
  const bgBot = '#0D131F';

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Bordure gravée
  ctx.strokeStyle = physicallyRevealed ? '#F43F5E' : kind === 'cache' ? '#475569' : accent;
  ctx.lineWidth = physicallyRevealed ? 12 : 8;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  if (kind === 'cache') {
    // Motif discret de cache physique opaque
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(28, 28);
    ctx.lineTo(228, 292);
    ctx.moveTo(228, 28);
    ctx.lineTo(28, 292);
    ctx.stroke();

    drawCharacterGlyph(ctx, 'masked', 128, 126, 66, '#94A3B8');

    ctx.fillStyle = labelText.startsWith('?') ? '#38BDF8' : '#94A3B8';
    ctx.font = '700 32px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, 128, 256);
  } else {
    drawCharacterGlyph(ctx, charId, 128, 122, 72, accent);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText.slice(0, 9), 128, 248);

    if (physicallyRevealed) {
      ctx.fillStyle = '#F43F5E';
      ctx.font = '700 20px "IBM Plex Mono", monospace';
      ctx.fillText('DÉMASQUÉ', 128, 290);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Crée une texture numérique pour le dessus d'un mur 3D. */
function createWallTopTexture(kind: 'normal' | 'maison', remaining: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = kind === 'maison' ? '#2A2111' : '#1B1F2A';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = kind === 'maison' ? '#F5C45E' : '#E5A93C';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 112, 112);

  ctx.fillStyle = '#E5A93C';
  ctx.font = '700 26px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(kind === 'maison' ? 'MAISON' : 'MUR', 64, 42);

  ctx.fillStyle = '#F3F5F8';
  ctx.font = '700 44px "IBM Plex Mono", monospace';
  ctx.fillText(String(remaining), 64, 88);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Crée une bande de coordonnées gravées pour la bordure du plateau 3D. */
function createCoordStripTexture(labels: readonly (string | number)[]): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#9AA5B8';
  ctx.font = '600 32px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const step = canvas.width / labels.length;
  labels.forEach((lbl, idx) => {
    ctx.fillText(String(lbl), step * idx + step / 2, 34);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface Piece3DEntry {
  group: THREE.Group;
  frontMat: THREE.MeshStandardMaterial;
  backMat: THREE.MeshStandardMaterial;
  cacheHood: THREE.Mesh;
  shieldGroup: THREE.Group;
  stunHalo: THREE.Mesh;
  sabotageRing: THREE.Mesh;
  selectRing: THREE.Mesh;
  revealBeacon: THREE.Mesh;
  textureKey: string;
  targetPos: THREE.Vector3;
  startPos: THREE.Vector3;
  animProgress: number;
}

interface Wall3DEntry {
  group: THREE.Group;
  topMat: THREE.MeshStandardMaterial;
  lastKey: string;
  spawnProgress: number;
}

interface Trap3DEntry {
  group: THREE.Group;
  ring: THREE.Mesh;
}

export function TacticalBoard3D(props: TacticalBoard3DProps) {
  const {
    gameState,
    activeViewer,
    refereePeek,
    privacyCurtainActive,
    selectedPieceId,
    legalMoveSet,
    abilityTargetSet,
    ultimateTargetSet,
    previewCenterSet,
    previewSecondarySet,
    lastEffectSet,
    deductionNotes,
    onCellClick,
    onCellHover,
    onWebGLError,
  } = props;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState(true);

  // Refs pour callbacks toujours frais dans la boucle Three.js sans recréer le renderer
  const callbacksRef = useRef({ onCellClick, onCellHover, onWebGLError });
  callbacksRef.current = { onCellClick, onCellHover, onWebGLError };

  // Refs de la scène Three.js
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    tileOverlays: Map<string, { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }>;
    tileMeshes: THREE.Mesh[];
    pieceMap: Map<string, Piece3DEntry>;
    wallMap: Map<string, Wall3DEntry>;
    trapMap: Map<string, Trap3DEntry>;
    textureCache: Map<string, THREE.CanvasTexture>;
    cameraTarget: { theta: number; phi: number; radius: number };
    cameraCurrent: { theta: number; phi: number; radius: number };
  } | null>(null);

  // Initialisation unique de la scène WebGL
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      callbacksRef.current.onWebGLError?.();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 600, container.clientHeight || 520);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#080B11');
    scene.fog = new THREE.FogExp2('#080B11', 0.022);

    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || 600) / (container.clientHeight || 520),
      0.1,
      80,
    );

    // Éclairage cinématique de plateau tactique
    const hemiLight = new THREE.HemisphereLight('#DCE7FA', '#182032', 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF5E2', 1.85);
    keyLight.position.set(6, 13, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 30;
    keyLight.shadow.camera.left = -7;
    keyLight.shadow.camera.right = 7;
    keyLight.shadow.camera.top = 7;
    keyLight.shadow.camera.bottom = -7;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const cyanRim = new THREE.DirectionalLight('#38BDF8', 0.95);
    cyanRim.position.set(-7, 8, -8);
    scene.add(cyanRim);

    const amberFill = new THREE.DirectionalLight('#E5A93C', 0.75);
    amberFill.position.set(-5, 6, 8);
    scene.add(amberFill);

    // Socle / Cadre du plateau 9×9
    const boardGroup = new THREE.Group();
    scene.add(boardGroup);

    const plinthGeo = new THREE.BoxGeometry(10.35, 0.42, 10.35);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: '#0D121D',
      roughness: 0.45,
      metalness: 0.55,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.25;
    plinth.receiveShadow = true;
    boardGroup.add(plinth);

    // Liseré métallique ambré autour du cadre
    const rimGeo = new THREE.BoxGeometry(9.26, 0.06, 9.26);
    const rimMat = new THREE.MeshStandardMaterial({
      color: '#E5A93C',
      roughness: 0.35,
      metalness: 0.75,
    });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.position.y = -0.04;
    boardGroup.add(rim);

    // Coordonnées gravées A–I (col A à gauche, col I à droite) et 9–1 (ligne 9 en haut, ligne 1 en bas)
    const colTex = createCoordStripTexture(BOARD_COLUMNS);
    const rowTex = createCoordStripTexture(BOARD_ROWS);
    const colMat = new THREE.MeshBasicMaterial({ map: colTex, transparent: true, opacity: 0.9 });
    const rowMat = new THREE.MeshBasicMaterial({ map: rowTex, transparent: true, opacity: 0.9 });

    const stripGeo = new THREE.PlaneGeometry(9, 0.48);
    const southStrip = new THREE.Mesh(stripGeo, colMat);
    southStrip.rotation.x = -Math.PI / 2;
    southStrip.position.set(0, -0.025, 4.86);
    boardGroup.add(southStrip);

    const northStrip = new THREE.Mesh(stripGeo, colMat);
    northStrip.rotation.x = -Math.PI / 2;
    northStrip.position.set(0, -0.025, -4.86);
    boardGroup.add(northStrip);

    const westStrip = new THREE.Mesh(stripGeo, rowMat);
    westStrip.rotation.x = -Math.PI / 2;
    westStrip.rotation.z = -Math.PI / 2;
    westStrip.position.set(-4.86, -0.025, 0);
    boardGroup.add(westStrip);

    const eastStrip = new THREE.Mesh(stripGeo, rowMat);
    eastStrip.rotation.x = -Math.PI / 2;
    eastStrip.rotation.z = -Math.PI / 2;
    eastStrip.position.set(4.86, -0.025, 0);
    boardGroup.add(eastStrip);

    // 81 cases 3D individuelles + overlays lumineux
    const tileGeo = new THREE.BoxGeometry(0.95, 0.08, 0.95);
    const overlayGeo = new THREE.PlaneGeometry(0.88, 0.88);
    const lightTileMat = new THREE.MeshStandardMaterial({
      color: '#172033',
      roughness: 0.52,
      metalness: 0.22,
    });
    const darkTileMat = new THREE.MeshStandardMaterial({
      color: '#0F1522',
      roughness: 0.58,
      metalness: 0.2,
    });

    const tileOverlays = new Map<string, { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }>();
    const tileMeshes: THREE.Mesh[] = [];

    for (let r = 0; r < BOARD_SIZE; r += 1) {
      for (let c = 0; c < BOARD_SIZE; c += 1) {
        const { x, z } = boardToWorld(r, c);
        const isDark = (r + c) % 2 === 1;
        const tile = new THREE.Mesh(tileGeo, isDark ? darkTileMat : lightTileMat);
        tile.position.set(x, -0.02, z);
        tile.receiveShadow = true;
        tile.userData = { row: r, col: c };
        boardGroup.add(tile);
        tileMeshes.push(tile);

        const ovMat = new THREE.MeshBasicMaterial({
          color: '#E5A93C',
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });
        const overlay = new THREE.Mesh(overlayGeo, ovMat);
        overlay.rotation.x = -Math.PI / 2;
        overlay.position.set(x, 0.026, z);
        boardGroup.add(overlay);
        tileOverlays.set(coordKey(r, c), { mesh: overlay, mat: ovMat });
      }
    }

    const cameraTarget = { theta: 0, phi: 0.72, radius: 14.4 };
    const cameraCurrent = { ...cameraTarget };

    sceneRef.current = {
      scene,
      camera,
      renderer,
      tileOverlays,
      tileMeshes,
      pieceMap: new Map(),
      wallMap: new Map(),
      trapMap: new Map(),
      textureCache: new Map(),
      cameraTarget,
      cameraCurrent,
    };

    // Interaction souris / tactile : orbite au glisser, raycast au clic / survol
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let dragDistance = 0;
    let prevX = 0;
    let prevY = 0;
    let lastHoveredKey: string | null = null;

    const getHitCoord = (clientX: number, clientY: number): Coord | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(tileMeshes, false);
      if (hits.length > 0) {
        const data = hits[0]!.object.userData as { row: number; col: number };
        return { row: data.row, col: data.col };
      }
      return null;
    };

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDistance = 0;
      prevX = e.clientX;
      prevY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        prevX = e.clientX;
        prevY = e.clientY;
        dragDistance += Math.hypot(dx, dy);
        if (dragDistance > 5) {
          cameraTarget.theta -= dx * 0.007;
          cameraTarget.phi = Math.max(0.24, Math.min(1.18, cameraTarget.phi - dy * 0.006));
        }
        return;
      }

      const hit = getHitCoord(e.clientX, e.clientY);
      const nextKey = hit ? coordKey(hit.row, hit.col) : null;
      if (nextKey !== lastHoveredKey) {
        lastHoveredKey = nextKey;
        callbacksRef.current.onCellHover(hit);
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }
      if (dragDistance < 8) {
        const hit = getHitCoord(e.clientX, e.clientY);
        if (hit) {
          callbacksRef.current.onCellClick(hit.row, hit.col);
        }
      }
    };

    const handlePointerLeave = () => {
      if (lastHoveredKey !== null) {
        lastHoveredKey = null;
        callbacksRef.current.onCellHover(null);
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);

    // ResizeObserver pour garder le canvas net
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(280, Math.floor(entry.contentRect.width));
      const h = Math.max(280, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Boucle d'animation fluide
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const ctx = sceneRef.current;
      if (!ctx) return;

      // Amortissement doux de la caméra (gestion d'angle circulaire)
      const angleDiff =
        ((ctx.cameraTarget.theta - ctx.cameraCurrent.theta + Math.PI * 3) % (Math.PI * 2)) -
        Math.PI;
      ctx.cameraCurrent.theta += angleDiff * Math.min(1, dt * 7);
      ctx.cameraCurrent.phi += (ctx.cameraTarget.phi - ctx.cameraCurrent.phi) * Math.min(1, dt * 8);
      ctx.cameraCurrent.radius +=
        (ctx.cameraTarget.radius - ctx.cameraCurrent.radius) * Math.min(1, dt * 8);

      const { theta, phi, radius } = ctx.cameraCurrent;
      camera.position.set(
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.cos(theta),
      );
      camera.lookAt(0, 0.2, 0);

      // Animation des pions (glissement + léger saut + auras)
      for (const entry of ctx.pieceMap.values()) {
        if (entry.animProgress < 1) {
          entry.animProgress = Math.min(1, entry.animProgress + dt * 3.4);
          const ease = 1 - Math.pow(1 - entry.animProgress, 3);
          entry.group.position.lerpVectors(entry.startPos, entry.targetPos, ease);
          entry.group.position.y += Math.sin(entry.animProgress * Math.PI) * 0.45;
        } else {
          const baseY = entry.selectRing.visible ? 0.1 + Math.sin(elapsed * 4) * 0.03 : 0;
          entry.group.position.set(entry.targetPos.x, baseY, entry.targetPos.z);
        }

        if (entry.shieldGroup.visible) {
          entry.shieldGroup.rotation.y = elapsed * 0.7;
          const s = 1 + Math.sin(elapsed * 3) * 0.03;
          entry.shieldGroup.scale.set(s, s, s);
        }
        if (entry.stunHalo.visible) {
          entry.stunHalo.rotation.z = elapsed * 3.2;
        }
        if (entry.sabotageRing.visible) {
          const s = 1 + Math.sin(elapsed * 5) * 0.06;
          entry.sabotageRing.scale.set(s, s, 1);
        }
        if (entry.revealBeacon.visible) {
          const s = 1 + Math.sin(elapsed * 4.5) * 0.08;
          entry.revealBeacon.scale.set(s, s, 1);
        }
      }

      // Animation d'apparition des murs
      for (const wall of ctx.wallMap.values()) {
        if (wall.spawnProgress < 1) {
          wall.spawnProgress = Math.min(1, wall.spawnProgress + dt * 4);
          const ease = 1 - Math.pow(1 - wall.spawnProgress, 3);
          wall.group.scale.y = Math.max(0.05, ease);
        }
      }

      // Pulsation des pièges visibles
      for (const trap of ctx.trapMap.values()) {
        trap.ring.rotation.z = elapsed * 1.4;
        const s = 1 + Math.sin(elapsed * 3.5) * 0.07;
        trap.ring.scale.set(s, s, 1);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);

      if (sceneRef.current) {
        for (const tex of sceneRef.current.textureCache.values()) {
          tex.dispose();
        }
      }
      colTex.dispose();
      rowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
    };
  }, []);

  // Rotation automatique de la caméra vers le camp actif (Joueur 1 ou Joueur 2 en mode local)
  useEffect(() => {
    const ctx = sceneRef.current;
    if (!ctx) return;
    ctx.cameraTarget.theta = activeViewer === 'player1' ? 0 : Math.PI;
  }, [activeViewer]);

  // Synchronisation de l'état de jeu (pions, murs, pièges, surbrillances) dans la scène 3D
  useEffect(() => {
    const ctx = sceneRef.current;
    if (!ctx) return;

    const getCachedTexture = (
      key: string,
      factory: () => THREE.CanvasTexture,
    ): THREE.CanvasTexture => {
      let tex = ctx.textureCache.get(key);
      if (!tex) {
        tex = factory();
        ctx.textureCache.set(key, tex);
      }
      return tex;
    };

    const isPieceIdentityVisible = (piece: DemoPiece): boolean => {
      if (refereePeek || gameState.winner) return true;
      if (privacyCurtainActive) return false;
      if (piece.owner === activeViewer) return true;
      return piece.revealOwnerTurns > 0;
    };

    // 1. Surbrillance des 81 cases
    const piecesByCoord = new Map<string, DemoPiece>();
    for (const p of gameState.pieces) piecesByCoord.set(coordKey(p.row, p.col), p);

    for (let r = 0; r < BOARD_SIZE; r += 1) {
      for (let c = 0; c < BOARD_SIZE; c += 1) {
        const key = coordKey(r, c);
        const ov = ctx.tileOverlays.get(key);
        if (!ov) continue;

        const pieceHere = piecesByCoord.get(key);
        const isSelectedCell = pieceHere?.id === selectedPieceId;
        const isMove = legalMoveSet.has(key);
        const isCapture = isMove && pieceHere !== undefined && pieceHere.owner !== gameState.turn;
        const isAbility = abilityTargetSet.has(key);
        const isUltimate = ultimateTargetSet.has(key);
        const isPreviewCenter = previewCenterSet.has(key);
        const isPreviewSec = previewSecondarySet.has(key);
        const isLast = lastEffectSet.has(key);

        if (isPreviewCenter) {
          ov.mat.color.set('#F43F5E');
          ov.mat.opacity = 0.62;
        } else if (isPreviewSec) {
          ov.mat.color.set('#E5A93C');
          ov.mat.opacity = 0.48;
        } else if (isSelectedCell) {
          ov.mat.color.set('#F3F5F8');
          ov.mat.opacity = 0.3;
        } else if (isUltimate) {
          ov.mat.color.set('#E5A93C');
          ov.mat.opacity = 0.42;
        } else if (isAbility) {
          ov.mat.color.set('#38BDF8');
          ov.mat.opacity = 0.38;
        } else if (isCapture) {
          ov.mat.color.set('#F43F5E');
          ov.mat.opacity = 0.46;
        } else if (isMove) {
          ov.mat.color.set('#E5A93C');
          ov.mat.opacity = 0.25;
        } else if (isLast) {
          ov.mat.color.set('#94A3B8');
          ov.mat.opacity = 0.16;
        } else {
          ov.mat.opacity = 0;
        }
      }
    }

    // 2. Synchronisation des pions 3D
    const aliveIds = new Set(gameState.pieces.map((p) => p.id));
    for (const [id, entry] of ctx.pieceMap.entries()) {
      if (!aliveIds.has(id)) {
        ctx.scene.remove(entry.group);
        ctx.pieceMap.delete(id);
      }
    }

    for (const piece of gameState.pieces) {
      const { x, z } = boardToWorld(piece.row, piece.col);
      let entry = ctx.pieceMap.get(piece.id);

      if (!entry) {
        const group = new THREE.Group();
        const teamColor = piece.owner === 'player1' ? '#E5A93C' : '#38BDF8';

        // Base octogonale lestée
        const base = new THREE.Mesh(
          new THREE.CylinderGeometry(0.35, 0.4, 0.16, 8),
          new THREE.MeshStandardMaterial({
            color: '#111722',
            roughness: 0.35,
            metalness: 0.72,
          }),
        );
        base.position.y = 0.09;
        base.castShadow = true;
        base.receiveShadow = true;
        group.add(base);

        // Liseré de camp sur la base
        const baseTrim = new THREE.Mesh(
          new THREE.TorusGeometry(0.37, 0.024, 8, 24),
          new THREE.MeshStandardMaterial({
            color: teamColor,
            emissive: teamColor,
            emissiveIntensity: 0.35,
            roughness: 0.3,
            metalness: 0.8,
          }),
        );
        baseTrim.rotation.x = Math.PI / 2;
        baseTrim.position.y = 0.15;
        group.add(baseTrim);

        // Stèle tactique légèrement inclinée vers le regard du joueur (même silhouette pour tous les pions !)
        const steleGroup = new THREE.Group();
        steleGroup.position.y = 0.16;
        steleGroup.rotation.x = -0.18;
        group.add(steleGroup);

        const body = new THREE.Mesh(
          new THREE.BoxGeometry(0.58, 0.74, 0.2),
          new THREE.MeshStandardMaterial({
            color: '#222D44',
            roughness: 0.4,
            metalness: 0.45,
          }),
        );
        body.position.y = 0.37;
        body.castShadow = true;
        body.receiveShadow = true;
        steleGroup.add(body);

        // Face propriétaire (+z pour J1, -z pour J2) et face opposée avec rétroéclairage net
        const faceGeo = new THREE.PlaneGeometry(0.52, 0.68);
        const frontMat = new THREE.MeshStandardMaterial({
          roughness: 0.35,
          metalness: 0.1,
          emissive: new THREE.Color('#FFFFFF'),
          emissiveIntensity: 0.55,
        });
        const backMat = new THREE.MeshStandardMaterial({
          roughness: 0.35,
          metalness: 0.1,
          emissive: new THREE.Color('#FFFFFF'),
          emissiveIntensity: 0.35,
        });

        const frontFace = new THREE.Mesh(faceGeo, frontMat);
        frontFace.position.set(0, 0.37, 0.105);
        steleGroup.add(frontFace);

        const backFace = new THREE.Mesh(faceGeo, backMat);
        backFace.position.set(0, 0.37, -0.105);
        backFace.rotation.y = Math.PI;
        steleGroup.add(backFace);

        // Coiffe physique de cache (visible tant que le cache n'est pas retiré physiquement)
        const cacheHood = new THREE.Mesh(
          new THREE.BoxGeometry(0.62, 0.08, 0.24),
          new THREE.MeshStandardMaterial({
            color: '#192336',
            roughness: 0.35,
            metalness: 0.75,
          }),
        );
        cacheHood.position.set(0, 0.76, 0);
        cacheHood.castShadow = true;
        steleGroup.add(cacheHood);

        // Orientation du pion : face propriétaire tournée vers son camp
        group.rotation.y = piece.owner === 'player1' ? 0 : Math.PI;

        // Aura Protection (dôme cyan translucide)
        const shieldGroup = new THREE.Group();
        const shieldShell = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.52, 1),
          new THREE.MeshBasicMaterial({
            color: '#38BDF8',
            wireframe: true,
            transparent: true,
            opacity: 0.5,
          }),
        );
        const shieldCore = new THREE.Mesh(
          new THREE.SphereGeometry(0.49, 16, 12),
          new THREE.MeshBasicMaterial({
            color: '#38BDF8',
            transparent: true,
            opacity: 0.12,
            depthWrite: false,
          }),
        );
        shieldGroup.add(shieldShell, shieldCore);
        shieldGroup.position.y = 0.5;
        shieldGroup.visible = false;
        group.add(shieldGroup);

        // Halo Étourdissement (anneau doré au-dessus)
        const stunHalo = new THREE.Mesh(
          new THREE.TorusGeometry(0.28, 0.032, 8, 24),
          new THREE.MeshBasicMaterial({ color: '#E5A93C' }),
        );
        stunHalo.rotation.x = Math.PI / 2;
        stunHalo.position.y = 1.08;
        stunHalo.visible = false;
        group.add(stunHalo);

        // Anneau Sabotage (rouge cramoisi à la base)
        const sabotageRing = new THREE.Mesh(
          new THREE.RingGeometry(0.41, 0.48, 24),
          new THREE.MeshBasicMaterial({
            color: '#F43F5E',
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.85,
          }),
        );
        sabotageRing.rotation.x = -Math.PI / 2;
        sabotageRing.position.y = 0.04;
        sabotageRing.visible = false;
        group.add(sabotageRing);

        // Anneau Sélection (ivoire)
        const selectRing = new THREE.Mesh(
          new THREE.RingGeometry(0.43, 0.5, 32),
          new THREE.MeshBasicMaterial({
            color: '#F3F5F8',
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.9,
          }),
        );
        selectRing.rotation.x = -Math.PI / 2;
        selectRing.position.y = 0.035;
        selectRing.visible = false;
        group.add(selectRing);

        // Balise Révélation physique (anneau rouge pulsant)
        const revealBeacon = new THREE.Mesh(
          new THREE.RingGeometry(0.38, 0.44, 24),
          new THREE.MeshBasicMaterial({
            color: '#F43F5E',
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.78,
          }),
        );
        revealBeacon.rotation.x = -Math.PI / 2;
        revealBeacon.position.y = 0.045;
        revealBeacon.visible = false;
        group.add(revealBeacon);

        group.position.set(x, 0, z);
        ctx.scene.add(group);

        entry = {
          group,
          frontMat,
          backMat,
          cacheHood,
          shieldGroup,
          stunHalo,
          sabotageRing,
          selectRing,
          revealBeacon,
          textureKey: '',
          targetPos: new THREE.Vector3(x, 0, z),
          startPos: new THREE.Vector3(x, 0, z),
          animProgress: 1,
        };
        ctx.pieceMap.set(piece.id, entry);
      }

      // Déclencher l'animation de déplacement si la case a changé
      if (
        Math.abs(entry.targetPos.x - x) > 0.01 ||
        Math.abs(entry.targetPos.z - z) > 0.01
      ) {
        entry.startPos.copy(entry.group.position);
        entry.startPos.y = 0;
        entry.targetPos.set(x, 0, z);
        entry.animProgress = 0;
      }

      // Mise à jour des faces (Emblème vs Cache physique) sans fuite d'information
      const visible = isPieceIdentityVisible(piece);
      const physicallyUnmasked = piece.revealOwnerTurns > 0;
      const memoGuess = !visible ? deductionNotes[piece.id] : undefined;
      const cacheLabel = memoGuess
        ? `?${CHARACTER_DISPLAY_NAMES[memoGuess].slice(0, 7)}`
        : 'MASQUÉ';

      const texKey = `${piece.characterId}|${piece.owner}|${visible}|${physicallyUnmasked}|${refereePeek}|${cacheLabel}`;
      if (entry.textureKey !== texKey) {
        entry.textureKey = texKey;

        const cacheTex = getCachedTexture(`cache|${piece.owner}|${cacheLabel}`, () =>
          createPieceFaceTexture('cache', 'masked', piece.owner, cacheLabel, false),
        );

        if (!visible) {
          // Ennemi masqué : cache physique fermé des deux côtés (impossible de tricher en tournant la caméra)
          entry.frontMat.map = cacheTex;
          entry.frontMat.emissiveMap = cacheTex;
          entry.frontMat.emissiveIntensity = 0.25;
          entry.backMat.map = cacheTex;
          entry.backMat.emissiveMap = cacheTex;
          entry.backMat.emissiveIntensity = 0.25;
          entry.cacheHood.visible = true;
        } else {
          const emblemTex = getCachedTexture(
            `emblem|${piece.characterId}|${piece.owner}|${physicallyUnmasked}`,
            () =>
              createPieceFaceTexture(
                'emblem',
                piece.characterId,
                piece.owner,
                piece.name,
                physicallyUnmasked,
              ),
          );
          entry.frontMat.map = emblemTex;
          entry.frontMat.emissiveMap = emblemTex;
          entry.frontMat.emissiveIntensity = 0.58;
          // La face tournée vers l'adversaire montre le cache physique, sauf si le cache est retiré physiquement ou en mode Arbitre/fin !
          const showBackEmblem = physicallyUnmasked || refereePeek || Boolean(gameState.winner);
          entry.backMat.map = showBackEmblem ? emblemTex : cacheTex;
          entry.backMat.emissiveMap = showBackEmblem ? emblemTex : cacheTex;
          entry.backMat.emissiveIntensity = showBackEmblem ? 0.58 : 0.25;
          entry.cacheHood.visible = !physicallyUnmasked;
        }
        entry.frontMat.needsUpdate = true;
        entry.backMat.needsUpdate = true;
      }

      entry.shieldGroup.visible = piece.protectedOwnerTurns > 0;
      entry.stunHalo.visible = piece.stunOwnerTurns > 0;
      entry.sabotageRing.visible = piece.sabotageActions > 0;
      entry.selectRing.visible = piece.id === selectedPieceId;
      entry.revealBeacon.visible = physicallyUnmasked;
    }

    // 3. Synchronisation des murs 3D du Builder (normaux & Ultime Maison)
    const activeWallIds = new Set(gameState.walls.map((w) => w.id));
    for (const [id, wallEntry] of ctx.wallMap.entries()) {
      if (!activeWallIds.has(id)) {
        ctx.scene.remove(wallEntry.group);
        ctx.wallMap.delete(id);
      }
    }

    for (const wall of gameState.walls) {
      const { x, z } = boardToWorld(wall.row, wall.col);
      let wallEntry = ctx.wallMap.get(wall.id);
      const wallTexKey = `wall|${wall.kind}|${wall.remainingActions}`;

      if (!wallEntry) {
        const group = new THREE.Group();
        const sideMat = new THREE.MeshStandardMaterial({
          color: wall.kind === 'maison' ? '#362B16' : '#252B3B',
          roughness: 0.52,
          metalness: 0.42,
        });
        const topMat = new THREE.MeshStandardMaterial({
          roughness: 0.35,
          metalness: 0.15,
          emissive: new THREE.Color('#FFFFFF'),
          emissiveIntensity: 0.5,
        });
        const cube = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.84, 0.84), sideMat);
        cube.position.y = 0.44;
        cube.castShadow = true;
        cube.receiveShadow = true;
        group.add(cube);

        // Liseré doré en couronne sur les côtés sans recouvrir la plaque supérieure
        const trim = new THREE.Mesh(
          new THREE.BoxGeometry(0.88, 0.06, 0.88),
          new THREE.MeshStandardMaterial({
            color: '#E5A93C',
            emissive: '#E5A93C',
            emissiveIntensity: wall.kind === 'maison' ? 0.45 : 0.25,
          }),
        );
        trim.position.y = 0.81;
        group.add(trim);

        // Plaque supérieure lisible affichant MUR / MAISON + actions restantes
        const topPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), topMat);
        topPlate.rotation.x = -Math.PI / 2;
        topPlate.position.y = 0.868;
        group.add(topPlate);

        group.position.set(x, 0, z);
        group.scale.y = 0.1;
        ctx.scene.add(group);

        wallEntry = { group, topMat, lastKey: '', spawnProgress: 0 };
        ctx.wallMap.set(wall.id, wallEntry);
      }

      if (wallEntry.lastKey !== wallTexKey) {
        wallEntry.lastKey = wallTexKey;
        const wallTex = getCachedTexture(wallTexKey, () =>
          createWallTopTexture(wall.kind, wall.remainingActions),
        );
        wallEntry.topMat.map = wallTex;
        wallEntry.topMat.emissiveMap = wallTex;
        wallEntry.topMat.needsUpdate = true;
      }
    }

    // 4. Synchronisation des pièges visibles 3D (petits ronds illustrés)
    const activeTrapIds = new Set(gameState.traps.map((t) => t.id));
    for (const [id, trapEntry] of ctx.trapMap.entries()) {
      if (!activeTrapIds.has(id)) {
        ctx.scene.remove(trapEntry.group);
        ctx.trapMap.delete(id);
      }
    }

    for (const trap of gameState.traps) {
      if (ctx.trapMap.has(trap.id)) continue;
      const { x, z } = boardToWorld(trap.row, trap.col);
      const group = new THREE.Group();

      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.36, 0.05, 24),
        new THREE.MeshStandardMaterial({
          color: '#1C1917',
          roughness: 0.4,
          metalness: 0.7,
        }),
      );
      disc.position.y = 0.04;
      group.add(disc);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.2, 0.28, 16),
        new THREE.MeshBasicMaterial({
          color: '#E5A93C',
          side: THREE.DoubleSide,
        }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.072;
      group.add(ring);

      group.position.set(x, 0, z);
      ctx.scene.add(group);
      ctx.trapMap.set(trap.id, { group, ring });
    }
  }, [
    gameState,
    activeViewer,
    refereePeek,
    privacyCurtainActive,
    selectedPieceId,
    legalMoveSet,
    abilityTargetSet,
    ultimateTargetSet,
    previewCenterSet,
    previewSecondarySet,
    lastEffectSet,
    deductionNotes,
  ]);

  const setCameraPreset = (preset: 'iso' | 'top' | 'flip') => {
    const ctx = sceneRef.current;
    if (!ctx) return;
    if (preset === 'iso') {
      ctx.cameraTarget.theta = activeViewer === 'player1' ? 0 : Math.PI;
      ctx.cameraTarget.phi = 0.72;
      ctx.cameraTarget.radius = 14.4;
    } else if (preset === 'top') {
      ctx.cameraTarget.phi = 0.25;
      ctx.cameraTarget.radius = 14.6;
    } else if (preset === 'flip') {
      ctx.cameraTarget.theta += Math.PI;
    }
  };

  const adjustZoom = (delta: number) => {
    const ctx = sceneRef.current;
    if (!ctx) return;
    ctx.cameraTarget.radius = Math.max(7.8, Math.min(16.5, ctx.cameraTarget.radius + delta));
  };

  if (!webglReady) {
    return (
      <div className="flex aspect-square w-full flex-col items-center justify-center rounded-lg border border-white/[0.1] bg-[#0B0E14] p-6 text-center">
        <p className="font-display text-base font-semibold text-[#F3F5F8]">
          WebGL indisponible dans ce navigateur
        </p>
        <p className="mt-2 text-xs text-[#9AA5B8]">
          Basculez sur la vue 2D classique pour jouer immédiatement.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full overflow-hidden rounded-lg border border-white/[0.12] bg-[#080B11]">
      {/* Barre de contrôles caméra 3D */}
      <div className="absolute left-3 right-3 top-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <span className="pointer-events-auto rounded-md border border-white/[0.1] bg-[#0B0E14]/85 px-2.5 py-1 text-[11px] font-medium text-[#9AA5B8] backdrop-blur-sm">
          Glisser : pivoter · Cliquer : jouer
        </span>

        <div className="pointer-events-auto inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-[#0B0E14]/85 p-1 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setCameraPreset('iso')}
            title="Vue 3D isométrique"
            className="inline-flex h-7 items-center gap-1 rounded px-2 text-[11px] font-medium text-[#F3F5F8] transition-colors hover:bg-white/10"
          >
            <Compass className="h-3 w-3 text-[#E5A93C]" aria-hidden="true" />
            3D
          </button>
          <button
            type="button"
            onClick={() => setCameraPreset('top')}
            title="Vue zénithale"
            className="inline-flex h-7 items-center rounded px-2 text-[11px] font-medium text-[#9AA5B8] transition-colors hover:bg-white/10 hover:text-[#F3F5F8]"
          >
            Zénith
          </button>
          <button
            type="button"
            onClick={() => setCameraPreset('flip')}
            title="Pivoter de 180°"
            aria-label="Pivoter la caméra de 180 degrés"
            className="inline-flex h-7 w-7 items-center justify-center rounded text-[#9AA5B8] transition-colors hover:bg-white/10 hover:text-[#F3F5F8]"
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => adjustZoom(-1.4)}
            title="Zoomer"
            aria-label="Zoomer la caméra 3D"
            className="inline-flex h-7 w-7 items-center justify-center rounded text-[#9AA5B8] transition-colors hover:bg-white/10 hover:text-[#F3F5F8]"
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => adjustZoom(1.4)}
            title="Dézoomer"
            aria-label="Dézoomer la caméra 3D"
            className="inline-flex h-7 w-7 items-center justify-center rounded text-[#9AA5B8] transition-colors hover:bg-white/10 hover:text-[#F3F5F8]"
          >
            <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Viewport WebGL Three.js */}
      <div
        ref={containerRef}
        aria-label="Plateau Blind War 3D interactif 9 par 9"
        className="h-[400px] w-full cursor-grab active:cursor-grabbing sm:h-[520px]"
      />
    </div>
  );
}
