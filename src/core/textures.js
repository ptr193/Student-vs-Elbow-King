// 程序化像素风纹理：低分辨率像素网格 + 限定调色板，硬边缘，无抗锯齿
// 角色 / 怪物 / BOSS / 道具 / 子弹为像素风；UI 面板与 Kenney 素材保持清晰

function make(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  return { c, x };
}

// 像素块
function px(x, cx, cy, w, h, color) {
  x.fillStyle = color;
  x.fillRect(cx, cy, w, h);
}

// 像素矩形描边
function pxRect(x, cx, cy, w, h, color) {
  px(x, cx, cy, w, 1, color);
  px(x, cx, cy + h - 1, w, 1, color);
  px(x, cx, cy, 1, h, color);
  px(x, cx + w - 1, cy, 1, h, color);
}

// 像素椭圆阴影（用行宽模拟）
function pxShadow(x, cx, cy, w, h, color = 'rgba(0,0,0,0.35)') {
  x.fillStyle = color;
  for (let i = 0; i < h; i++) {
    const k = 1 - Math.abs((i - (h - 1) / 2) / ((h - 1) / 2 || 1));
    const rw = Math.max(1, Math.round(w * (0.55 + 0.45 * k)));
    x.fillRect(cx + Math.floor((w - rw) / 2), cy + i, rw, 1);
  }
}

function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function lin(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([p, col]) => g.addColorStop(p, col));
  return g;
}

function rad(ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  stops.forEach(([p, col]) => g.addColorStop(p, col));
  return g;
}

function shadow(ctx, color, blur, ox = 0, oy = 0) {
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = ox;
  ctx.shadowOffsetY = oy;
}

function add(scene, key, canvas) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  scene.textures.addCanvas(key, canvas);
}

// 调色板
const C = {
  outline: '#12141c',
  skin: '#f2c48d', skinDark: '#c98f5a',
  hair: '#231a12',
  jacket: '#33405a', jacketHi: '#46577a', jacketDark: '#1d2436',
  scarf: '#e03c3c', scarfDark: '#a32525',
  gun: '#20242e', metal: '#4a5468',
  gold: '#ffd43b', goldDark: '#b8860b',
  white: '#f1f3f5', paper: '#e9ecef', paperDark: '#adb5bd',
  red: '#e03131', redDark: '#8f1d1d', redHi: '#ff8787',
  purple: '#b197fc', purpleDark: '#6f2dbd',
  blue: '#74c0fc', blueDark: '#1c4e80',
  green: '#69db7c', greenDark: '#2b8a3e',
  gray: '#868e96', grayDark: '#343a40', grayHi: '#ced4da',
  ink: '#16161f', inkHi: '#3a3a4a',
  teal: '#3bc9db', tealDark: '#0b7285',
};

// ============ 玩家（20x28 像素，3x 显示 60x84）============
function drawPlayer(frame = 0) {
  const { c, x } = make(20, 28);
  // 脚底阴影
  pxShadow(x, 4, 25, 12, 3);
  // 腿
  if (frame === 0) {
    px(x, 5, 18, 4, 6, C.jacketDark);
    px(x, 11, 18, 4, 6, C.jacketDark);
    px(x, 4, 24, 5, 2, '#0b0d12');
    px(x, 11, 24, 5, 2, '#0b0d12');
  } else {
    px(x, 4, 18, 4, 5, C.jacketDark);
    px(x, 12, 18, 4, 5, C.jacketDark);
    px(x, 3, 23, 5, 2, '#0b0d12');
    px(x, 12, 23, 5, 2, '#0b0d12');
  }
  // 身体（外套）
  px(x, 4, 10, 12, 9, C.jacket);
  px(x, 4, 10, 12, 1, C.jacketHi);
  px(x, 4, 17, 12, 2, C.jacketDark);
  // 外套描边
  pxRect(x, 3, 9, 14, 11, C.outline);
  // 红围巾
  px(x, 4, 7, 12, 3, C.scarf);
  px(x, 4, 9, 12, 1, C.scarfDark);
  px(x, 14, 9, 4, 2, C.scarfDark);
  // 头
  px(x, 6, 1, 8, 7, C.skin);
  px(x, 6, 5, 8, 2, C.skinDark);
  // 头发
  px(x, 6, 1, 8, 3, C.hair);
  px(x, 5, 2, 1, 4, C.hair);
  px(x, 14, 2, 1, 4, C.hair);
  // 眼睛
  px(x, 8, 5, 1, 2, '#1a1a1a');
  px(x, 12, 5, 1, 2, '#1a1a1a');
  // 头描边
  pxRect(x, 5, 0, 10, 9, C.outline);
  // 手臂 + 枪
  px(x, 13, 12, 4, 3, C.jacketHi);
  px(x, 16, 11, 4, 3, C.gun);
  px(x, 19, 12, 1, 1, C.gold);
  pxRect(x, 16, 10, 4, 5, C.outline);
  return c;
}

// ============ 杂兵（像素风）============
function drawPaperling() {
  const { c, x } = make(18, 18);
  pxShadow(x, 3, 15, 12, 3);
  // 纸张主体
  px(x, 4, 2, 10, 13, C.paper);
  px(x, 4, 2, 10, 1, '#ffffff');
  pxRect(x, 4, 2, 10, 13, C.outline);
  // 折角
  px(x, 12, 2, 2, 2, C.paperDark);
  // 墨迹
  px(x, 6, 9, 2, 2, C.ink);
  px(x, 11, 6, 2, 1, C.ink);
  px(x, 5, 12, 1, 1, C.ink);
  // 横线
  px(x, 6, 5, 6, 1, C.paperDark);
  px(x, 6, 8, 3, 1, C.paperDark);
  // 眼睛
  px(x, 7, 6, 1, 1, '#1a1a1a');
  px(x, 10, 6, 1, 1, '#1a1a1a');
  return c;
}

function drawRedmarker() {
  const { c, x } = make(20, 20);
  pxShadow(x, 3, 17, 14, 3);
  // 身体
  px(x, 4, 3, 12, 12, C.red);
  px(x, 4, 3, 12, 2, C.redHi);
  px(x, 4, 13, 12, 2, C.redDark);
  pxRect(x, 4, 3, 12, 12, C.outline);
  // 红叉
  px(x, 6, 6, 2, 2, '#fff0f0');
  px(x, 8, 8, 2, 2, '#fff0f0');
  px(x, 10, 10, 2, 2, '#fff0f0');
  px(x, 10, 6, 2, 2, '#fff0f0');
  px(x, 8, 8, 2, 2, '#fff0f0');
  px(x, 6, 10, 2, 2, '#fff0f0');
  // 眼睛
  px(x, 7, 9, 2, 2, '#ffffff');
  px(x, 11, 9, 2, 2, '#ffffff');
  px(x, 7, 10, 1, 1, '#1a1a1a');
  px(x, 12, 10, 1, 1, '#1a1a1a');
  return c;
}

function drawInkdrop() {
  const { c, x } = make(14, 16);
  pxShadow(x, 2, 13, 10, 3);
  // 墨滴
  px(x, 6, 1, 2, 2, C.ink);
  px(x, 5, 3, 4, 2, C.ink);
  px(x, 3, 5, 8, 8, C.ink);
  px(x, 4, 13, 6, 1, C.ink);
  pxRect(x, 3, 5, 8, 8, C.ink);
  // 高光
  px(x, 4, 6, 2, 3, C.inkHi);
  px(x, 4, 6, 1, 1, '#8a8aa0');
  // 眼睛
  px(x, 5, 9, 1, 2, C.redHi);
  px(x, 8, 9, 1, 2, C.redHi);
  return c;
}

function drawPaperplane() {
  const { c, x } = make(20, 14);
  pxShadow(x, 3, 11, 14, 3);
  // 纸飞机（朝右）
  px(x, 2, 3, 15, 1, C.white);
  px(x, 4, 4, 12, 1, C.paper);
  px(x, 6, 5, 10, 1, C.paperDark);
  px(x, 8, 6, 8, 1, C.paper);
  px(x, 6, 7, 8, 1, C.paper);
  px(x, 4, 8, 8, 1, C.paperDark);
  px(x, 2, 9, 6, 1, C.white);
  // 机头
  px(x, 16, 3, 2, 2, C.white);
  // 描边
  px(x, 2, 2, 15, 1, C.outline);
  px(x, 2, 10, 6, 1, C.outline);
  px(x, 17, 3, 1, 2, C.outline);
  // 眼睛
  px(x, 12, 5, 1, 1, '#1a1a1a');
  return c;
}

function drawBellringer() {
  const { c, x } = make(22, 24);
  pxShadow(x, 3, 21, 16, 3);
  // 铃体
  px(x, 9, 3, 4, 2, C.goldDark);
  px(x, 7, 5, 8, 2, C.gold);
  px(x, 5, 7, 12, 2, C.gold);
  px(x, 4, 9, 14, 8, C.gold);
  px(x, 4, 9, 14, 2, '#ffe066');
  px(x, 3, 15, 16, 3, C.goldDark);
  // 描边
  px(x, 4, 7, 14, 1, C.outline);
  px(x, 3, 8, 1, 9, C.outline);
  px(x, 18, 8, 1, 9, C.outline);
  px(x, 3, 17, 16, 1, C.outline);
  // 铃舌
  px(x, 10, 19, 2, 3, C.goldDark);
  // 眼睛
  px(x, 8, 11, 2, 2, '#4a3500');
  px(x, 12, 11, 2, 2, '#4a3500');
  // 高光
  px(x, 6, 9, 2, 4, '#fff3bf');
  return c;
}

function drawStackpile() {
  const { c, x } = make(24, 24);
  pxShadow(x, 3, 21, 18, 3);
  // 三层方块
  const blocks = [
    { x: 3, y: 14, w: 18, h: 6, top: '#6c757d', bot: '#3b4148' },
    { x: 5, y: 8, w: 14, h: 6, top: '#868e96', bot: '#4a5058' },
    { x: 7, y: 2, w: 10, h: 6, top: '#adb5bd', bot: '#6c757d' },
  ];
  blocks.forEach(b => {
    px(x, b.x, b.y, b.w, b.h, b.top);
    px(x, b.x, b.y + b.h - 2, b.w, 2, b.bot);
    px(x, b.x, b.y, b.w, 1, '#dee2e6');
    pxRect(x, b.x, b.y, b.w, b.h, C.outline);
  });
  // 眼睛
  px(x, 10, 10, 2, 2, '#1a1a1a');
  px(x, 14, 10, 2, 2, '#1a1a1a');
  return c;
}

function drawEcho() {
  const { c, x } = make(18, 22);
  pxShadow(x, 3, 19, 12, 3, 'rgba(0,0,0,0.2)');
  x.globalAlpha = 0.85;
  // 身体
  px(x, 6, 2, 6, 6, C.blue);
  px(x, 5, 8, 8, 8, C.blue);
  px(x, 6, 16, 2, 4, C.blue);
  px(x, 10, 16, 2, 4, C.blue);
  // 高光边
  px(x, 6, 2, 6, 1, '#d0ebff');
  px(x, 5, 8, 1, 8, '#d0ebff');
  // 描边
  pxRect(x, 6, 2, 6, 6, C.blueDark);
  pxRect(x, 5, 8, 8, 8, C.blueDark);
  // 眼睛
  px(x, 7, 5, 1, 2, '#ffffff');
  px(x, 10, 5, 1, 2, '#ffffff');
  x.globalAlpha = 1;
  return c;
}

function drawCorrector() {
  const { c, x } = make(22, 26);
  pxShadow(x, 3, 23, 16, 3);
  // 红笔（斜插）
  px(x, 15, 2, 3, 10, C.red);
  px(x, 15, 2, 3, 2, C.redHi);
  px(x, 15, 12, 3, 2, '#fff0f0');
  px(x, 16, 14, 1, 2, C.outline);
  // 身体
  px(x, 4, 10, 10, 11, C.redDark);
  px(x, 4, 10, 10, 2, C.red);
  pxRect(x, 4, 10, 10, 11, C.outline);
  // 头
  px(x, 6, 3, 6, 6, C.skin);
  px(x, 6, 3, 6, 2, C.hair);
  pxRect(x, 6, 3, 6, 6, C.outline);
  // 眼睛
  px(x, 7, 6, 1, 2, '#1a1a1a');
  px(x, 10, 6, 1, 2, '#1a1a1a');
  return c;
}

// ============ BOSS（像素风）============
function drawReader() {
  const { c, x } = make(36, 36);
  pxShadow(x, 3, 33, 30, 3);
  // 机身
  px(x, 4, 4, 28, 27, '#3b4252');
  px(x, 4, 4, 28, 2, '#4a5568');
  px(x, 4, 28, 28, 3, '#252b36');
  pxRect(x, 4, 4, 28, 27, C.outline);
  // 屏幕
  px(x, 8, 9, 20, 12, '#0b1d2a');
  pxRect(x, 8, 9, 20, 12, '#4dabf7');
  // 屏幕眼睛
  px(x, 12, 13, 4, 4, C.blue);
  px(x, 20, 13, 4, 4, C.blue);
  px(x, 13, 14, 2, 2, '#0b1d2a');
  px(x, 21, 14, 2, 2, '#0b1d2a');
  // 扫描线
  px(x, 9, 17, 18, 1, C.redHi);
  // 天线
  px(x, 17, 0, 2, 4, C.gray);
  px(x, 16, 0, 4, 2, C.red);
  // 按钮
  px(x, 10, 24, 3, 2, C.gold);
  px(x, 15, 24, 3, 2, C.green);
  px(x, 20, 24, 3, 2, C.red);
  // 底座
  px(x, 6, 31, 24, 3, '#2b2f38');
  pxRect(x, 6, 31, 24, 3, C.outline);
  return c;
}

function drawTimer() {
  const { c, x } = make(36, 36);
  pxShadow(x, 3, 33, 30, 3);
  // 齿轮
  px(x, 16, 2, 4, 3, '#4a5568');
  px(x, 16, 31, 4, 3, '#4a5568');
  px(x, 2, 16, 3, 4, '#4a5568');
  px(x, 31, 16, 3, 4, '#4a5568');
  // 钟体
  px(x, 6, 6, 24, 24, '#4a5568');
  px(x, 8, 4, 20, 28, '#4a5568');
  px(x, 4, 8, 28, 20, '#4a5568');
  pxRect(x, 6, 6, 24, 24, C.outline);
  // 表盘
  px(x, 9, 9, 18, 18, C.white);
  pxRect(x, 9, 9, 18, 18, C.outline);
  px(x, 10, 10, 16, 16, '#dee2e6');
  px(x, 11, 11, 14, 14, C.white);
  // 刻度
  px(x, 17, 10, 2, 2, C.grayDark);
  px(x, 17, 24, 2, 2, C.grayDark);
  px(x, 10, 17, 2, 2, C.grayDark);
  px(x, 24, 17, 2, 2, C.grayDark);
  // 指针
  px(x, 17, 13, 2, 5, C.red);
  px(x, 18, 17, 5, 2, C.red);
  px(x, 17, 17, 2, 2, C.grayDark);
  // 顶部按钮
  px(x, 15, 0, 6, 3, C.gold);
  return c;
}

function drawChalkboard() {
  const { c, x } = make(40, 32);
  pxShadow(x, 3, 29, 34, 3);
  // 木框
  px(x, 2, 2, 36, 26, '#6b4423');
  px(x, 2, 2, 36, 2, '#8a5a2b');
  pxRect(x, 2, 2, 36, 26, C.outline);
  // 黑板
  px(x, 5, 5, 30, 20, '#1f2a2a');
  // 粉笔轨迹
  px(x, 8, 9, 6, 1, C.white);
  px(x, 13, 10, 6, 1, C.white);
  px(x, 18, 11, 6, 1, C.white);
  px(x, 24, 12, 6, 1, C.paperDark);
  px(x, 9, 16, 8, 1, C.paperDark);
  px(x, 18, 18, 10, 1, C.white);
  // 眼睛
  px(x, 13, 13, 3, 3, C.gold);
  px(x, 23, 13, 3, 3, C.gold);
  // 粉笔
  px(x, 30, 24, 6, 2, C.white);
  return c;
}

function drawRanking() {
  const { c, x } = make(32, 40);
  pxShadow(x, 3, 37, 26, 3);
  // 板
  px(x, 4, 6, 24, 30, '#3d3522');
  px(x, 4, 6, 24, 2, '#5a4d33');
  pxRect(x, 4, 6, 24, 30, C.gold);
  // 皇冠
  px(x, 11, 0, 10, 4, C.gold);
  px(x, 11, 0, 2, 3, C.gold);
  px(x, 15, 0, 2, 4, C.gold);
  px(x, 19, 0, 2, 3, C.gold);
  // 数字行
  const rows = [C.gold, C.grayHi, C.grayHi, C.grayHi, C.grayHi];
  rows.forEach((col, i) => {
    const y = 12 + i * 5;
    px(x, 10, y, 4, 3, col);
    px(x, 16, y, 2, 3, col);
    px(x, 20, y, 4, 3, col);
  });
  // 眼睛
  px(x, 11, 8, 3, 2, C.gold);
  px(x, 18, 8, 3, 2, C.gold);
  return c;
}

function drawBulletin() {
  const { c, x } = make(40, 44);
  pxShadow(x, 3, 41, 34, 3);
  // 板
  px(x, 4, 6, 32, 34, '#4a3728');
  px(x, 4, 6, 32, 2, '#6b5240');
  pxRect(x, 4, 6, 32, 34, C.outline);
  // 顶部横条
  px(x, 4, 6, 32, 6, C.gold);
  px(x, 4, 11, 32, 1, C.goldDark);
  // 贴纸
  const papers = [
    { x: 7, y: 14, w: 9, h: 8, c: C.white },
    { x: 18, y: 13, w: 9, h: 9, c: '#fff3bf' },
    { x: 29, y: 15, w: 5, h: 7, c: '#ffc9c9' },
    { x: 8, y: 24, w: 8, h: 8, c: '#e7f5ff' },
    { x: 18, y: 24, w: 10, h: 8, c: C.white },
    { x: 30, y: 25, w: 4, h: 8, c: '#fff3bf' },
  ];
  papers.forEach(p => {
    px(x, p.x, p.y, p.w, p.h, p.c);
    pxRect(x, p.x, p.y, p.w, p.h, '#adb5bd');
    px(x, p.x + 2, p.y + 3, p.w - 4, 1, '#ced4da');
    px(x, p.x + 2, p.y + 5, p.w - 5, 1, '#ced4da');
  });
  // 眼睛
  px(x, 15, 19, 3, 3, C.red);
  px(x, 22, 19, 3, 3, C.red);
  // 底座
  px(x, 12, 40, 16, 3, '#3b2f21');
  pxRect(x, 12, 40, 16, 3, C.outline);
  return c;
}

function drawTribunal() {
  const { c, x } = make(40, 44);
  pxShadow(x, 3, 41, 34, 3);
  // 台座
  px(x, 8, 22, 24, 16, '#4c3a5e');
  px(x, 8, 22, 24, 2, '#6b5488');
  pxRect(x, 8, 22, 24, 16, C.outline);
  px(x, 4, 38, 32, 3, '#3b2d4a');
  pxRect(x, 4, 38, 32, 3, C.outline);
  // 台阶
  px(x, 6, 35, 28, 3, '#2f2338');
  // 天平
  px(x, 10, 8, 20, 1, C.gold);
  px(x, 19, 4, 2, 6, C.gold);
  px(x, 10, 9, 1, 4, C.gold);
  px(x, 29, 9, 1, 4, C.gold);
  px(x, 8, 13, 5, 2, C.gold);
  px(x, 27, 13, 5, 2, C.gold);
  // 法槌
  px(x, 28, 20, 3, 8, C.redDark);
  px(x, 25, 18, 9, 3, C.red);
  pxRect(x, 25, 18, 9, 3, C.outline);
  // 核心符号
  px(x, 16, 26, 8, 8, C.purple);
  px(x, 18, 28, 4, 4, '#ffffff');
  px(x, 19, 29, 2, 2, C.purpleDark);
  return c;
}

function drawZJW(phase) {
  const { c, x } = make(48, 56);
  pxShadow(x, 4, 52, 40, 4);
  // 披风
  px(x, 8, 18, 32, 32, '#3a0b18');
  px(x, 6, 22, 36, 26, '#2a0810');
  px(x, 6, 22, 36, 2, '#4a0d1f');
  // 身体
  px(x, 14, 18, 20, 28, '#3a2233');
  px(x, 14, 18, 20, 2, '#52314a');
  pxRect(x, 14, 18, 20, 28, C.outline);
  // 巨大的肘（右侧）
  px(x, 32, 24, 12, 12, '#6b3a4a');
  px(x, 34, 26, 8, 8, '#8a4a5e');
  px(x, 36, 28, 4, 4, '#ff006e');
  pxRect(x, 32, 24, 12, 12, C.outline);
  // 头
  px(x, 16, 6, 16, 14, C.skin);
  px(x, 16, 14, 16, 6, C.skinDark);
  pxRect(x, 16, 6, 16, 14, C.outline);
  // 王冠
  px(x, 16, 0, 16, 5, C.gold);
  px(x, 16, 0, 3, 4, C.gold);
  px(x, 22, 0, 4, 5, C.gold);
  px(x, 29, 0, 3, 4, C.gold);
  pxRect(x, 16, 0, 16, 5, C.goldDark);
  if (phase === 1) {
    // 面具
    px(x, 17, 9, 14, 8, C.paper);
    px(x, 17, 9, 14, 1, '#ffffff');
    pxRect(x, 17, 9, 14, 8, C.grayDark);
    px(x, 20, 11, 3, 3, '#1a1a1a');
    px(x, 25, 11, 3, 3, '#1a1a1a');
    px(x, 21, 12, 1, 1, C.red);
    px(x, 26, 12, 1, 1, C.red);
  } else {
    // 真面目
    px(x, 20, 10, 3, 3, '#1a1a1a');
    px(x, 25, 10, 3, 3, '#1a1a1a');
    px(x, 21, 11, 1, 1, '#ff006e');
    px(x, 26, 11, 1, 1, '#ff006e');
    px(x, 19, 8, 5, 1, C.hair);
    px(x, 24, 8, 5, 1, C.hair);
    px(x, 21, 15, 6, 2, '#7a1a1a');
    px(x, 20, 14, 2, 1, '#7a1a1a');
    px(x, 26, 14, 2, 1, '#7a1a1a');
  }
  // 手臂
  px(x, 8, 26, 6, 14, '#2a0810');
  px(x, 38, 34, 6, 10, '#2a0810');
  return c;
}

// ============ 子弹 / 粒子（像素风）============
function drawPixelOrb(c1, c2, c3, size = 10) {
  const { c, x } = make(size, size);
  const r = size / 2;
  // 十字光晕
  px(x, r - 1, 0, 2, size, c3);
  px(x, 0, r - 1, size, 2, c3);
  // 外圈
  px(x, r - 3, r - 3, 6, 6, c2);
  px(x, r - 4, r - 2, 8, 4, c2);
  px(x, r - 2, r - 4, 4, 8, c2);
  // 内核
  px(x, r - 2, r - 2, 4, 4, c1);
  px(x, r - 1, r - 1, 2, 2, '#ffffff');
  return c;
}

function drawPaperBullet() {
  const { c, x } = make(14, 12);
  px(x, 2, 2, 10, 8, C.white);
  px(x, 2, 2, 10, 1, '#ffffff');
  pxRect(x, 2, 2, 10, 8, C.gray);
  px(x, 4, 5, 6, 1, C.paperDark);
  px(x, 4, 7, 4, 1, C.paperDark);
  return c;
}

function drawStaple() {
  const { c, x } = make(14, 8);
  px(x, 2, 4, 10, 2, C.grayHi);
  px(x, 2, 2, 2, 2, C.grayHi);
  px(x, 10, 2, 2, 2, C.grayHi);
  px(x, 2, 1, 10, 1, C.gray);
  return c;
}

function drawCross() {
  const { c, x } = make(12, 12);
  px(x, 2, 2, 2, 2, C.redHi);
  px(x, 4, 4, 2, 2, C.redHi);
  px(x, 6, 6, 2, 2, C.redHi);
  px(x, 8, 8, 2, 2, C.redHi);
  px(x, 8, 2, 2, 2, C.redHi);
  px(x, 2, 8, 2, 2, C.redHi);
  px(x, 4, 4, 2, 2, C.redHi);
  px(x, 5, 5, 2, 2, C.red);
  return c;
}

function drawSpark() {
  const { c, x } = make(8, 8);
  px(x, 3, 0, 2, 8, '#fff3bf');
  px(x, 0, 3, 8, 2, '#fff3bf');
  px(x, 2, 2, 4, 4, '#ffffff');
  px(x, 3, 3, 2, 2, '#ffd43b');
  return c;
}

function drawSoft(size = 16) {
  const { c, x } = make(size, size);
  const r = size / 2;
  const rings = [
    [0.15, 0.95], [0.35, 0.7], [0.55, 0.45], [0.75, 0.22], [0.9, 0.08],
  ];
  rings.forEach(([k, a]) => {
    x.fillStyle = `rgba(255,255,255,${a})`;
    const w = Math.max(2, Math.round(size * k));
    x.fillRect(Math.round(r - w / 2), Math.round(r - w / 2), w, w);
  });
  return c;
}

// ============ 道具图标（16x16 像素，3x 显示 48x48）============
function drawItem(kind) {
  const { c, x } = make(16, 16);
  pxShadow(x, 2, 14, 12, 2);
  switch (kind) {
    case 'ink_bottle':
      px(x, 4, 6, 8, 8, '#2b3440');
      px(x, 4, 6, 8, 2, '#4a5568');
      px(x, 6, 3, 4, 3, '#1b1f24');
      px(x, 6, 2, 4, 1, '#343a40');
      px(x, 6, 9, 2, 4, '#5c6773');
      pxRect(x, 4, 6, 8, 8, C.outline);
      break;
    case 'red_pen':
      px(x, 8, 2, 3, 10, C.red);
      px(x, 8, 2, 3, 2, C.redHi);
      px(x, 8, 12, 3, 2, '#fff0f0');
      px(x, 9, 14, 1, 1, C.outline);
      px(x, 8, 1, 3, 1, C.outline);
      break;
    case 'draft_paper':
      px(x, 3, 2, 10, 12, C.white);
      px(x, 3, 2, 10, 1, '#ffffff');
      pxRect(x, 3, 2, 10, 12, C.gray);
      px(x, 5, 5, 6, 1, C.paperDark);
      px(x, 5, 8, 6, 1, C.paperDark);
      px(x, 5, 11, 4, 1, C.paperDark);
      break;
    case 'eraser':
      px(x, 3, 6, 10, 6, C.gold);
      px(x, 3, 6, 10, 2, C.blue);
      px(x, 3, 10, 10, 2, C.goldDark);
      pxRect(x, 3, 6, 10, 6, C.outline);
      break;
    case 'stamp':
      px(x, 5, 9, 6, 3, '#5c2a4a');
      px(x, 6, 4, 4, 5, C.purple);
      px(x, 4, 2, 8, 2, C.purpleDark);
      pxRect(x, 4, 2, 8, 2, C.outline);
      px(x, 6, 6, 1, 2, '#e599f7');
      break;
    case 'shredded_paper':
      px(x, 3, 3, 2, 10, C.paper);
      px(x, 6, 2, 2, 11, C.white);
      px(x, 9, 4, 2, 9, C.paperDark);
      px(x, 12, 3, 2, 8, C.paper);
      break;
    case 'paperclip':
      px(x, 4, 3, 2, 9, C.grayHi);
      px(x, 10, 3, 2, 9, C.grayHi);
      px(x, 4, 3, 8, 2, C.grayHi);
      px(x, 6, 7, 4, 2, C.grayHi);
      px(x, 6, 12, 4, 2, C.grayHi);
      break;
    case 'paperweight':
      px(x, 4, 6, 8, 6, '#4a5568');
      px(x, 6, 4, 4, 2, '#6c757d');
      px(x, 4, 6, 8, 1, '#6c757d');
      pxRect(x, 4, 6, 8, 6, C.outline);
      break;
    case 'faith':
      px(x, 7, 2, 2, 12, C.gold);
      px(x, 2, 7, 12, 2, C.gold);
      px(x, 6, 6, 4, 4, '#fffbe6');
      px(x, 7, 7, 2, 2, '#ffffff');
      break;
    default:
      px(x, 4, 4, 8, 8, C.gray);
      pxRect(x, 4, 4, 8, 8, C.outline);
  }
  return c;
}

// ============ UI（保持清晰渐变，非像素）============
function drawPanel(w, h, border, top = 'rgba(22,24,40,0.92)', bottom = 'rgba(10,11,20,0.94)') {
  const { c, x } = make(w, h);
  x.save();
  shadow(x, 'rgba(0,0,0,0.5)', 8, 0, 2);
  x.fillStyle = lin(x, 0, 0, 0, h, [[0, top], [1, bottom]]);
  rr(x, 2, 2, w - 4, h - 4, 12); x.fill();
  x.restore();
  x.fillStyle = lin(x, 0, 3, 0, h * 0.4, [[0, 'rgba(255,255,255,0.10)'], [1, 'rgba(255,255,255,0)']]);
  rr(x, 4, 4, w - 8, h * 0.36, 10); x.fill();
  x.strokeStyle = border; x.lineWidth = 2;
  rr(x, 2, 2, w - 4, h - 4, 12); x.stroke();
  return c;
}

function drawJoystick(size, inner) {
  const { c, x } = make(size, size);
  const r = size / 2;
  if (!inner) {
    x.fillStyle = 'rgba(255,255,255,0.07)';
    x.beginPath(); x.arc(r, r, r - 4, 0, Math.PI * 2); x.fill();
    x.strokeStyle = 'rgba(255,255,255,0.22)'; x.lineWidth = 3;
    x.beginPath(); x.arc(r, r, r - 4, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.10)'; x.lineWidth = 2;
    x.beginPath(); x.arc(r, r, r * 0.55, 0, Math.PI * 2); x.stroke();
  } else {
    x.fillStyle = rad(x, r * 0.8, r * 0.7, 2, r, [[0, 'rgba(255,255,255,0.85)'], [1, 'rgba(160,180,255,0.55)']]);
    x.beginPath(); x.arc(r, r, r - 4, 0, Math.PI * 2); x.fill();
    x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 3;
    x.beginPath(); x.arc(r, r, r - 4, 0, Math.PI * 2); x.stroke();
  }
  return c;
}

function drawHeart() {
  const { c, x } = make(14, 14);
  // 像素爱心
  px(x, 2, 2, 4, 2, '#ff6b6b');
  px(x, 8, 2, 4, 2, '#ff6b6b');
  px(x, 1, 4, 12, 3, '#ff6b6b');
  px(x, 2, 7, 10, 2, '#e03131');
  px(x, 3, 9, 8, 2, '#e03131');
  px(x, 5, 11, 4, 2, '#c92a2a');
  px(x, 2, 3, 2, 1, '#ffd0d0');
  px(x, 4, 2, 2, 1, '#ffd0d0');
  return c;
}

function drawCoin() {
  const { c, x } = make(14, 14);
  px(x, 4, 1, 6, 12, C.gold);
  px(x, 2, 3, 10, 8, C.gold);
  px(x, 3, 2, 8, 10, C.gold);
  px(x, 4, 2, 2, 2, '#fff3bf');
  px(x, 4, 11, 6, 1, C.goldDark);
  px(x, 2, 4, 1, 6, C.goldDark);
  px(x, 11, 4, 1, 6, C.goldDark);
  px(x, 6, 4, 2, 6, C.goldDark);
  px(x, 5, 6, 4, 2, C.goldDark);
  return c;
}

function drawDoor(open) {
  const { c, x } = make(24, 64);
  if (open) {
    // 打开：绿色光门
    px(x, 2, 4, 20, 56, '#123a22');
    px(x, 4, 8, 16, 48, '#1f7a3f');
    px(x, 6, 12, 12, 40, '#51cf66');
    px(x, 8, 16, 8, 32, '#b2f2bb');
    px(x, 10, 28, 4, 8, '#ffffff');
    pxRect(x, 2, 4, 20, 56, '#0a1f12');
  } else {
    px(x, 3, 4, 18, 56, '#3a1216');
    px(x, 5, 6, 14, 52, '#24090d');
    pxRect(x, 3, 4, 18, 56, '#120406');
    // 锁
    px(x, 8, 28, 8, 8, C.gold);
    px(x, 9, 25, 6, 3, C.gold);
    px(x, 11, 30, 2, 3, C.goldDark);
    pxRect(x, 8, 28, 8, 8, C.goldDark);
  }
  return c;
}

// ============ 房间背景（保留像素地砖质感）============
function drawRoomBackground(theme) {
  const { c, x } = make(1280, 720);
  x.imageSmoothingEnabled = false;
  x.fillStyle = lin(x, 0, 0, 0, 720, [[0, theme.floorTop], [1, theme.floorBot]]);
  x.fillRect(0, 0, 1280, 720);

  const tile = 64;
  for (let ty = 0; ty < 720; ty += tile) {
    for (let tx = 0; tx < 1280; tx += tile) {
      const even = ((tx / tile) + (ty / tile)) % 2 === 0;
      x.fillStyle = even ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.12)';
      x.fillRect(tx, ty, tile, tile);
    }
  }
  x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 1;
  for (let tx = 0; tx <= 1280; tx += tile) { x.beginPath(); x.moveTo(tx, 0); x.lineTo(tx, 720); x.stroke(); }
  for (let ty = 0; ty <= 720; ty += tile) { x.beginPath(); x.moveTo(0, ty); x.lineTo(1280, ty); x.stroke(); }

  // 像素装饰（墙面符号 / 裂纹）
  x.fillStyle = theme.deco || 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 14; i++) {
    const px0 = 120 + (i * 173) % 1040;
    const py0 = 140 + (i * 97) % 460;
    x.fillRect(px0, py0, 4, 4);
    x.fillRect(px0 + 8, py0 - 4, 4, 4);
    x.fillRect(px0 + 16, py0 + 4, 4, 4);
  }

  // 地面散落纸片
  for (let i = 0; i < 12; i++) {
    const dx = 80 + ((i * 211) % 1100);
    const dy = 90 + ((i * 149) % 540);
    x.fillStyle = 'rgba(255,255,255,0.07)';
    x.fillRect(dx, dy, 8, 10);
    x.fillStyle = 'rgba(0,0,0,0.2)';
    x.fillRect(dx, dy + 10, 8, 2);
    x.fillStyle = 'rgba(0,0,0,0.15)';
    x.fillRect(dx + 2, dy + 3, 4, 1);
  }

  // 地砖裂纹
  x.strokeStyle = 'rgba(0,0,0,0.28)';
  x.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const cx = 140 + ((i * 271) % 980);
    const cy = 120 + ((i * 193) % 460);
    x.beginPath();
    x.moveTo(cx, cy);
    x.lineTo(cx + 26, cy + 12);
    x.lineTo(cx + 18, cy + 30);
    x.stroke();
  }

  x.fillStyle = rad(x, 640, 360, 60, 520, [[0, 'rgba(255,255,255,0.07)'], [1, 'rgba(0,0,0,0)']]);
  x.fillRect(0, 0, 1280, 720);

  // 四边墙
  x.fillStyle = lin(x, 0, 0, 0, 30, [[0, theme.wallTop], [1, theme.wallBot]]);
  x.fillRect(0, 0, 1280, 30);
  x.fillRect(0, 690, 1280, 30);
  x.fillStyle = lin(x, 0, 0, 30, 0, [[0, theme.wallTop], [1, theme.wallBot]]);
  x.fillRect(0, 0, 30, 720);
  x.fillRect(1250, 0, 30, 720);
  x.strokeStyle = 'rgba(255,255,255,0.08)'; x.lineWidth = 2;
  x.strokeRect(30, 30, 1220, 660);
  x.strokeStyle = 'rgba(0,0,0,0.5)'; x.lineWidth = 6;
  x.strokeRect(33, 33, 1214, 654);
  x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = 1;
  for (let i = 0; i < 1280; i += 64) {
    x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 30); x.stroke();
    x.beginPath(); x.moveTo(i, 690); x.lineTo(i, 720); x.stroke();
  }
  for (let i = 0; i < 720; i += 64) {
    x.beginPath(); x.moveTo(0, i); x.lineTo(30, i); x.stroke();
    x.beginPath(); x.moveTo(1250, i); x.lineTo(1280, i); x.stroke();
  }

  // 右侧门洞
  x.fillStyle = '#05060a';
  rr(x, 1250 - 6, 360 - 58, 36, 116, 4); x.fill();
  x.strokeStyle = 'rgba(255,255,255,0.15)'; x.lineWidth = 2;
  rr(x, 1250 - 6, 360 - 58, 36, 116, 4); x.stroke();

  // 暗角
  const vg = x.createRadialGradient(640, 360, 300, 640, 360, 760);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.55)');
  x.fillStyle = vg;
  x.fillRect(0, 0, 1280, 720);

  return c;
}

const ROOM_THEMES = {
  C1A: { floorTop: '#343a46', floorBot: '#23272f', wallTop: '#1b1e25', wallBot: '#0e1014', deco: 'rgba(200,210,225,0.06)' },
  C1B: { floorTop: '#4a3a22', floorBot: '#2b2113', wallTop: '#231a0e', wallBot: '#120d07', deco: 'rgba(255,215,140,0.08)' },
  C2A: { floorTop: '#4a1e24', floorBot: '#2a0f13', wallTop: '#220b0e', wallBot: '#100506', deco: 'rgba(255,120,120,0.08)' },
  C2B: { floorTop: '#1b2748', floorBot: '#0f1730', wallTop: '#0c1226', wallBot: '#060a15', deco: 'rgba(140,170,255,0.10)' },
  C3: { floorTop: '#2e2818', floorBot: '#14110a', wallTop: '#1c180e', wallBot: '#0a0805', deco: 'rgba(255,212,59,0.10)' },
};

// NPC 像素立绘（20x26）
function drawNpc(color) {
  const { c, x } = make(20, 26);
  pxShadow(x, 4, 23, 12, 3);
  // 身体（长袍，NPC 配色）
  px(x, 4, 10, 12, 13, color);
  px(x, 4, 10, 12, 2, '#ffffff22');
  pxRect(x, 4, 10, 12, 13, C.outline);
  // 头
  px(x, 6, 2, 8, 8, C.skin);
  px(x, 6, 2, 8, 3, C.hair);
  pxRect(x, 6, 2, 8, 8, C.outline);
  // 眼睛
  px(x, 8, 6, 1, 2, '#1a1a1a');
  px(x, 12, 6, 1, 2, '#1a1a1a');
  // 高光
  px(x, 5, 12, 1, 8, '#ffffff33');
  return c;
}

// ============ 导出 ============
export function generateAllTextures(scene) {
  // 玩家两帧行走
  add(scene, 'player_0', drawPlayer(0));
  add(scene, 'player_1', drawPlayer(1));
  add(scene, 'player', drawPlayer(0));

  add(scene, 'enemy_paperling', drawPaperling());
  add(scene, 'enemy_redmarker', drawRedmarker());
  add(scene, 'enemy_inkdrop', drawInkdrop());
  add(scene, 'enemy_paperplane', drawPaperplane());
  add(scene, 'enemy_bellringer', drawBellringer());
  add(scene, 'enemy_stackpile', drawStackpile());
  add(scene, 'enemy_echo', drawEcho());
  add(scene, 'enemy_corrector', drawCorrector());

  add(scene, 'boss_reader', drawReader());
  add(scene, 'boss_timer', drawTimer());
  add(scene, 'boss_chalkboard', drawChalkboard());
  add(scene, 'boss_ranking', drawRanking());
  add(scene, 'boss_bulletin', drawBulletin());
  add(scene, 'boss_tribunal', drawTribunal());
  add(scene, 'boss_zjw1', drawZJW(1));
  add(scene, 'boss_zjw2', drawZJW(2));

  add(scene, 'bullet_player', drawPixelOrb('#fff9db', '#ffd43b', '#ffd43b66', 10));
  add(scene, 'bullet_enemy', drawPixelOrb('#ffc9c9', '#e03131', '#e0313166', 8));
  add(scene, 'bullet_ink', drawPixelOrb('#d0bfff', '#6f2dbd', '#6f2dbd66', 8));
  add(scene, 'bullet_boss', drawPixelOrb('#ffdeeb', '#f06595', '#f0659566', 9));
  add(scene, 'bullet_paper', drawPaperBullet());
  add(scene, 'bullet_staple', drawStaple());
  add(scene, 'bullet_cross', drawCross());
  add(scene, 'p_soft', drawSoft(16));
  add(scene, 'p_spark', drawSpark());
  add(scene, 'p_scrap', drawPaperBullet());

  ['ink_bottle', 'red_pen', 'draft_paper', 'eraser', 'stamp', 'shredded_paper', 'paperclip', 'paperweight', 'faith'].forEach(k => {
    add(scene, 'item_' + k, drawItem(k));
  });

  add(scene, 'hud_panel', drawPanel(320, 118, 'rgba(255,212,59,0.55)'));
  add(scene, 'hud_panel_r', drawPanel(240, 86, 'rgba(170,176,255,0.5)'));
  add(scene, 'slot', drawSlot(false));
  add(scene, 'slot_filled', drawSlot(true));
  add(scene, 'ui_panel', drawPanel(560, 380, 'rgba(255,212,59,0.4)'));
  add(scene, 'ui_btn', drawPanel(260, 56, 'rgba(120,140,255,0.6)'));
  add(scene, 'ui_btn_primary', drawPanel(260, 56, 'rgba(255,212,59,0.8)'));
  add(scene, 'ui_btn_small', drawPanel(140, 44, 'rgba(120,140,255,0.6)'));
  add(scene, 'joy_base', drawJoystick(140, false));
  add(scene, 'joy_knob', drawJoystick(60, true));
  add(scene, 'heart', drawHeart());
  add(scene, 'coin', drawCoin());
  add(scene, 'door_open', drawDoor(true));
  add(scene, 'door_closed', drawDoor(false));
  add(scene, 'chest', drawChest());
  add(scene, 'white', drawWhite());

  // NPC 立绘
  const npcColors = {
    silent: '#adb5bd', trader: '#ffd43b', top_student: '#74c0fc',
    bystander: '#ced4da', watchman: '#8ce99a',
  };
  Object.entries(npcColors).forEach(([id, color]) => {
    add(scene, 'npc_' + id, drawNpc(color));
  });

  Object.entries(ROOM_THEMES).forEach(([k, theme]) => {
    add(scene, 'bg_' + k, drawRoomBackground(theme));
  });
}

function drawSlot(filled) {
  const { c, x } = make(64, 64);
  x.fillStyle = filled ? 'rgba(40,34,16,0.92)' : 'rgba(18,20,32,0.88)';
  rr(x, 2, 2, 60, 60, 10); x.fill();
  x.strokeStyle = filled ? 'rgba(255,212,59,0.8)' : 'rgba(110,120,140,0.7)';
  x.lineWidth = 2;
  rr(x, 2, 2, 60, 60, 10); x.stroke();
  x.fillStyle = 'rgba(255,255,255,0.06)';
  rr(x, 5, 5, 54, 22, 8); x.fill();
  return c;
}

// 像素宝箱
function drawChest() {
  const { c, x } = make(18, 16);
  pxShadow(x, 2, 14, 14, 2);
  px(x, 2, 6, 14, 8, '#6b4423');
  px(x, 2, 6, 14, 2, '#8a5a2b');
  px(x, 2, 10, 14, 4, '#4a2f15');
  px(x, 2, 5, 14, 2, '#a06a34');
  pxRect(x, 2, 5, 14, 9, C.outline);
  // 金色包边与锁
  px(x, 7, 5, 4, 9, C.gold);
  px(x, 7, 5, 4, 2, '#ffe066');
  px(x, 8, 9, 2, 2, C.goldDark);
  pxRect(x, 7, 5, 4, 9, C.goldDark);
  return c;
}

function drawWhite() {
  const { c, x } = make(4, 4);
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 4, 4);
  return c;
}
