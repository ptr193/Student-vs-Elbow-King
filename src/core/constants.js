// 全局常量：横屏 16:9 逻辑分辨率与房间布局
export const W = 1280;
export const H = 720;
export const WALL = 30;

// 可行走区域（墙内）
export const PLAY = { x: WALL, y: WALL, w: W - WALL * 2, h: H - WALL * 2 };

// 右侧出口门（墙上的门洞）
export const DOOR = { x: W - WALL - 12, y: H / 2 - 58, w: 24, h: 116 };

export const PLAYER_SPEED = 270; // px/s
export const BULLET_SPEED = 760; // px/s

// 章节 / 子区域
export const AREAS = [
  { id: 'C1', name: '走廊', sub: 'C1-A', subName: '走廊入口', bg: 'C1A', tint: '#2c303a' },
  { id: 'C1', name: '走廊', sub: 'C1-B', subName: '走廊深处', bg: 'C1B', tint: '#3a2f1d' },
  { id: 'C2', name: '深处', sub: 'C2-A', subName: '暗红回廊', bg: 'C2A', tint: '#3a1a1e' },
  { id: 'C2', name: '深处', sub: 'C2-B', subName: '档案室', bg: 'C2B', tint: '#151f3a' },
  { id: 'C3', name: '最终战场', sub: 'C3', subName: '王座前', bg: 'C3', tint: '#1a1710' },
];

// 一整局房间顺序（v1.5：3 大章 / 5 个子区域 / 28 间，含分岔路与 6 个小 BOSS）
export const ROOM_PLAN = [
  // ---- C1-A 走廊入口：热身 ----
  { area: 0, type: 'battle', trash: 3 },
  { area: 0, type: 'item' },
  { area: 0, type: 'battle', trash: 4 },
  { area: 0, type: 'rest' },
  // ---- C1-B 走廊深处：精英出现 ----
  { area: 1, type: 'battle', trash: 4, elite: 1 },
  { area: 1, type: 'battle', trash: 5, elite: 1 },
  { area: 1, type: 'branch' },
  { area: 1, type: 'miniBoss', boss: 'reader' },
  { area: 1, type: 'battle', trash: 4, elite: 1 },
  { area: 1, type: 'item' },
  { area: 1, type: 'stageBoss', boss: 'bulletin' },
  // ---- C2-A 暗红回廊：精英常态化 ----
  { area: 2, type: 'battle', trash: 5, elite: 2 },
  { area: 2, type: 'trap', trash: 4, elite: 1 },
  { area: 2, type: 'miniBoss', boss: 'timer' },
  { area: 2, type: 'miniBoss', boss: 'overseer' },
  { area: 2, type: 'battle', trash: 6, elite: 2 },
  // ---- C2-B 档案室：窒息 ----
  { area: 3, type: 'battle', trash: 6, elite: 2 },
  { area: 3, type: 'branch' },
  { area: 3, type: 'miniBoss', boss: 'chalkboard' },
  { area: 3, type: 'elite', elite: 3 },
  { area: 3, type: 'miniBoss', boss: 'broadcast' },
  { area: 3, type: 'battle', trash: 7, elite: 2 },
  { area: 3, type: 'stageBoss', boss: 'tribunal' },
  // ---- C3 最终战场 ----
  { area: 4, type: 'battle', trash: 6, elite: 3 },
  { area: 4, type: 'miniBoss', boss: 'ranking' },
  { area: 4, type: 'elite', elite: 4 },
  { area: 4, type: 'battle', trash: 7, elite: 3 },
  { area: 4, type: 'finalBoss', boss: 'zjw' },
];

export const BOSS_INFO = {
  reader: { name: '读卡机', color: '#cc5de8', hp: [4, 8] },
  timer: { name: '计时器', color: '#aab0ff', hp: [8, 14] },
  chalkboard: { name: '抄写板', color: '#ced4da', hp: [10, 16] },
  ranking: { name: '排名表', color: '#ffd43b', hp: [12, 20] },
  bulletin: { name: '通告板', color: '#ffd43b', hp: [15, 25, 35] },
  tribunal: { name: '审判台', color: '#cc5de8', hp: [20, 30, 45] },
  zjw: { name: '肘击王', color: '#ff006e', hp: [12, 12] },
  // v1.5 新增
  overseer: { name: '监工', color: '#4dabf7', hp: [10, 16] },
  broadcast: { name: '广播站', color: '#ff922b', hp: [12, 18] },
  // v2.0 六周目新增
  divide: { name: '一生分水岭', color: '#e9ecef', hp: [18, 30] },
};

// 杂兵 / 精英怪
export const ENEMY_DEFS = {
  // 杂兵
  paperling: { name: '纸片人', kind: 'trash', hp: 2, speed: 90, radius: 20, spriteSize: 72, attack: 'ink_shot', cd: 2100, gold: [5, 10], color: '#f1f3f5', desc: '飘动的纸片，会射出墨迹弹' },
  redmarker: { name: '红叉兵', kind: 'trash', hp: 4, speed: 150, radius: 22, spriteSize: 80, attack: 'rush_throw', cd: 2400, gold: [8, 15], color: '#ff5c5c', desc: '近身冲撞，也会投掷红色印章' },
  inkdrop: { name: '墨滴', kind: 'trash', hp: 1, speed: 190, radius: 16, spriteSize: 56, attack: 'contact_slow', cd: 0, gold: [3, 8], color: '#2b2b2b', desc: '快速弹跳，碰到会减速' },
  paperplane: { name: '纸飞机', kind: 'trash', hp: 2, speed: 210, radius: 18, spriteSize: 80, attack: 'dive', cd: 2600, gold: [5, 12], color: '#e9ecef', desc: '波浪轨迹飞行，俯冲攻击' },
  shredder: { name: '碎纸机', kind: 'trash', hp: 3, speed: 85, radius: 22, spriteSize: 76, attack: 'shred_trail', cd: 900, gold: [8, 14], color: '#aab0ff', desc: '缓慢推进，身后留下减速纸屑带' },
  punctuator: { name: '标点兵', kind: 'trash', hp: 3, speed: 110, radius: 20, spriteSize: 70, attack: 'punct_shot', cd: 2300, gold: [8, 15], color: '#ffa94d', desc: '发射逗号（减速）与句号（定身）弹幕' },
  // 精英
  bellringer: { name: '铃铛手', kind: 'elite', hp: 3, speed: 200, radius: 26, spriteSize: 88, attack: 'noise_aura', cd: 0, gold: [30, 40], color: '#ffd43b', desc: '不直接攻击，噪音让其他怪加速、玩家减速', flee: true },
  stackpile: { name: '堆积体', kind: 'elite', hp: 6, speed: 70, radius: 30, spriteSize: 96, attack: 'split', cd: 0, gold: [35, 50], color: '#6c757d', desc: '被击中会分裂出小敌人', split: true },
  echo: { name: '回声', kind: 'elite', hp: 5, speed: 140, radius: 26, spriteSize: 72, attack: 'mimic', cd: 2200, gold: [30, 45], color: '#aab0ff', desc: '模仿你的移动轨迹，发射同色子弹' },
  corrector: { name: '批改者', kind: 'elite', hp: 8, speed: 120, radius: 28, spriteSize: 88, attack: 'red_arc', cd: 1900, gold: [40, 60], color: '#e03131', desc: '挥动红笔划出弧线弹幕' },
  perfect: { name: '满分者', kind: 'elite', hp: 7, speed: 230, radius: 24, spriteSize: 84, attack: 'perfect_beam', cd: 3200, gold: [45, 70], color: '#ffd43b', desc: '极速移动，发射全屏直线光束' },
  cabinet: { name: '档案柜', kind: 'elite', hp: 10, speed: 55, radius: 34, spriteSize: 96, attack: 'cabinet_spawn', cd: 4200, gold: [50, 80], color: '#8d6e63', desc: '带护甲的巨大柜体，会打开抽屉放出杂兵', armor: true },
  // 一生分水岭召唤的黑影（不进入随机池）
  shadow: { name: '黑影', kind: 'shadow', hp: 2, speed: 175, radius: 22, spriteSize: 76, attack: 'mimic', cd: 2000, gold: [0, 0], color: '#343a40', desc: '分水岭生成的黑影，与你一样强' },
};

export const TRASH_POOL = ['paperling', 'redmarker', 'inkdrop', 'paperplane', 'shredder', 'punctuator'];
export const ELITE_POOL = ['bellringer', 'stackpile', 'echo', 'corrector', 'perfect', 'cabinet'];
// C1 区域只使用最初的四只，避免新手被新怪机制淹没
export const TRASH_POOL_EARLY = ['paperling', 'redmarker', 'inkdrop', 'paperplane'];
export const ELITE_POOL_EARLY = ['bellringer', 'stackpile', 'echo', 'corrector'];

export const RARITY_COLOR = {
  '普通': '#adb5bd',
  '稀有': '#74c0fc',
  '史诗': '#cc5de8',
  '传说': '#ffd43b',
};

// ===== v2.0 八周目配置 =====
// hpMult/atkMult：敌人血量/攻击倍率；density：怪物密度倍率
// weapon：初始武器；items：初始道具；hpLock：血条封锁 50%
// tint：周目画面色调叠加；story：周目剧情类型；bossHpMult：BOSS 血量倍率
export const CYCLE_CONFIG = [
  { cycle: 1, title: '一周目 · 正常游玩', hpMult: 1.0, atkMult: 1.0, density: 1.0, weapon: null, items: [], hpLock: false, tint: null, story: 'normal', bossHpMult: 1.0 },
  { cycle: 2, title: '二周目 · 虚影引路', hpMult: 0.3, atkMult: 0.3, density: 0.12, weapon: 'pistol', items: ['draft_paper'], hpLock: true, tint: 0x4a6a9a, story: 'guide', bossHpMult: 0.3 },
  { cycle: 3, title: '三周目 · 同学们的遭遇', hpMult: 1.5, atkMult: 1.3, density: 1.4, weapon: 'shotgun', items: ['draft_paper', 'red_pen'], hpLock: true, tint: null, story: 'chaser', bossHpMult: 1.5 },
  { cycle: 4, title: '四周目 · 未来世界', hpMult: 1.2, atkMult: 1.1, density: 1.0, weapon: 'shotgun', items: ['draft_paper', 'red_pen'], hpLock: true, tint: 0x3a7a8a, story: 'wife', bossHpMult: 1.2 },
  { cycle: 5, title: '五周目 · 困难重复', hpMult: 2.0, atkMult: 1.8, density: 1.6, weapon: 'shotgun', items: ['draft_paper', 'red_pen', 'paperweight'], hpLock: true, tint: null, story: 'hard', bossHpMult: 2.0 },
  { cycle: 6, title: '六周目 · 一生分水岭', hpMult: 2.2, atkMult: 2.0, density: 1.8, weapon: 'charge', items: ['stamp', 'draft_paper', 'red_pen'], hpLock: true, tint: null, story: 'divide', bossHpMult: 2.0 },
  { cycle: 7, title: '七周目 · 极限挑战', hpMult: 3.0, atkMult: 2.5, density: 2.2, weapon: 'charge', items: ['stamp', 'draft_paper'], hpLock: true, tint: 0x5a1a1a, story: 'extreme', bossHpMult: 2.5 },
  { cycle: 8, title: '八周目 · 终章 · 回忆', hpMult: 0.2, atkMult: 0.2, density: 0.1, weapon: 'charge', items: ['stamp', 'notebook', 'alarm_clock'], hpLock: true, tint: 0xb8a25a, story: 'memory', bossHpMult: 0.2 },
];
