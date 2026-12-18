// 体素渲染世界：Three.js 负责 3D 体素场景（角色/怪物/BOSS/子弹/场景），
// Phaser 透明画布覆盖在其上，只负责 UI、HUD 与地面预警图形。
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { W, H, WALL, DOOR } from '../core/constants.js';

// 相机俯角 52°，斜向俯视体素场景
const TILT = (52 * Math.PI) / 180;
const SIN_T = Math.sin(TILT); // 地面纵深压缩比
const COS_T = Math.cos(TILT); // 高度投影比
const FLOOR_D = H / SIN_T;
const CAM_D = 1400;

// Phaser 逻辑坐标 (x:0..1280, y:0..720) -> Three 世界坐标 (X 右, Y 上, Z 朝向镜头)
const toWX = x => x - W / 2;
const toWZ = y => (y - H / 2) / SIN_T;
// 模型默认面朝 +Z（屏幕下方），按屏幕方向计算偏航角
const yawFromDir = (dx, dy) => Math.atan2(dx, dy / SIN_T);

function shortAngle(a, b) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

// ================= 区域主题配色 =================
const THEMES = {
  C1A: { f1: '#2f3440', f2: '#282c36', wall: '#3d4454', top: '#5c6880', trim: '#7c8aa6', lamp: 0xffd43b },
  C1B: { f1: '#3d3220', f2: '#332a1b', wall: '#4a3b25', top: '#6b5638', trim: '#8a7048', lamp: 0xffa94d },
  C2A: { f1: '#3d1c21', f2: '#33171c', wall: '#4d2329', top: '#7a3540', trim: '#96424f', lamp: 0xff6b6b },
  C2B: { f1: '#182340', f2: '#131c34', wall: '#1f2d52', top: '#31457a', trim: '#3f5a9c', lamp: 0x74c0fc },
  C3: { f1: '#1f1b12', f2: '#19160f', wall: '#2e2819', top: '#4a3f2a', trim: '#6b5a3a', lamp: 0xff006e },
};

// ================= 体素几何构建（带缓存） =================
const geoCache = new Map();
const partCache = new Map();
const tmpColor = new THREE.Color();

// rows: 从上到下的字符网格；palette: 字符 -> 颜色；s: 体素边长；depth: 纵深体素数
function voxelGeo(key, rows, palette, s, depth = 2) {
  if (geoCache.has(key)) return geoCache.get(key);
  const geos = [];
  const h = rows.length;
  for (let r = 0; r < h; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '.' || ch === ' ') continue;
      const hex = palette[ch];
      if (!hex) continue;
      for (let d = 0; d < depth; d++) {
        const g = new THREE.BoxGeometry(s, s, s);
        g.translate((c - row.length / 2 + 0.5) * s, (h - r - 0.5) * s, (d - (depth - 1) / 2) * s);
        tmpColor.set(hex);
        // 每个体素轻微明暗差异，形成体素颗粒感
        const k = 0.88 + (((r * 37 + c * 19 + d * 11) % 9) / 9) * 0.24;
        tmpColor.multiplyScalar(k);
        const n = g.attributes.position.count;
        const arr = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
          arr[i * 3] = tmpColor.r; arr[i * 3 + 1] = tmpColor.g; arr[i * 3 + 2] = tmpColor.b;
        }
        g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
        geos.push(g);
      }
    }
  }
  const merged = geos.length ? mergeGeometries(geos, false) : new THREE.BufferGeometry();
  geos.forEach(g => g.dispose());
  geoCache.set(key, merged);
  return merged;
}

// 以枢轴点平移后的部件几何（用于四肢旋转）
function pivotGeo(key, rows, palette, s, depth, px, py, pz) {
  const k = `${key}@${px},${py},${pz}`;
  if (partCache.has(k)) return partCache.get(k);
  const g = voxelGeo(key, rows, palette, s, depth).clone();
  g.translate(-px, -py, -pz);
  partCache.set(k, g);
  return g;
}

// ================= 角色 / 怪物 体素模型定义 =================
const HUMAN_GRID = {
  head: ['..hhhh..', '.hhhhhh.', '.hssssh.', '.sessse.', '.ssssss.', '..ssss..'],
  body: ['.yyyyyyyy.', 'jjjjjjjjjj', 'jjjjjjjjjj', 'jjjjjjjjjj', 'jjjjjjjjjj', 'pppppppppp'],
  arm: ['jj', 'jj', 'jj', 'jj', 'ss'],
  leg: ['ppp', 'ppp', 'ppp', 'bbb'],
};

const PLAYER_PALETTE = { h: '#2b2320', s: '#f1c27d', e: '#1a1a1a', j: '#3b5bdb', y: '#ffd43b', p: '#2f3640', b: '#16181d' };
const ECHO_PALETTE = { h: '#2b2f6b', s: '#aab0ff', e: '#ffffff', j: '#5f3dc4', y: '#748ffc', p: '#3b3f8c', b: '#1a1b33' };
const CORRECTOR_PALETTE = { h: '#1a1a1a', s: '#f1c27d', e: '#e03131', j: '#c92a2a', y: '#ffd43b', p: '#343a40', b: '#16181d' };
const ZJW_PALETTE = { h: '#1a1a1a', s: '#f1c27d', e: '#ff006e', y: '#ffd43b', r: '#c2255c', R: '#ff006e', p: '#343a40', b: '#16181d' };

const ZJW_GRID = {
  head: [
    '..hhhhhh..',
    '.hhhhhhhh.',
    '.hssssssh.',
    '.sesssses.',
    '.ssssssss.',
    '..ssssss..',
    '...ssss...',
  ],
  body: [
    '....yyyyyy....',
    '...rrrrrrrr...',
    '..rrrrrrrrrr..',
    '.rrRrrrrrrRrr.',
    '.rrRrrrrrrRrr.',
    '.rrrrrrrrrrrr.',
    '.rrrrrrrrrrrr.',
    '..rrrrrrrrrr..',
    '..rrrrrrrrrr..',
  ],
  arm: ['rrr', 'RRR', 'rrr', 'rrr', 'sss'],
  leg: ['pppp', 'pppp', 'pppp', 'bbbb'],
};

// 非人形怪物 / BOSS：单网格模型
const SINGLE_MODELS = {
  paperling: {
    s: 7, depth: 4, kind: 'paperling', hover: 12, bobAmp: 4, bobFreq: 2.4, shadow: 62,
    palette: { w: '#f1f3f5', e: '#212529', m: '#868e96' },
    rows: [
      '..wwwwww..',
      '.wwwwwwww.',
      'wwwwwwwwww',
      'wwwwwwwwww',
      'wwewwwweww',
      'wwwwwwwwww',
      'wwwmmmmwww',
      '.wwwwwwww.',
      '.wwwwwwww.',
      '..wwwwww..',
      '...wwww...',
    ],
  },
  redmarker: {
    s: 7, depth: 5, kind: 'redmarker', hover: 2, bobAmp: 2, bobFreq: 2.2, shadow: 70,
    palette: { r: '#e03131', w: '#fff5f5', k: '#212529' },
    rows: [
      '...rr...',
      '..rrrr..',
      '.rrrrrr.',
      'rrrrrrrr',
      'rrwwwwrr',
      'rwrrrrwr',
      'rwrrrrwr',
      'rrwwwwrr',
      '.rrrrrr.',
      '.rrrrrr.',
      '..kkkk..',
    ],
  },
  inkdrop: {
    s: 7, depth: 5, kind: 'inkdrop', hover: 2, bobAmp: 0, bobFreq: 2, shadow: 58,
    palette: { k: '#2b2b2b', b: '#495057' },
    rows: [
      '..bbk..',
      '.bbkkk.',
      'kkkkkkk',
      'kkkkkkk',
      'kkkkkkk',
      '.kkkkk.',
      '..kkk..',
    ],
  },
  paperplane: {
    s: 7, depth: 4, kind: 'paperplane', hover: 18, bobAmp: 4, bobFreq: 2.6, shadow: 58,
    palette: { w: '#f8f9fa', g: '#ced4da' },
    rows: [
      '.....w.....',
      '....www....',
      '...wwwww...',
      '..wwwwwww..',
      '.wwwwwwwww.',
      'wwwwwwwwwww',
      '.wwwwwwwww.',
      '..wwwwwww..',
    ],
  },
  bellringer: {
    s: 7, depth: 5, kind: 'bellringer', hover: 9, bobAmp: 3, bobFreq: 2.0, shadow: 70,
    palette: { y: '#ffd43b', r: '#e03131', d: '#e67700' },
    rows: [
      '....rr...',
      '...yyy...',
      '..yyyyy..',
      '..yyyyy..',
      '.yyyyyyy.',
      '.yyyyyyy.',
      '.yyyyyyy.',
      'yyyyyyyyy',
      'yyyyyyyyy',
      'yyyyyyyyy',
      '.yyyyyyy.',
    ],
  },
  stackpile: {
    s: 7, depth: 5, kind: 'stackpile', hover: 0, bobAmp: 0, bobFreq: 2.0, shadow: 82,
    palette: { g: '#868e96', l: '#adb5bd', d: '#495057' },
    rows: [
      '..llllll..',
      '.gggggggg.',
      '..dddddd..',
      '.llllllll.',
      'gggggggggg',
      'dddddddddd',
      '.gggggggg.',
      '..llllll..',
      '.dddddddd.',
      'gggggggggg',
      'llllllllll',
      '.gggggggg.',
    ],
  },
  // ===== BOSS =====
  reader: {
    s: 10, depth: 5, kind: 'boss', hover: 6, bobAmp: 3, bobFreq: 1.6, shadow: 130,
    palette: { p: '#9c36b5', l: '#e599f7', r: '#ff6b6b', d: '#5f3dc4' },
    rows: [
      '....pppppp....',
      '...pppppppp...',
      '..pppppppppp..',
      '..pppppppppp..',
      '..ppllllllpp..',
      '..pplrrrrlpp..',
      '..ppllllllpp..',
      '..pppppppppp..',
      '..pppppppppp..',
      '..pppppppppp..',
      '..ppddddddpp..',
      '..pppppppppp..',
      '..pppppppppp..',
      '..pppppppppp..',
    ],
  },
  timer: {
    s: 10, depth: 5, kind: 'boss', hover: 6, bobAmp: 3, bobFreq: 1.8, shadow: 120,
    palette: { k: '#343a40', w: '#f8f9fa', y: '#ffd43b' },
    rows: [
      '....yyyy....',
      '..kkkkkkkk..',
      '.kwwwwwwwwk.',
      '.kwwwwwwwwk.',
      'kwwwwwwwwwwk',
      'kwwwwkwwwwwk',
      'kwwwwkwwwwwk',
      'kwwwwkkkkwwk',
      'kwwwwwwwwwwk',
      'kwwwwwwwwwwk',
      '.kwwwwwwwwk.',
      '.kwwwwwwwwk.',
      '..kkkkkkkk..',
      '...kk..kk...',
    ],
  },
  chalkboard: {
    s: 10, depth: 5, kind: 'boss', hover: 6, bobAmp: 2, bobFreq: 1.5, shadow: 120,
    palette: { w: '#e9ecef', g: '#2b8a3e' },
    rows: [
      '.wwwwwwwwww.',
      '.wggggggggw.',
      '.wgwwwwgggw.',
      '.wgggwwgggw.',
      '.wggggwwggw.',
      '.wggggggggw.',
      '.wgwwwwwwgw.',
      '.wggggggggw.',
      '.wwwwwwwwww.',
      '...ww..ww...',
      '...ww..ww...',
      '...ww..ww...',
      '..www..www..',
    ],
  },
  ranking: {
    s: 10, depth: 5, kind: 'boss', hover: 4, bobAmp: 2, bobFreq: 1.7, shadow: 120,
    palette: { y: '#ffd43b', s: '#ffd43b', b: '#ced4da', g: '#e67700' },
    rows: [
      '......yy......',
      '.....yyyy.....',
      '.....yyyy.....',
      '......yy......',
      '..............',
      '......ss......',
      '......ss......',
      '......ss......',
      '......ss......',
      '......ss......',
      '...bb.ss.gg...',
      '...bb.ss.gg...',
      '...bb.ss.gg...',
      '...bb.ss.gg...',
      '...bb.ss.gg...',
    ],
  },
  bulletin: {
    s: 10, depth: 5, kind: 'boss', hover: 6, bobAmp: 2, bobFreq: 1.6, shadow: 120,
    palette: { b: '#b06a2c', w: '#f8f9fa', r: '#e03131' },
    rows: [
      '.bbbbbbbbbbbb.',
      '.bwwbwwbwwwwb.',
      '.brwbwwbwwwwb.',
      '.bwwbwwbwwwwb.',
      '.bwwbwwbwwwwb.',
      '.bwwbwwbwwwwb.',
      '.bwwbwwbwwwwb.',
      '.bbbbbbbbbbbb.',
      '....bb..bb....',
      '....bb..bb....',
      '....bb..bb....',
      '...bbb..bbb...',
    ],
  },
  tribunal: {
    s: 10, depth: 5, kind: 'boss', hover: 4, bobAmp: 2, bobFreq: 1.5, shadow: 130,
    palette: { p: '#7048e8', y: '#ffd43b' },
    rows: [
      '..pppppppppp..',
      '.pppppppppppp.',
      '.ppyyyyyyyypp.',
      '.ppyyyyyyyypp.',
      '.pppppppppppp.',
      '.pppppppppppp.',
      '.pppppppppppp.',
      '.pppppppppppp.',
      '.pppppppppppp.',
      'pppppppppppppp',
      'pppppppppppppp',
      'pppppppppppppp',
    ],
  },
};

// 掉落道具的体素模型
const ITEM_MODELS = {
  item_ink_bottle: { s: 5, depth: 2, palette: { r: '#8b5a2b', b: '#1c3d8f' }, rows: ['.rr.', '.rr.', '.bb.', 'bbbb', 'bbbb', 'bbbb', 'bbbb', '.bb.'] },
  item_red_pen: { s: 4, depth: 2, palette: { r: '#e03131', w: '#f8f9fa' }, rows: ['..rr..', '..rr..', '..rr..', '..rr..', '..rr..', '..ww..', '..ww..', '..rr..', '..rr..'] },
  item_draft_paper: { s: 5, depth: 1, palette: { w: '#f1f3f5', d: '#adb5bd' }, rows: ['wwwwww', 'wwwwww', 'wddddw', 'wwwwww', 'wddddw', 'wwwwww'] },
  item_eraser: { s: 5, depth: 2, palette: { p: '#f783ac', w: '#f8f9fa' }, rows: ['pppppp', 'pppppp', 'wwwwww', 'wwwwww'] },
  item_stamp: { s: 5, depth: 2, palette: { r: '#e03131', w: '#8b5a2b' }, rows: ['..rr..', '.rrrr.', '..rr..', '..ww..', '..ww..', '.wwww.'] },
  item_shredded_paper: { s: 4, depth: 1, palette: { w: '#f1f3f5' }, rows: ['w.w.w.', '.w.w.w', 'w.w.w.', '.w.w.w'] },
  item_paperclip: { s: 4, depth: 1, palette: { g: '#adb5bd' }, rows: ['.gggg.', 'g....g', 'g.gg.g', 'g.g..g', 'g.gg.g', 'g....g', '.gggg.'] },
  item_paperweight: { s: 5, depth: 2, palette: { g: '#868e96' }, rows: ['..gg..', '.gggg.', 'gggggg', 'gggggg', 'gggggg', '.gggg.'] },
  item_faith: { s: 5, depth: 2, palette: { y: '#ffd43b' }, rows: ['..yy..', '.yyyy.', 'yyyyyy', 'yyyyyy', '.yyyy.', '..yy..'] },
};

// ================= 模型装配 =================
function buildHumanoid(def, mat) {
  const { key, s, depth = 2, palette, head, body, arm, leg, weapon } = def;
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);

  const bodyW = Math.max(...body.map(r => r.length)) * s;
  const bodyH = body.length * s;
  const headH = head.length * s;
  const headW = Math.max(...head.map(r => r.length)) * s;
  const legH = leg.length * s;
  const armH = arm.length * s;
  const armW = Math.max(...arm.map(r => r.length)) * s;

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = legH;
  pivot.add(bodyGroup);

  const torso = new THREE.Mesh(voxelGeo(key + '_body', body, palette, s, depth), mat);
  bodyGroup.add(torso);

  const headMesh = new THREE.Mesh(voxelGeo(key + '_head', head, palette, s, depth), mat);
  headMesh.position.y = bodyH;
  bodyGroup.add(headMesh);

  const armGeo = pivotGeo(key + '_arm', arm, palette, s, depth, 0, armH, 0);
  const armL = new THREE.Group();
  armL.position.set(-(bodyW / 2 + armW / 2 - s * 0.2), legH + bodyH - s * 0.6, 0);
  armL.add(new THREE.Mesh(armGeo, mat));
  pivot.add(armL);
  const armR = new THREE.Group();
  armR.position.set(bodyW / 2 + armW / 2 - s * 0.2, legH + bodyH - s * 0.6, 0);
  armR.add(new THREE.Mesh(armGeo, mat));
  pivot.add(armR);

  const legGeo = pivotGeo(key + '_leg', leg, palette, s, depth, 0, legH, 0);
  const legL = new THREE.Group();
  legL.position.set(-bodyW * 0.22, legH, 0);
  legL.add(new THREE.Mesh(legGeo, mat));
  pivot.add(legL);
  const legR = new THREE.Group();
  legR.position.set(bodyW * 0.22, legH, 0);
  legR.add(new THREE.Mesh(legGeo, mat));
  pivot.add(legR);

  let weaponMesh = null;
  if (weapon) {
    const wg = new THREE.BoxGeometry(s * (weapon.w || 0.9), s * (weapon.h || 0.9), s * (weapon.len || 2.6));
    weaponMesh = new THREE.Mesh(wg, new THREE.MeshLambertMaterial({ color: weapon.color }));
    weaponMesh.position.set(0, -armH + s * 0.7, s * ((weapon.len || 2.6) / 2 - 0.3));
    armR.add(weaponMesh);
  }

  return {
    type: 'humanoid', root, pivot, bodyGroup, head: headMesh, headBaseY: bodyH,
    armL, armR, legL, legR, weaponMesh, s,
    height: legH + bodyH + headH,
    width: Math.max(bodyW, headW) + armW * 2,
    mat,
  };
}

function buildSingle(def, mat) {
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);
  const geo = voxelGeo('single_' + def.key, def.rows, def.palette, def.s, def.depth || 2);
  const mesh = new THREE.Mesh(geo, mat);
  pivot.add(mesh);
  return {
    type: 'single', root, pivot, mesh, s: def.s,
    height: def.rows.length * def.s,
    width: Math.max(...def.rows.map(r => r.length)) * def.s,
    mat,
  };
}

function buildChest(mat) {
  const s = 6, depth = 4;
  const palette = { w: '#8b5a2b', g: '#ffd43b' };
  const baseRows = ['gggggggggg', 'wwwwwwwwww', 'wwwwwwwwww', 'wwwwwwwwww', 'gggggggggg'];
  const lidRows = ['gggggggggg', 'wwwwwwwwww', 'wwwwwwwwww'];
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);
  const baseH = baseRows.length * s;
  pivot.add(new THREE.Mesh(voxelGeo('chest_base', baseRows, palette, s, depth), mat));
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, baseH, (-depth * s) / 2);
  const lidGeo = voxelGeo('chest_lid', lidRows, palette, s, depth).clone();
  lidGeo.translate(0, 0, (depth * s) / 2);
  lidGroup.add(new THREE.Mesh(lidGeo, mat));
  pivot.add(lidGroup);
  return { type: 'chest', root, pivot, lidGroup, s, height: baseH + lidRows.length * s, width: 10 * s, mat };
}

function makeShadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const grd = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  grd.addColorStop(0, 'rgba(0,0,0,0.6)');
  grd.addColorStop(0.65, 'rgba(0,0,0,0.3)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFloorTexture(f1, f2) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? f1 : f2;
      ctx.fillRect(x * 32, y * 32, 32, 32);
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(x * 32, y * 32, 32, 2);
      ctx.fillRect(x * 32, y * 32, 2, 32);
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fillRect(x * 32, y * 32 + 30, 32, 2);
      ctx.fillRect(x * 32 + 30, y * 32, 2, 32);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(W / 128, FLOOR_D / 128);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ================= 角色动画体 =================
class Actor {
  constructor(world, rig, x, y, opts = {}) {
    this.world = world;
    this.rig = rig;
    this.x = x;
    this.y = y;
    this.kind = opts.kind || 'humanoid';
    this.colors = opts.colors || ['#ffffff'];
    this.yaw = opts.yaw ?? Math.PI / 2;
    this.targetYaw = this.yaw;
    this.moving = false;
    this.speedScale = 1;
    this.invincible = false;
    this.attackT = 1;
    this.attackDur = opts.attackDur || 0.22;
    this.hitT = 1;
    this.castT = 1;
    this.spawnT = 0;
    this.deathT = 1;
    this.dying = false;
    this.destroyed = false;
    this.phase = 1;
    this.phaseGlow = false;
    this.charging = false;
    this.defeatedFlag = false;
    this.autoCast = !!opts.autoCast;
    this.nextAutoCastAt = performance.now() + 1800 + Math.random() * 1500;
    this.bobAmp = opts.bobAmp ?? 2;
    this.bobFreq = opts.bobFreq ?? 2;
    this.hover = opts.hover ?? 0;
    this.phaseOff = Math.random() * Math.PI * 2;
    this.baseGlow = opts.baseGlow || 0;
    this.extraScale = 1;

    // 落地阴影
    const sh = new THREE.Mesh(world.shadowGeo, world.shadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.scale.setScalar(opts.shadow || 60);
    sh.position.y = 0.8;
    rig.root.add(sh);
    this.shadow = sh;

    rig.root.position.set(toWX(x), 0, toWZ(y));
    rig.root.rotation.y = this.yaw;
    world.scene.add(rig.root);
    world.updatables.add(this);
  }

  setYawDir(dx, dy) {
    if (Math.abs(dx) + Math.abs(dy) > 0.0005) this.targetYaw = yawFromDir(dx, dy);
  }

  sync(x, y, opts = {}) {
    this.x = x;
    this.y = y;
    if (opts.dirX !== undefined) this.setYawDir(opts.dirX, opts.dirY);
    if (opts.moving !== undefined) this.moving = opts.moving;
    if (opts.invincible !== undefined) this.invincible = opts.invincible;
    if (opts.speed !== undefined) this.speedScale = opts.speed;
  }

  attack(dirX, dirY) {
    if (dirX !== undefined) this.setYawDir(dirX, dirY);
    this.attackT = 0;
  }

  cast() { this.castT = 0; }
  hit() { this.hitT = 0; }

  // 宝箱开盖动画
  open() {
    if (this.openT !== undefined) return;
    this.openT = 0;
    this.removeAt = performance.now() + 1100;
  }

  setPhase(p) {
    this.phase = p;
    this.phaseGlow = p >= 2;
  }

  setCharging(b) { this.charging = b; }

  setDefeated() {
    this.defeatedFlag = true;
    this.rig.mat.color.setRGB(0.34, 0.34, 0.34);
    this.world.deathBurst(this, 30, 280);
  }

  kill() {
    if (this.dying || this.destroyed) return;
    this.dying = true;
    this.deathT = 0;
    this.world.deathBurst(this, 22, 230);
  }

  remove(withBurst = false) {
    if (this.destroyed) return;
    this.destroyed = true;
    if (withBurst) this.world.deathBurst(this, 18, 210);
    this.world.scene.remove(this.rig.root);
    this.world.updatables.delete(this);
    this.rig.mat.dispose();
    if (this.rig.weaponMesh) this.rig.weaponMesh.material.dispose();
  }

  dispose() { this.remove(false); }

  update(dt, t, now) {
    if (this.destroyed) return;
    const rig = this.rig;
    rig.root.position.set(toWX(this.x), 0, toWZ(this.y));

    // 出场弹出
    this.spawnT = Math.min(1, this.spawnT + dt / 0.26);
    const sp = this.spawnT;
    const pop = sp < 1 ? (0.35 + 0.65 * sp) * (1 + Math.sin(sp * Math.PI) * 0.12) : 1;

    // 平滑转向
    this.yaw += shortAngle(this.yaw, this.targetYaw) * Math.min(1, dt * 14);
    rig.root.rotation.y = this.yaw;

    // 计时器
    if (this.attackT < 1) this.attackT = Math.min(1, this.attackT + dt / this.attackDur);
    if (this.hitT < 1) this.hitT = Math.min(1, this.hitT + dt / 0.18);
    if (this.castT < 1) this.castT = Math.min(1, this.castT + dt / 0.55);
    if (this.dying && this.deathT < 1) this.deathT = Math.min(1, this.deathT + dt / 0.22);

    if (this.autoCast && !this.defeatedFlag && now > this.nextAutoCastAt) {
      this.cast();
      this.nextAutoCastAt = now + 2000 + Math.random() * 1200;
    }

    // 无敌闪烁
    if (this.invincible) {
      rig.root.visible = Math.floor(now / 80) % 2 === 0;
    } else {
      rig.root.visible = true;
    }

    // 材质发光：受击闪白 / 蓄力 / 二阶段 / 基础微光
    const mat = rig.mat;
    if (this.hitT < 1) {
      const k = 1 - this.hitT;
      mat.emissive.setRGB(1, 0.85, 0.85);
      mat.emissiveIntensity = 0.95 * k;
    } else if (this.charging) {
      mat.emissive.setRGB(1, 0.05, 0.4);
      mat.emissiveIntensity = 0.5 + 0.3 * Math.sin(t * 30);
    } else if (this.phaseGlow) {
      mat.emissive.setRGB(1, 0.05, 0.45);
      mat.emissiveIntensity = 0.18 + 0.08 * Math.sin(t * 5);
    } else if (this.baseGlow > 0) {
      mat.emissive.setRGB(1, 0.75, 0.15);
      mat.emissiveIntensity = this.baseGlow * (0.7 + 0.3 * Math.sin(t * 4));
    } else {
      mat.emissiveIntensity = 0;
    }

    const scale = pop * (1 + (1 - this.hitT) * 0.16) * (this.dying ? Math.max(0, 1 - this.deathT) : 1);

    if (rig.type === 'humanoid') {
      const atk = Math.sin(this.attackT * Math.PI);
      const cast = Math.sin(this.castT * Math.PI);
      const k = rig.s / 6;
      const walk = this.moving ? 1 : 0;
      const wf = 11 * Math.min(1.4, this.speedScale);
      const swing = Math.sin(t * wf + this.phaseOff) * walk;
      const idleSway = Math.sin(t * 2.2 + this.phaseOff);
      const bob = idleSway * 1.8 + Math.abs(Math.sin(t * wf + this.phaseOff)) * 2.8 * walk;

      rig.pivot.position.y = bob * k;
      rig.pivot.position.z = -atk * 2.2 * k;
      rig.pivot.rotation.x = atk * 0.1 + (this.charging ? 0.32 : 0) + (this.dying ? 0.5 * this.deathT : 0);
      rig.pivot.rotation.z = (this.hitT < 1 ? Math.sin(this.hitT * 40) * (1 - this.hitT) * 0.12 : 0);
      rig.pivot.scale.setScalar(scale);

      rig.legL.rotation.x = swing * 0.7;
      rig.legR.rotation.x = -swing * 0.7;
      rig.armL.rotation.x = -swing * 0.45 - atk * 0.9 - cast * 1.3 + idleSway * 0.05 * (1 - walk);
      rig.armR.rotation.x = swing * 0.45 - atk * 1.95 - cast * 1.3 - idleSway * 0.05 * (1 - walk);
      rig.armL.rotation.z = 0.08;
      rig.armR.rotation.z = -0.08;
      rig.head.position.y = rig.headBaseY + Math.sin(t * 2.2 + 0.5 + this.phaseOff) * 0.8;
      rig.head.rotation.y = Math.sin(t * 1.1 + this.phaseOff) * 0.06;
    } else if (rig.type === 'single') {
      const atk = Math.sin(this.attackT * Math.PI);
      const cast = Math.sin(this.castT * Math.PI);
      let yOff = this.hover + Math.sin(t * this.bobFreq + this.phaseOff) * this.bobAmp;
      let rz = Math.sin(t * 1.7 + this.phaseOff) * 0.04;
      let ry = 0;
      let sy = 1, sxz = 1;
      switch (this.kind) {
        case 'paperling':
          ry = atk * Math.PI * 2;
          rz += Math.sin(t * 2.6 + this.phaseOff) * 0.09 + cast * 0.15;
          yOff += cast * 10;
          break;
        case 'inkdrop': {
          const bounce = Math.abs(Math.sin(t * 7 + this.phaseOff));
          yOff = bounce * 16;
          sy = 0.82 + bounce * 0.32;
          sxz = 1 / Math.sqrt(sy);
          break;
        }
        case 'paperplane':
          rz = Math.sin(t * 3.2 + this.phaseOff) * 0.22;
          yOff = 16 + Math.sin(t * 2.4 + this.phaseOff) * 4 + cast * 10;
          break;
        case 'bellringer':
          rz = Math.sin(t * 15 + this.phaseOff) * 0.13 + cast * Math.sin(t * 30) * 0.22;
          yOff = 8 + Math.sin(t * 2 + this.phaseOff) * 3;
          break;
        case 'stackpile':
          rz = Math.sin(t * 2.6 + this.phaseOff) * 0.07;
          sy = 1 + Math.sin(t * 3 + this.phaseOff) * 0.03;
          break;
        case 'boss':
          rz = Math.sin(t * 1.1 + this.phaseOff) * 0.03;
          ry = atk * 0.2;
          sy = 1 + Math.sin(t * 1.8 + this.phaseOff) * 0.025 + cast * 0.09;
          sxz = 1 + cast * 0.06;
          if (cast > 0) yOff += cast * 8;
          break;
        default:
          rz += atk * 0.2;
      }
      if (this.defeatedFlag) { yOff = -8; rz = 0.18; ry = 0; sy = 0.9; sxz = 1.02; }
      rig.pivot.position.y = yOff;
      rig.pivot.rotation.z = rz;
      rig.pivot.rotation.y = ry;
      rig.pivot.scale.set(sxz * scale, sy * scale, sxz * scale);
    } else if (rig.type === 'chest') {
      rig.pivot.scale.setScalar(scale);
      if (this.openT !== undefined) {
        this.openT = Math.min(1, this.openT + dt / 0.32);
        const e = 1 - Math.pow(1 - this.openT, 3);
        rig.lidGroup.rotation.x = -1.9 * e;
        if (this.openT >= 1 && !this._burstDone) {
          this._burstDone = true;
          this.world.burst(this.x, this.y, '#ffd43b', 16, { spread: 150, up: 260 });
        }
        if (now > (this.removeAt || 0)) this.remove(false);
      }
    }
  }
}

// 掉落道具（悬浮旋转 + 光环）
class VoxelItem {
  constructor(world, icon, x, y) {
    this.world = world;
    this.x = x;
    this.y = y;
    this.destroyed = false;
    const def = ITEM_MODELS[icon] || ITEM_MODELS.item_faith;
    const mainColor = Object.values(def.palette)[0];
    this.mat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: new THREE.Color(mainColor), emissiveIntensity: 0.25 });
    const geo = voxelGeo('item_' + icon, def.rows, def.palette, def.s, def.depth);
    this.group = new THREE.Group();
    this.pivot = new THREE.Group();
    this.group.add(this.pivot);
    this.pivot.add(new THREE.Mesh(geo, this.mat));

    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd43b, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
    this.ring = new THREE.Mesh(world.ringGeo, ringMat);
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.y = 1.2;
    this.ringBase = def.s * 4.2;
    this.ring.scale.setScalar(this.ringBase);
    this.group.add(this.ring);

    const sh = new THREE.Mesh(world.shadowGeo, world.shadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.scale.setScalar(def.s * 8);
    sh.position.y = 0.8;
    this.group.add(sh);

    this.off = Math.random() * Math.PI * 2;
    this.group.position.set(toWX(x), 0, toWZ(y));
    world.scene.add(this.group);
    world.updatables.add(this);
  }

  update(dt, t) {
    this.pivot.position.y = 18 + Math.sin(t * 2.4 + this.off) * 7;
    this.pivot.rotation.y += dt * 1.9;
    this.mat.emissiveIntensity = 0.22 + 0.12 * Math.sin(t * 4 + this.off);
    this.ring.scale.setScalar(this.ringBase * (1 + Math.sin(t * 2.4 + this.off) * 0.14));
    this.ring.material.opacity = 0.25 + 0.15 * Math.sin(t * 3 + this.off);
  }

  remove(withBurst = false) {
    if (this.destroyed) return;
    this.destroyed = true;
    if (withBurst) this.world.burst(this.x, this.y, '#ffd43b', 8);
    this.world.scene.remove(this.group);
    this.world.updatables.delete(this);
    this.mat.dispose();
    this.ring.material.dispose();
  }

  dispose() { this.remove(false); }
}

// 子弹（体素化弹幕）
class VoxelBullet {
  constructor(world, texture, x, y, size = 24, style = null) {
    this.world = world;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 1;
    this.spinPhase = Math.random() * Math.PI * 2;
    this.pulseScale = 1;
    this.destroyed = false;
    this.mats = [];

    const g = new THREE.Group();
    const s = Math.max(8, size * 0.62);
    const mkMat = (color, emissive, ei = 0.85) => {
      const m = new THREE.MeshLambertMaterial({ color, emissive, emissiveIntensity: ei });
      this.mats.push(m);
      return m;
    };
    const addBox = (w, h, d, mat, px = 0, py = 0, pz = 0) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(px, py, pz);
      g.add(mesh);
      return mesh;
    };

    switch (texture) {
      case 'bullet_player': {
        const m = mkMat(0xffd43b, 0xffb400, 0.95);
        addBox(s, s, s, m);
        addBox(s * 0.55, s * 0.55, s * 0.9, mkMat(0xffe066, 0xffb400, 0.6), 0, 0, -s * 0.9);
        this.style = 'cube';
        break;
      }
      case 'bullet_ink': {
        const m = mkMat(0x9c6bff, 0x7b4dff, 0.7);
        const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(s * 0.62, 0), m);
        g.add(mesh);
        this.style = 'pulse';
        break;
      }
      case 'bullet_staple': {
        const m = mkMat(0xdee2e6, 0x868e96, 0.35);
        addBox(s * 0.45, s * 0.45, s * 1.6, m);
        addBox(s * 0.3, s * 0.3, s * 0.6, m, s * 0.45, 0, s * 0.95);
        addBox(s * 0.3, s * 0.3, s * 0.6, m, -s * 0.45, 0, s * 0.95);
        this.style = 'aim';
        break;
      }
      case 'bullet_cross': {
        const m = mkMat(0xe03131, 0xff4d4d, 0.8);
        addBox(s * 1.6, s * 0.5, s * 0.55, m);
        addBox(s * 0.55, s * 0.5, s * 1.6, m);
        this.style = 'aimspin';
        break;
      }
      case 'bullet_boss': {
        const m = mkMat(0xff006e, 0xff006e, 1.0);
        addBox(s, s, s, m);
        addBox(s * 0.55, s * 0.55, s * 0.55, mkMat(0xffdeeb, 0xff8fab, 0.9));
        this.style = 'cube';
        break;
      }
      case 'bomb': {
        const m = mkMat(0xff4d4d, 0xff2b2b, 0.9);
        addBox(s, s, s, m);
        addBox(s * 0.5, s * 0.5, s * 0.5, mkMat(0xffd43b, 0xffd43b, 0.9), 0, s * 0.7, 0);
        this.style = 'bomb';
        break;
      }
      default: {
        const m = mkMat(0xff4d4d, 0xff2b2b, 0.85);
        addBox(s, s, s, m);
        this.style = 'cube';
      }
    }
    this.group = g;
    this.group.position.set(toWX(x), 16, toWZ(y));
    world.scene.add(g);
    world.updatables.add(this);
  }

  sync(x, y, vx, vy) {
    this.x = x;
    this.y = y;
    if (vx !== undefined) { this.vx = vx; this.vy = vy; }
  }

  setPulse(p) { this.pulseScale = p; }

  update(dt, t) {
    if (this.destroyed) return;
    this.group.position.set(toWX(this.x), 16, toWZ(this.y));
    const yaw = yawFromDir(this.vx, this.vy);
    if (this.style === 'aim') {
      this.group.rotation.y = yaw;
    } else if (this.style === 'aimspin') {
      this.group.rotation.y = yaw + t * 8;
    } else if (this.style === 'cube') {
      this.group.rotation.y = t * 7 + this.spinPhase;
      this.group.rotation.x = t * 5 + this.spinPhase;
    } else if (this.style === 'pulse') {
      this.group.scale.setScalar(1 + Math.sin(t * 12 + this.spinPhase) * 0.16);
    } else if (this.style === 'bomb') {
      this.group.rotation.y += dt * 2.2;
      this.group.scale.setScalar(this.pulseScale * (1 + Math.sin(t * 10) * 0.07));
    }
  }

  remove() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.world.scene.remove(this.group);
    this.world.updatables.delete(this);
    this.mats.forEach(m => m.dispose());
  }

  dispose() { this.remove(); }
}

// ================= 体素世界 =================
export class VoxelWorld {
  constructor() {
    this.failed = false;
    this.updatables = new Set();
    this.debris = [];
    this.ambient = [];
    this.debrisMats = new Map();
    this._raf = 0;
    this._cw = 0;
    this._ch = 0;
    this._shakeUntil = 0;
    this._shakeAmp = 0;
    this._themeKey = null;
    this.doorOpen = false;
    try {
      this._init();
    } catch (e) {
      console.warn('[VoxelWorld] WebGL 初始化失败，退回纯 Phaser 渲染', e);
      this.failed = true;
    }
  }

  _init() {
    let container = document.getElementById('voxel');
    if (!container) {
      container = document.createElement('div');
      container.id = 'voxel';
      document.body.insertBefore(container, document.body.firstChild);
    }
    this.container = container;
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'voxel-canvas';
    container.appendChild(this.canvas);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas, antialias: true, alpha: false, powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x05060c, 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 1, 5000);
    this.camBase = new THREE.Vector3(0, CAM_D * SIN_T, CAM_D * COS_T);
    this.camera.position.copy(this.camBase);
    this.camera.lookAt(0, 0, 0);

    // 灯光：半球环境光 + 斜向主光
    this.scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x2a2433, 1.35));
    const dir = new THREE.DirectionalLight(0xfff1dc, 1.9);
    dir.position.set(320, 800, 420);
    this.scene.add(dir);

    // 共享资源
    this.shadowTex = makeShadowTexture();
    this.shadowMat = new THREE.MeshBasicMaterial({ map: this.shadowTex, transparent: true, opacity: 0.9, depthWrite: false });
    this.shadowGeo = new THREE.PlaneGeometry(1, 1);
    this.boxGeo = new THREE.BoxGeometry(1, 1, 1);
    this.ringGeo = new THREE.RingGeometry(1, 1.35, 28);

    this._buildRoom();
    this._initAmbient();

    this._lastT = performance.now();
    const loop = () => {
      this._raf = requestAnimationFrame(loop);
      this._frame();
    };
    this._raf = requestAnimationFrame(loop);
  }

  // 构建房间：地板、四面墙、出口门、柱子、壁灯
  _buildRoom() {
    const s = this.scene;
    // 地板
    this.floorMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, FLOOR_D), this.floorMat);
    floor.rotation.x = -Math.PI / 2;
    s.add(floor);

    // 墙体材质
    this.wallMat = new THREE.MeshLambertMaterial({ color: 0x3d4454 });
    this.trimMat = new THREE.MeshLambertMaterial({ color: 0x5c6880 });
    this.pillarMat = new THREE.MeshLambertMaterial({ color: 0x7c8aa6 });
    this.lampMat = new THREE.MeshBasicMaterial({ color: 0xffd43b });
    this.doorFrameMat = new THREE.MeshLambertMaterial({ color: 0xffd43b });
    this.doorBarMat = new THREE.MeshBasicMaterial({ color: 0xff4d4d });
    this.doorOpenMat = new THREE.MeshBasicMaterial({ color: 0x51cf66, transparent: true, opacity: 0.55 });

    const addBox = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      s.add(m);
      return m;
    };

    const WH = 84;
    const wallDepth = WALL / SIN_T;
    const zMin = -FLOOR_D / 2;
    const zMax = FLOOR_D / 2;
    const gapTop = toWZ(DOOR.y);
    const gapBot = toWZ(DOOR.y + DOOR.h);
    const rx = toWX(W - WALL / 2);

    // 上 / 下 / 左墙
    addBox(W, WH, wallDepth, 0, WH / 2, toWZ(WALL / 2), this.wallMat);
    addBox(W, 56, wallDepth, 0, 28, toWZ(H - WALL / 2), this.wallMat);
    addBox(WALL, WH, FLOOR_D, toWX(WALL / 2), WH / 2, 0, this.wallMat);
    // 右墙（中间留门洞）
    const topLen = gapTop - zMin;
    const botLen = zMax - gapBot;
    addBox(WALL, WH, topLen, rx, WH / 2, (zMin + gapTop) / 2, this.wallMat);
    addBox(WALL, WH, botLen, rx, WH / 2, (gapBot + zMax) / 2, this.wallMat);

    // 墙顶压条
    addBox(W + 16, 9, wallDepth + 6, 0, WH + 4, toWZ(WALL / 2), this.trimMat);
    addBox(W + 16, 9, wallDepth + 6, 0, 56 + 4, toWZ(H - WALL / 2), this.trimMat);
    addBox(WALL + 6, 9, FLOOR_D, toWX(WALL / 2), WH + 4, 0, this.trimMat);

    // 四角立柱
    const px = W / 2 - WALL / 2;
    const pz = FLOOR_D / 2 - wallDepth / 2;
    [[-px, -pz], [px, -pz], [-px, pz], [px, pz]].forEach(([x, z]) => {
      addBox(WALL + 12, WH + 18, wallDepth + 12, x, (WH + 18) / 2, z, this.pillarMat);
    });

    // 出口门框
    const postH = WH + 16;
    addBox(WALL + 8, postH, 16, rx, postH / 2, gapTop - 8, this.doorFrameMat);
    addBox(WALL + 8, postH, 16, rx, postH / 2, gapBot + 8, this.doorFrameMat);
    addBox(WALL + 6, 12, gapBot - gapTop + 32, rx, postH, (gapTop + gapBot) / 2, this.doorFrameMat);

    // 门闸（锁住时显示红色光栅）
    this.doorBars = new THREE.Group();
    [-44, 0, 44].forEach(z => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(10, 68, 14), this.doorBarMat);
      bar.position.set(rx - 4, 34, z);
      this.doorBars.add(bar);
    });
    s.add(this.doorBars);

    // 开门时的绿色出口光带
    this.doorOpenGlow = new THREE.Mesh(new THREE.BoxGeometry(8, 2, gapBot - gapTop), this.doorOpenMat);
    this.doorOpenGlow.position.set(rx - 6, 1.5, (gapTop + gapBot) / 2);
    this.doorOpenGlow.visible = false;
    s.add(this.doorOpenGlow);

    // 壁灯（发光体素块）
    this.lamps = [];
    const lampPositions = [
      [-420, toWZ(WALL + 2)], [-140, toWZ(WALL + 2)], [140, toWZ(WALL + 2)], [420, toWZ(WALL + 2)],
      [toWX(WALL + 2), -220], [toWX(WALL + 2), 220],
    ];
    lampPositions.forEach(([lx, lz], i) => {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(i < 4 ? 16 : 8, 16, i < 4 ? 8 : 16), this.lampMat);
      lamp.position.set(lx, 52, lz);
      s.add(lamp);
      this.lamps.push(lamp);
    });

    // 区域彩色点光源，烘托氛围
    this.accentLight = new THREE.PointLight(0xffd43b, 2.2, 1600, 1.4);
    this.accentLight.position.set(0, 220, 120);
    s.add(this.accentLight);
  }

  _initAmbient() {
    // 漂浮的微光尘埃
    this.ambientMat = new THREE.MeshBasicMaterial({ color: 0xffd43b, transparent: true, opacity: 0.35 });
    for (let i = 0; i < 22; i++) {
      const size = 2.5 + Math.random() * 3;
      const mesh = new THREE.Mesh(this.boxGeo, this.ambientMat);
      const a = { mesh, size, x: (Math.random() - 0.5) * (W - 100), y: 10 + Math.random() * 140, z: (Math.random() - 0.5) * (FLOOR_D - 120), vy: 6 + Math.random() * 12, phase: Math.random() * 6 };
      mesh.scale.setScalar(size);
      mesh.position.set(a.x, a.y, a.z);
      this.scene.add(mesh);
      this.ambient.push(a);
    }
  }

  _debrisMat(color) {
    const key = color.getHexString();
    let m = this.debrisMats.get(key);
    if (!m) {
      m = new THREE.MeshLambertMaterial({ color: color.clone(), emissive: color.clone().multiplyScalar(0.35) });
      this.debrisMats.set(key, m);
    }
    return m;
  }

  // ================= 房间 / 门 =================
  setRoom(bgKey) {
    if (this.failed) return;
    const th = THEMES[bgKey] || THEMES.C1A;
    if (this._themeKey === bgKey) return;
    this._themeKey = bgKey;
    if (this.floorMat.map) this.floorMat.map.dispose();
    this.floorMat.map = makeFloorTexture(th.f1, th.f2);
    this.floorMat.needsUpdate = true;
    this.wallMat.color.set(th.wall);
    this.trimMat.color.set(th.top);
    this.pillarMat.color.set(th.trim);
    this.lampMat.color.set(th.lamp);
    this.ambientMat.color.set(th.lamp);
    this.doorFrameMat.color.set(th.lamp);
    this.accentLight.color.set(th.lamp);
  }

  setDoor(open) {
    if (this.failed) return;
    this.doorOpen = !!open;
    this.doorBars.visible = !this.doorOpen;
    this.doorOpenGlow.visible = this.doorOpen;
  }

  shake(duration = 80, intensity = 0.005) {
    if (this.failed) return;
    this._shakeUntil = performance.now() + duration;
    this._shakeAmp = intensity;
  }

  // ================= 粒子 / 碎片 =================
  burst(x, y, color = '#ffd43b', n = 6, opts = {}) {
    if (this.failed) return;
    const base = new THREE.Color(color);
    for (let i = 0; i < n; i++) {
      const c = base.clone();
      c.offsetHSL(0, 0, (Math.random() - 0.5) * 0.15);
      this._spawnDebris(x, y, c, opts);
    }
  }

  deathBurst(actor, count = 18, spread = 200) {
    if (this.failed) return;
    const cols = actor.colors && actor.colors.length ? actor.colors : ['#ffffff'];
    const s = actor.rig?.s || 6;
    for (let i = 0; i < count; i++) {
      const c = new THREE.Color(cols[Math.floor(Math.random() * cols.length)]);
      this._spawnDebris(actor.x + (Math.random() - 0.5) * 18, actor.y + (Math.random() - 0.5) * 18, c, {
        size: s * (0.55 + Math.random() * 0.55), spread, up: 280, life: 0.55 + Math.random() * 0.45, y0: 20 + Math.random() * 40,
      });
    }
  }

  _spawnDebris(sx, sy, color, opts = {}) {
    if (this.debris.length > 180) {
      const old = this.debris.shift();
      this.scene.remove(old.mesh);
    }
    const size = opts.size || (4 + Math.random() * 5);
    const mesh = new THREE.Mesh(this.boxGeo, this._debrisMat(color));
    const spread = opts.spread ?? 130;
    const up = opts.up ?? 180;
    const life = opts.life ?? (0.45 + Math.random() * 0.35);
    const d = {
      mesh,
      x: toWX(sx), y: opts.y0 ?? 24, z: toWZ(sy),
      vx: (Math.random() - 0.5) * spread * 2,
      vy: 60 + Math.random() * up,
      vz: (Math.random() - 0.5) * spread * 1.4,
      rx: (Math.random() - 0.5) * 10, ry: (Math.random() - 0.5) * 10, rz: (Math.random() - 0.5) * 10,
      size, life, maxLife: life,
    };
    mesh.scale.setScalar(size);
    mesh.position.set(d.x, d.y, d.z);
    this.scene.add(mesh);
    this.debris.push(d);
  }

  // ================= 实体工厂 =================
  _mkHumanoidActor(def, x, y, opts) {
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const rig = buildHumanoid(def, mat);
    return new Actor(this, rig, x, y, { ...opts, colors: Object.values(def.palette), shadow: opts.shadow || Math.round(rig.width * 1.05) });
  }

  createPlayer(x, y) {
    if (this.failed) return dummyActor;
    return this._mkHumanoidActor({
      key: 'player', s: 7, depth: 6, palette: PLAYER_PALETTE,
      head: HUMAN_GRID.head, body: HUMAN_GRID.body, arm: HUMAN_GRID.arm, leg: HUMAN_GRID.leg,
      weapon: { color: '#adb5bd', len: 2.8 },
    }, x, y, { kind: 'humanoid', yaw: Math.PI / 2, shadow: 70 });
  }

  createEnemy(id, x, y) {
    if (this.failed) return dummyActor;
    if (id === 'echo') {
      return this._mkHumanoidActor({
        key: 'echo', s: 6, depth: 6, palette: ECHO_PALETTE,
        head: HUMAN_GRID.head, body: HUMAN_GRID.body, arm: HUMAN_GRID.arm, leg: HUMAN_GRID.leg,
        weapon: { color: '#d0bfff', len: 2.2, w: 0.7, h: 0.7 },
      }, x, y, { kind: 'humanoid', yaw: Math.PI / 2, shadow: 60 });
    }
    if (id === 'corrector') {
      return this._mkHumanoidActor({
        key: 'corrector', s: 8, depth: 6, palette: CORRECTOR_PALETTE,
        head: HUMAN_GRID.head, body: HUMAN_GRID.body, arm: HUMAN_GRID.arm, leg: HUMAN_GRID.leg,
        weapon: { color: '#e03131', len: 3.2, w: 0.7, h: 0.7 },
      }, x, y, { kind: 'humanoid', yaw: Math.PI / 2, shadow: 78 });
    }
    const def = SINGLE_MODELS[id] || SINGLE_MODELS.paperling;
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const rig = buildSingle({ ...def, key: id }, mat);
    return new Actor(this, rig, x, y, {
      kind: def.kind, colors: Object.values(def.palette),
      hover: def.hover, bobAmp: def.bobAmp, bobFreq: def.bobFreq, shadow: def.shadow,
      attackDur: 0.3,
    });
  }

  createBoss(id, x, y) {
    if (this.failed) return dummyActor;
    if (id === 'zjw') {
      return this._mkHumanoidActor({
        key: 'zjw', s: 12, depth: 6, palette: ZJW_PALETTE,
        head: ZJW_GRID.head, body: ZJW_GRID.body, arm: ZJW_GRID.arm, leg: ZJW_GRID.leg,
      }, x, y, { kind: 'humanoid', yaw: 0, shadow: 160, attackDur: 0.35 });
    }
    const def = SINGLE_MODELS[id] || SINGLE_MODELS.reader;
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const rig = buildSingle({ ...def, key: 'boss_' + id }, mat);
    return new Actor(this, rig, x, y, {
      kind: 'boss', colors: Object.values(def.palette),
      hover: def.hover, bobAmp: def.bobAmp, bobFreq: def.bobFreq, shadow: def.shadow,
      yaw: 0, autoCast: true, attackDur: 0.45,
    });
  }

  createNpc(def, x, y) {
    if (this.failed) return dummyActor;
    const base = new THREE.Color(def.color);
    const main = '#' + base.getHexString();
    const light = '#' + base.clone().lerp(new THREE.Color('#ffffff'), 0.45).getHexString();
    const dark = '#' + base.clone().multiplyScalar(0.55).getHexString();
    return this._mkHumanoidActor({
      key: 'npc_' + def.id, s: 6, depth: 6,
      palette: { h: '#2b2320', s: '#f1c27d', e: '#1a1a1a', j: main, y: light, p: dark, b: '#16181d' },
      head: HUMAN_GRID.head, body: HUMAN_GRID.body, arm: HUMAN_GRID.arm, leg: HUMAN_GRID.leg,
    }, x, y, { kind: 'humanoid', yaw: Math.PI / 2, shadow: 58 });
  }

  createItem(icon, x, y) {
    if (this.failed) return dummyActor;
    return new VoxelItem(this, icon, x, y);
  }

  createChest(x, y) {
    if (this.failed) return dummyActor;
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const rig = buildChest(mat);
    return new Actor(this, rig, x, y, { kind: 'chest', colors: ['#8b5a2b', '#ffd43b'], yaw: 0, shadow: 72 });
  }

  createBullet(texture, x, y, size = 24) {
    if (this.failed) return dummyBullet;
    return new VoxelBullet(this, texture, x, y, size);
  }

  createBomb(x, y) {
    if (this.failed) return dummyBullet;
    return new VoxelBullet(this, 'bomb', x, y, 40);
  }

  // ================= 帧循环 =================
  _syncViewport() {
    const cv = document.querySelector('#app canvas');
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    const st = this.canvas.style;
    st.left = r.left + 'px';
    st.top = r.top + 'px';
    st.width = r.width + 'px';
    st.height = r.height + 'px';
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(r.width * pr);
    const ph = Math.round(r.height * pr);
    if (pw !== this._cw || ph !== this._ch) {
      this._cw = pw;
      this._ch = ph;
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(pw, ph, false);
    }
  }

  _frame() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - this._lastT) / 1000);
    this._lastT = now;
    const t = now / 1000;

    this._syncViewport();

    // 相机震动
    let ox = 0, oy = 0;
    if (now < this._shakeUntil) {
      const k = (this._shakeUntil - now) / 1000;
      ox = (Math.random() - 0.5) * this._shakeAmp * 6000 * k;
      oy = (Math.random() - 0.5) * this._shakeAmp * 6000 * k;
    }
    this.camera.position.set(this.camBase.x + ox, this.camBase.y + oy, this.camBase.z);
    this.camera.lookAt(0, 0, 0);

    for (const u of this.updatables) u.update(dt, t, now);

    // 碎片物理
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.life -= dt;
      if (d.life <= 0) {
        this.scene.remove(d.mesh);
        this.debris.splice(i, 1);
        continue;
      }
      d.vy -= 1300 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;
      if (d.y < 2 && d.vy < 0) {
        d.y = 2;
        d.vy *= -0.35;
        d.vx *= 0.65;
        d.vz *= 0.65;
      }
      const k = d.life / d.maxLife;
      d.mesh.position.set(d.x, d.y, d.z);
      d.mesh.rotation.x += d.rx * dt;
      d.mesh.rotation.y += d.ry * dt;
      d.mesh.rotation.z += d.rz * dt;
      d.mesh.scale.setScalar(d.size * (0.35 + 0.65 * k));
    }

    // 漂浮尘埃
    for (const a of this.ambient) {
      a.y += a.vy * dt;
      a.x += Math.sin(t * 0.6 + a.phase) * dt * 8;
      if (a.y > 170) {
        a.y = 6;
        a.x = (Math.random() - 0.5) * (W - 100);
        a.z = (Math.random() - 0.5) * (FLOOR_D - 120);
      }
      a.mesh.position.set(a.x, a.y, a.z);
    }

    // 锁门时红色光栅闪烁
    if (!this.doorOpen) {
      this.doorBarMat.color.setRGB(1, 0.3 + 0.15 * Math.sin(t * 6), 0.3);
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this.failed) return;
    cancelAnimationFrame(this._raf);
    for (const u of [...this.updatables]) {
      try { u.dispose(); } catch (e) { /* ignore */ }
    }
    this.updatables.clear();
    for (const d of this.debris) this.scene.remove(d.mesh);
    this.debris = [];
    for (const a of this.ambient) this.scene.remove(a.mesh);
    this.ambient = [];
    try { this.renderer.dispose(); } catch (e) { /* ignore */ }
    if (this.canvas && this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
    this.canvas = null;
    this.failed = true;
  }
}

// WebGL 不可用时的占位对象，保证游戏逻辑仍可运行
const dummyActor = {
  sync() {}, attack() {}, cast() {}, hit() {}, kill() {}, remove() {}, dispose() {},
  setYawDir() {}, setPhase() {}, setCharging() {}, setDefeated() {},
  open() {},
};
const dummyBullet = {
  sync() {}, setPulse() {}, remove() {}, dispose() {},
};
