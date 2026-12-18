// 程序化纹理生成：全部用 Canvas 2D 绘制，无外部素材依赖
// 统一风格：深色底 + 描边 + 渐变高光 + 阴影

function make(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, x: c.getContext('2d') };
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

function noShadow(ctx) {
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

function add(scene, key, canvas) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  scene.textures.addCanvas(key, canvas);
}

// ============ 玩家（起义军）：3/4 俯视，面朝右 ============
function drawPlayer() {
  const { c, x } = make(96, 128);
  // 脚底阴影
  x.fillStyle = 'rgba(0,0,0,0.35)';
  x.beginPath();
  x.ellipse(48, 118, 26, 9, 0, 0, Math.PI * 2);
  x.fill();

  // 腿
  x.fillStyle = lin(x, 0, 92, 0, 122, [[0, '#2b2f3a'], [1, '#14161d']]);
  rr(x, 32, 92, 14, 28, 5); x.fill();
  rr(x, 50, 92, 14, 28, 5); x.fill();
  // 鞋
  x.fillStyle = '#0d0f14';
  rr(x, 30, 114, 18, 9, 4); x.fill();
  rr(x, 48, 114, 18, 9, 4); x.fill();

  // 身体：深色外套 + 红色围巾
  x.fillStyle = lin(x, 24, 46, 72, 96, [[0, '#39414f'], [1, '#1c2029']]);
  rr(x, 26, 46, 44, 50, 12); x.fill();
  x.strokeStyle = '#0d0f14'; x.lineWidth = 2;
  rr(x, 26, 46, 44, 50, 12); x.stroke();

  // 红色围巾（起义军的标志）
  x.fillStyle = lin(x, 24, 42, 72, 60, [[0, '#ff6b6b'], [1, '#c92a2a']]);
  rr(x, 28, 44, 40, 14, 7); x.fill();
  // 围巾飘带
  x.fillStyle = '#e03131';
  rr(x, 62, 50, 16, 8, 4); x.fill();

  // 头
  x.fillStyle = rad(x, 46, 26, 4, 26, [[0, '#ffe0bd'], [1, '#d9a066']]);
  x.beginPath();
  x.arc(48, 28, 17, 0, Math.PI * 2);
  x.fill();
  x.strokeStyle = '#2b1a0e'; x.lineWidth = 2;
  x.stroke();
  // 头发
  x.fillStyle = '#17191f';
  x.beginPath();
  x.arc(48, 26, 17, Math.PI * 1.05, Math.PI * 1.95);
  x.lineTo(64, 20);
  x.lineTo(32, 20);
  x.closePath();
  x.fill();
  // 眼睛（朝右）
  x.fillStyle = '#17191f';
  x.beginPath(); x.ellipse(54, 29, 2.2, 3, 0, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.ellipse(43, 29, 2.2, 3, 0, 0, Math.PI * 2); x.fill();

  // 手臂 + 枪
  x.fillStyle = '#2f3644';
  rr(x, 58, 62, 20, 12, 6); x.fill();
  x.fillStyle = '#12141a';
  rr(x, 72, 58, 22, 10, 4); x.fill();
  x.fillStyle = '#495057';
  rr(x, 88, 60, 6, 6, 2); x.fill();
  // 枪口高光
  x.fillStyle = '#ffd43b';
  x.beginPath(); x.arc(92, 63, 2, 0, Math.PI * 2); x.fill();

  return c;
}

// ============ 杂兵 ============
function drawPaperling() {
  const { c, x } = make(72, 72);
  x.fillStyle = 'rgba(0,0,0,0.28)';
  x.beginPath(); x.ellipse(36, 64, 20, 6, 0, 0, Math.PI * 2); x.fill();
  x.save();
  x.translate(36, 34);
  x.rotate(-0.12);
  x.fillStyle = lin(x, -20, -24, 20, 24, [[0, '#ffffff'], [1, '#cfd4da']]);
  rr(x, -20, -24, 40, 48, 3); x.fill();
  x.strokeStyle = '#8d949e'; x.lineWidth = 2;
  rr(x, -20, -24, 40, 48, 3); x.stroke();
  // 墨迹
  x.fillStyle = 'rgba(30,30,40,0.65)';
  x.beginPath(); x.arc(10, 14, 8, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(-12, -16, 5, 0, Math.PI * 2); x.fill();
  // 横线纹理
  x.strokeStyle = 'rgba(80,90,100,0.35)'; x.lineWidth = 1.5;
  for (let i = -14; i <= 6; i += 7) {
    x.beginPath(); x.moveTo(-14, i); x.lineTo(12, i); x.stroke();
  }
  // 眼睛
  x.fillStyle = '#212529';
  x.beginPath(); x.arc(-7, -6, 3, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(7, -6, 3, 0, Math.PI * 2); x.fill();
  x.restore();
  return c;
}

function drawRedmarker() {
  const { c, x } = make(72, 72);
  x.fillStyle = 'rgba(0,0,0,0.3)';
  x.beginPath(); x.ellipse(36, 64, 22, 7, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = lin(x, 14, 12, 58, 60, [[0, '#ff6b6b'], [1, '#a61e1e']]);
  rr(x, 14, 14, 44, 44, 8); x.fill();
  x.strokeStyle = '#5c1010'; x.lineWidth = 3;
  rr(x, 14, 14, 44, 44, 8); x.stroke();
  // 红叉
  x.strokeStyle = '#fff0f0'; x.lineWidth = 5; x.lineCap = 'round';
  x.beginPath(); x.moveTo(22, 22); x.lineTo(50, 50); x.stroke();
  x.beginPath(); x.moveTo(50, 22); x.lineTo(22, 50); x.stroke();
  // 眼睛
  x.fillStyle = '#ffffff';
  x.beginPath(); x.arc(28, 30, 4, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(44, 30, 4, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#1a1a1a';
  x.beginPath(); x.arc(29, 31, 2, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(45, 31, 2, 0, Math.PI * 2); x.fill();
  return c;
}

function drawInkdrop() {
  const { c, x } = make(56, 56);
  x.fillStyle = 'rgba(0,0,0,0.3)';
  x.beginPath(); x.ellipse(28, 50, 16, 5, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = rad(x, 22, 20, 4, 30, [[0, '#4a4a5a'], [0.5, '#1e1e28'], [1, '#07070c']]);
  x.beginPath();
  x.arc(28, 30, 18, 0, Math.PI * 2);
  x.fill();
  x.beginPath(); x.moveTo(28, 6); x.quadraticCurveTo(36, 18, 28, 18); x.quadraticCurveTo(20, 18, 28, 6); x.fill();
  // 高光
  x.fillStyle = 'rgba(255,255,255,0.5)';
  x.beginPath(); x.ellipse(21, 23, 4, 6, -0.5, 0, Math.PI * 2); x.fill();
  // 眼睛
  x.fillStyle = '#ff5c5c';
  x.beginPath(); x.arc(22, 32, 2.5, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(34, 32, 2.5, 0, Math.PI * 2); x.fill();
  return c;
}

function drawPaperplane() {
  const { c, x } = make(72, 56);
  x.fillStyle = 'rgba(0,0,0,0.22)';
  x.beginPath(); x.ellipse(36, 48, 20, 5, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = lin(x, 6, 8, 62, 44, [[0, '#ffffff'], [1, '#b9c0c9']]);
  x.beginPath();
  x.moveTo(66, 28); x.lineTo(8, 8); x.lineTo(26, 28); x.lineTo(8, 48);
  x.closePath(); x.fill();
  x.strokeStyle = '#7b838d'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(66, 28); x.lineTo(8, 8); x.lineTo(26, 28); x.lineTo(8, 48); x.closePath(); x.stroke();
  x.strokeStyle = 'rgba(90,100,110,0.5)'; x.lineWidth = 1.5;
  x.beginPath(); x.moveTo(26, 28); x.lineTo(56, 28); x.stroke();
  // 眼睛
  x.fillStyle = '#212529';
  x.beginPath(); x.arc(40, 25, 2.2, 0, Math.PI * 2); x.fill();
  return c;
}

function drawBellringer() {
  const { c, x } = make(80, 80);
  x.fillStyle = 'rgba(0,0,0,0.28)';
  x.beginPath(); x.ellipse(40, 72, 22, 6, 0, 0, Math.PI * 2); x.fill();
  // 光晕
  x.fillStyle = rad(x, 40, 40, 8, 38, [[0, 'rgba(255,212,59,0.35)'], [1, 'rgba(255,212,59,0)']]);
  x.beginPath(); x.arc(40, 40, 38, 0, Math.PI * 2); x.fill();
  // 铃体
  x.fillStyle = lin(x, 14, 14, 66, 64, [[0, '#ffe066'], [1, '#b8860b']]);
  x.beginPath();
  x.moveTo(40, 10);
  x.bezierCurveTo(56, 10, 60, 30, 62, 52);
  x.lineTo(64, 58); x.lineTo(16, 58); x.lineTo(18, 52);
  x.bezierCurveTo(20, 30, 24, 10, 40, 10);
  x.closePath(); x.fill();
  x.strokeStyle = '#6b4e00'; x.lineWidth = 2.5; x.stroke();
  // 顶部提环
  x.strokeStyle = '#b8860b'; x.lineWidth = 4;
  x.beginPath(); x.arc(40, 10, 6, Math.PI, 0); x.stroke();
  // 铃舌
  x.fillStyle = '#6b4e00';
  x.beginPath(); x.arc(40, 62, 6, 0, Math.PI * 2); x.fill();
  // 眼睛
  x.fillStyle = '#4a3500';
  x.beginPath(); x.arc(32, 36, 3, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(48, 36, 3, 0, Math.PI * 2); x.fill();
  return c;
}

function drawStackpile() {
  const { c, x } = make(88, 88);
  x.fillStyle = 'rgba(0,0,0,0.3)';
  x.beginPath(); x.ellipse(44, 80, 28, 7, 0, 0, Math.PI * 2); x.fill();
  const blocks = [
    { x: 16, y: 52, w: 56, h: 22, c1: '#6c757d', c2: '#3b4148' },
    { x: 22, y: 30, w: 46, h: 22, c1: '#868e96', c2: '#4a5058' },
    { x: 28, y: 10, w: 34, h: 20, c1: '#adb5bd', c2: '#6c757d' },
  ];
  blocks.forEach(b => {
    x.fillStyle = lin(x, b.x, b.y, b.x, b.y + b.h, [[0, b.c1], [1, b.c2]]);
    rr(x, b.x, b.y, b.w, b.h, 4); x.fill();
    x.strokeStyle = '#22262b'; x.lineWidth = 2;
    rr(x, b.x, b.y, b.w, b.h, 4); x.stroke();
    // 纸纹
    x.strokeStyle = 'rgba(255,255,255,0.25)'; x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(b.x + 8, b.y + 8); x.lineTo(b.x + b.w - 8, b.y + 8); x.stroke();
  });
  // 眼睛
  x.fillStyle = '#1a1a1a';
  x.beginPath(); x.arc(38, 20, 2.5, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(52, 20, 2.5, 0, Math.PI * 2); x.fill();
  return c;
}

function drawEcho() {
  const { c, x } = make(72, 84);
  x.fillStyle = 'rgba(0,0,0,0.2)';
  x.beginPath(); x.ellipse(36, 76, 20, 6, 0, 0, Math.PI * 2); x.fill();
  x.globalAlpha = 0.85;
  // 身体轮廓
  x.fillStyle = lin(x, 16, 10, 56, 76, [[0, 'rgba(170,176,255,0.9)'], [1, 'rgba(90,100,200,0.55)']]);
  x.beginPath();
  x.arc(36, 22, 14, 0, Math.PI * 2);
  x.fill();
  rr(x, 22, 34, 28, 34, 10); x.fill();
  rr(x, 24, 64, 9, 16, 4); x.fill();
  rr(x, 39, 64, 9, 16, 4); x.fill();
  x.strokeStyle = 'rgba(220,225,255,0.9)'; x.lineWidth = 2;
  x.beginPath(); x.arc(36, 22, 14, 0, Math.PI * 2); x.stroke();
  rr(x, 22, 34, 28, 34, 10); x.stroke();
  // 眼睛
  x.fillStyle = '#fff';
  x.beginPath(); x.arc(31, 22, 2.5, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(41, 22, 2.5, 0, Math.PI * 2); x.fill();
  return c;
}

function drawCorrector() {
  const { c, x } = make(84, 84);
  x.fillStyle = 'rgba(0,0,0,0.3)';
  x.beginPath(); x.ellipse(42, 78, 24, 7, 0, 0, Math.PI * 2); x.fill();
  // 红笔
  x.save();
  x.translate(56, 44);
  x.rotate(0.5);
  x.fillStyle = lin(x, -6, -30, 6, 30, [[0, '#ff6b6b'], [1, '#c92a2a']]);
  rr(x, -6, -30, 12, 50, 5); x.fill();
  x.fillStyle = '#fff0f0';
  x.beginPath(); x.moveTo(-6, 20); x.lineTo(0, 34); x.lineTo(6, 20); x.closePath(); x.fill();
  x.restore();
  // 身体
  x.fillStyle = lin(x, 18, 24, 50, 74, [[0, '#e03131'], [1, '#7d1414']]);
  rr(x, 22, 26, 34, 40, 10); x.fill();
  x.strokeStyle = '#4a0a0a'; x.lineWidth = 2.5;
  rr(x, 22, 26, 34, 40, 10); x.stroke();
  // 头
  x.fillStyle = rad(x, 39, 16, 3, 16, [[0, '#ffd8a8'], [1, '#c98f52']]);
  x.beginPath(); x.arc(39, 18, 14, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#3b1e08'; x.lineWidth = 2; x.stroke();
  // 眼睛
  x.fillStyle = '#1a1a1a';
  x.beginPath(); x.arc(34, 19, 2.5, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(44, 19, 2.5, 0, Math.PI * 2); x.fill();
  return c;
}

// ============ BOSS ============
function drawReader() {
  const { c, x } = make(180, 180);
  x.fillStyle = 'rgba(0,0,0,0.35)';
  x.beginPath(); x.ellipse(90, 168, 56, 12, 0, 0, Math.PI * 2); x.fill();
  // 机身
  x.fillStyle = lin(x, 20, 30, 160, 150, [[0, '#4a4f5c'], [1, '#1b1d25']]);
  rr(x, 22, 26, 136, 126, 18); x.fill();
  x.strokeStyle = '#0d0f14'; x.lineWidth = 4;
  rr(x, 22, 26, 136, 126, 18); x.stroke();
  // 读取窗口
  x.fillStyle = lin(x, 42, 52, 138, 110, [[0, '#0b1d2a'], [1, '#123247']]);
  rr(x, 42, 50, 96, 62, 10); x.fill();
  x.strokeStyle = '#4dabf7'; x.lineWidth = 2;
  rr(x, 42, 50, 96, 62, 10); x.stroke();
  // 屏幕眼睛
  x.fillStyle = '#74c0fc';
  x.beginPath(); x.arc(68, 80, 9, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(112, 80, 9, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#0b1d2a';
  x.beginPath(); x.arc(68, 80, 4, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(112, 80, 4, 0, Math.PI * 2); x.fill();
  // 扫描线
  x.strokeStyle = 'rgba(255,107,107,0.9)'; x.lineWidth = 3;
  x.beginPath(); x.moveTo(44, 96); x.lineTo(136, 96); x.stroke();
  // 天线
  x.strokeStyle = '#868e96'; x.lineWidth = 4;
  x.beginPath(); x.moveTo(90, 26); x.lineTo(90, 8); x.stroke();
  x.fillStyle = '#ff6b6b';
  x.beginPath(); x.arc(90, 8, 6, 0, Math.PI * 2); x.fill();
  // 底座
  x.fillStyle = '#2b2f38';
  rr(x, 40, 152, 100, 16, 6); x.fill();
  // 按钮
  x.fillStyle = '#ffd43b';
  rr(x, 54, 128, 14, 8, 3); x.fill();
  x.fillStyle = '#51cf66';
  rr(x, 76, 128, 14, 8, 3); x.fill();
  x.fillStyle = '#ff6b6b';
  rr(x, 98, 128, 14, 8, 3); x.fill();
  return c;
}

function drawTimer() {
  const { c, x } = make(180, 180);
  x.fillStyle = 'rgba(0,0,0,0.35)';
  x.beginPath(); x.ellipse(90, 166, 54, 12, 0, 0, Math.PI * 2); x.fill();
  // 齿轮
  x.fillStyle = '#3b4148';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    x.save(); x.translate(90, 88); x.rotate(a);
    rr(x, 58, -8, 18, 16, 3); x.fill();
    x.restore();
  }
  // 钟体
  x.fillStyle = lin(x, 26, 26, 154, 154, [[0, '#8a94a6'], [1, '#3b4252']]);
  x.beginPath(); x.arc(90, 88, 62, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#141821'; x.lineWidth = 5; x.stroke();
  // 表盘
  x.fillStyle = rad(x, 90, 82, 6, 56, [[0, '#f8f9fa'], [1, '#adb5bd']]);
  x.beginPath(); x.arc(90, 88, 48, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#2b2f38'; x.lineWidth = 3; x.stroke();
  // 刻度
  x.strokeStyle = '#343a40'; x.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    x.beginPath();
    x.moveTo(90 + Math.cos(a) * 38, 88 + Math.sin(a) * 38);
    x.lineTo(90 + Math.cos(a) * 44, 88 + Math.sin(a) * 44);
    x.stroke();
  }
  // 指针
  x.strokeStyle = '#e03131'; x.lineWidth = 5; x.lineCap = 'round';
  x.beginPath(); x.moveTo(90, 88); x.lineTo(90, 56); x.stroke();
  x.beginPath(); x.moveTo(90, 88); x.lineTo(116, 98); x.stroke();
  x.fillStyle = '#141821';
  x.beginPath(); x.arc(90, 88, 5, 0, Math.PI * 2); x.fill();
  // 顶部按钮
  x.fillStyle = '#ffd43b';
  rr(x, 78, 12, 24, 14, 5); x.fill();
  return c;
}

function drawChalkboard() {
  const { c, x } = make(200, 160);
  x.fillStyle = 'rgba(0,0,0,0.35)';
  x.beginPath(); x.ellipse(100, 150, 62, 12, 0, 0, Math.PI * 2); x.fill();
  // 木框
  x.fillStyle = lin(x, 10, 14, 190, 140, [[0, '#8a5a2b'], [1, '#4a2f15']]);
  rr(x, 10, 14, 180, 130, 10); x.fill();
  x.strokeStyle = '#241505'; x.lineWidth = 4;
  rr(x, 10, 14, 180, 130, 10); x.stroke();
  // 黑板面
  x.fillStyle = lin(x, 22, 26, 178, 134, [[0, '#2f3b3a'], [1, '#16201f']]);
  rr(x, 22, 26, 156, 106, 5); x.fill();
  // 粉笔字迹
  x.strokeStyle = 'rgba(240,240,240,0.75)'; x.lineWidth = 3; x.lineCap = 'round';
  x.beginPath(); x.moveTo(38, 46); x.bezierCurveTo(70, 36, 90, 58, 122, 44); x.stroke();
  x.beginPath(); x.moveTo(40, 70); x.bezierCurveTo(80, 82, 110, 60, 150, 74); x.stroke();
  x.beginPath(); x.moveTo(44, 96); x.bezierCurveTo(76, 88, 100, 108, 140, 96); x.stroke();
  // 眼睛
  x.fillStyle = '#ffd43b';
  x.beginPath(); x.arc(72, 56, 6, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(128, 56, 6, 0, Math.PI * 2); x.fill();
  // 粉笔
  x.fillStyle = '#f8f9fa';
  rr(x, 150, 122, 26, 8, 4); x.fill();
  return c;
}

function drawRanking() {
  const { c, x } = make(170, 200);
  x.fillStyle = 'rgba(0,0,0,0.35)';
  x.beginPath(); x.ellipse(85, 188, 52, 11, 0, 0, Math.PI * 2); x.fill();
  // 板
  x.fillStyle = lin(x, 18, 24, 152, 176, [[0, '#3d3522'], [1, '#1c170d']]);
  rr(x, 18, 24, 134, 158, 12); x.fill();
  x.strokeStyle = '#ffd43b'; x.lineWidth = 3;
  rr(x, 18, 24, 134, 158, 12); x.stroke();
  // 皇冠
  x.fillStyle = '#ffd43b';
  x.beginPath();
  x.moveTo(62, 22); x.lineTo(62, 4); x.lineTo(74, 14); x.lineTo(85, 0);
  x.lineTo(96, 14); x.lineTo(108, 4); x.lineTo(108, 22);
  x.closePath(); x.fill();
  // 数字行
  x.font = 'bold 22px sans-serif';
  x.textAlign = 'center';
  for (let i = 0; i < 5; i++) {
    x.fillStyle = i === 0 ? '#ffd43b' : 'rgba(255,255,255,0.55)';
    x.fillText(String((i + 1) * 7), 85, 62 + i * 26);
  }
  // 眼睛
  x.fillStyle = '#ffd43b';
  x.beginPath(); x.arc(62, 44, 4, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(108, 44, 4, 0, Math.PI * 2); x.fill();
  return c;
}

function drawBulletin() {
  const { c, x } = make(200, 210);
  x.fillStyle = 'rgba(0,0,0,0.35)';
  x.beginPath(); x.ellipse(100, 198, 62, 12, 0, 0, Math.PI * 2); x.fill();
  // 板
  x.fillStyle = lin(x, 16, 20, 184, 190, [[0, '#5a4632'], [1, '#2a2016']]);
  rr(x, 16, 20, 168, 172, 10); x.fill();
  x.strokeStyle = '#1a120a'; x.lineWidth = 5;
  rr(x, 16, 20, 168, 172, 10); x.stroke();
  // 顶部横条
  x.fillStyle = '#ffd43b';
  rr(x, 16, 20, 168, 26, 8); x.fill();
  x.fillStyle = '#2a2016';
  x.font = 'bold 18px sans-serif';
  x.textAlign = 'center';
  x.fillText('通 告', 100, 40);
  // 贴纸
  const papers = [
    { x: 30, y: 58, w: 52, h: 40, c: '#f8f9fa' },
    { x: 90, y: 54, w: 48, h: 44, c: '#fff3bf' },
    { x: 146, y: 62, w: 30, h: 38, c: '#ffc9c9' },
    { x: 36, y: 108, w: 44, h: 42, c: '#e7f5ff' },
    { x: 92, y: 106, w: 50, h: 44, c: '#f8f9fa' },
    { x: 148, y: 112, w: 28, h: 40, c: '#fff3bf' },
  ];
  papers.forEach((p, i) => {
    x.save();
    x.translate(p.x + p.w / 2, p.y + p.h / 2);
    x.rotate((i % 2 ? 1 : -1) * 0.05);
    x.fillStyle = p.c;
    rr(x, -p.w / 2, -p.h / 2, p.w, p.h, 3); x.fill();
    x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 1.5;
    rr(x, -p.w / 2, -p.h / 2, p.w, p.h, 3); x.stroke();
    // 文字线
    x.strokeStyle = 'rgba(60,60,60,0.35)'; x.lineWidth = 2;
    for (let k = -p.h / 2 + 8; k < p.h / 2 - 4; k += 8) {
      x.beginPath(); x.moveTo(-p.w / 2 + 6, k); x.lineTo(p.w / 2 - 6, k); x.stroke();
    }
    x.restore();
  });
  // 眼睛
  x.fillStyle = '#fa5252';
  x.beginPath(); x.arc(84, 76, 5, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(116, 76, 5, 0, Math.PI * 2); x.fill();
  // 底座
  x.fillStyle = '#3b2f21';
  rr(x, 60, 192, 80, 14, 5); x.fill();
  return c;
}

function drawTribunal() {
  const { c, x } = make(200, 210);
  x.fillStyle = 'rgba(0,0,0,0.35)';
  x.beginPath(); x.ellipse(100, 198, 64, 12, 0, 0, Math.PI * 2); x.fill();
  // 台座
  x.fillStyle = lin(x, 30, 120, 170, 200, [[0, '#4c3a5e'], [1, '#1e1628']]);
  rr(x, 30, 118, 140, 74, 8); x.fill();
  x.strokeStyle = '#0f0a15'; x.lineWidth = 4;
  rr(x, 30, 118, 140, 74, 8); x.stroke();
  // 台阶
  x.fillStyle = '#3b2d4a';
  rr(x, 22, 188, 156, 16, 5); x.fill();
  // 天平
  x.strokeStyle = '#ffd43b'; x.lineWidth = 4;
  x.beginPath(); x.moveTo(56, 54); x.lineTo(144, 54); x.stroke();
  x.beginPath(); x.moveTo(100, 34); x.lineTo(100, 54); x.stroke();
  x.beginPath(); x.moveTo(56, 54); x.lineTo(56, 74); x.stroke();
  x.beginPath(); x.moveTo(144, 54); x.lineTo(144, 74); x.stroke();
  x.fillStyle = '#ffd43b';
  x.beginPath(); x.arc(56, 78, 10, 0, Math.PI); x.fill();
  x.beginPath(); x.arc(144, 78, 10, 0, Math.PI); x.fill();
  // 法槌
  x.save();
  x.translate(140, 104);
  x.rotate(-0.5);
  x.fillStyle = '#c92a2a';
  rr(x, -6, -26, 12, 40, 5); x.fill();
  x.fillStyle = '#ff6b6b';
  rr(x, -20, -36, 40, 16, 5); x.fill();
  x.restore();
  // 核心符号
  x.fillStyle = 'rgba(204,93,232,0.8)';
  x.beginPath(); x.arc(100, 150, 20, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#fff';
  x.font = 'bold 24px serif';
  x.textAlign = 'center';
  x.fillText('判', 100, 158);
  return c;
}

function drawZJW(phase) {
  const { c, x } = make(220, 260);
  x.fillStyle = 'rgba(0,0,0,0.4)';
  x.beginPath(); x.ellipse(110, 246, 72, 14, 0, 0, Math.PI * 2); x.fill();
  // 披风
  x.fillStyle = lin(x, 40, 80, 180, 230, [[0, '#4a0d1f'], [1, '#1a0409']]);
  x.beginPath();
  x.moveTo(56, 90); x.quadraticCurveTo(20, 190, 40, 236);
  x.lineTo(180, 236); x.quadraticCurveTo(200, 190, 164, 90);
  x.closePath(); x.fill();
  // 身体
  x.fillStyle = lin(x, 60, 90, 160, 220, [[0, '#3a2233'], [1, '#1a0e18']]);
  rr(x, 66, 92, 88, 120, 18); x.fill();
  x.strokeStyle = '#08040a'; x.lineWidth = 4;
  rr(x, 66, 92, 88, 120, 18); x.stroke();
  // 巨大的肘
  x.fillStyle = lin(x, 140, 110, 210, 180, [[0, '#6b3a4a'], [1, '#2a0f18']]);
  x.beginPath(); x.arc(178, 150, 34, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#08040a'; x.lineWidth = 4; x.stroke();
  x.fillStyle = 'rgba(255,0,110,0.35)';
  x.beginPath(); x.arc(178, 150, 22, 0, Math.PI * 2); x.fill();
  // 头
  x.fillStyle = rad(x, 106, 62, 6, 44, [[0, '#f1c9a0'], [1, '#a8763f']]);
  x.beginPath(); x.arc(110, 66, 38, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#2a1408'; x.lineWidth = 4; x.stroke();
  if (phase === 1) {
    // 面具
    x.fillStyle = lin(x, 76, 44, 144, 92, [[0, '#e9ecef'], [1, '#868e96']]);
    rr(x, 78, 44, 64, 40, 10); x.fill();
    x.strokeStyle = '#343a40'; x.lineWidth = 3;
    rr(x, 78, 44, 64, 40, 10); x.stroke();
    x.fillStyle = '#1a1a1a';
    x.beginPath(); x.arc(96, 62, 7, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.arc(124, 62, 7, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#fa5252';
    x.beginPath(); x.arc(96, 62, 3, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.arc(124, 62, 3, 0, Math.PI * 2); x.fill();
  } else {
    // 真面目：狰狞
    x.fillStyle = '#1a1a1a';
    x.beginPath(); x.arc(96, 64, 7, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.arc(126, 64, 7, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ff006e';
    x.beginPath(); x.arc(96, 64, 3, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.arc(126, 64, 3, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#2a1408'; x.lineWidth = 4;
    x.beginPath(); x.moveTo(86, 50); x.lineTo(104, 56); x.stroke();
    x.beginPath(); x.moveTo(136, 50); x.lineTo(118, 56); x.stroke();
    x.strokeStyle = '#7a1a1a'; x.lineWidth = 4;
    x.beginPath(); x.arc(110, 82, 14, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke();
  }
  // 王冠
  x.fillStyle = '#ffd43b';
  x.beginPath();
  x.moveTo(76, 34); x.lineTo(76, 8); x.lineTo(92, 22); x.lineTo(110, 2);
  x.lineTo(128, 22); x.lineTo(144, 8); x.lineTo(144, 34);
  x.closePath(); x.fill();
  x.strokeStyle = '#8a6a00'; x.lineWidth = 2; x.stroke();
  return c;
}

// ============ 子弹 / 粒子 ============
function drawBullet(color1, color2, size = 28, glow = null) {
  const { c, x } = make(size, size);
  const r = size / 2;
  if (glow) {
    x.fillStyle = rad(x, r, r, r * 0.2, r, [[0, glow], [1, 'rgba(0,0,0,0)']]);
    x.fillRect(0, 0, size, size);
  }
  x.fillStyle = rad(x, r - 2, r - 2, 1, r * 0.85, [[0, color1], [1, color2]]);
  x.beginPath(); x.arc(r, r, r * 0.62, 0, Math.PI * 2); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.8)';
  x.beginPath(); x.arc(r - r * 0.2, r - r * 0.2, r * 0.18, 0, Math.PI * 2); x.fill();
  return c;
}

function drawSoft(size = 64, inner = 'rgba(255,255,255,0.9)') {
  const { c, x } = make(size, size);
  const r = size / 2;
  x.fillStyle = rad(x, r, r, 0, r, [[0, inner], [0.5, 'rgba(255,255,255,0.3)'], [1, 'rgba(255,255,255,0)']]);
  x.fillRect(0, 0, size, size);
  return c;
}

function drawSpark() {
  const { c, x } = make(16, 16);
  x.fillStyle = rad(x, 8, 8, 0, 8, [[0, 'rgba(255,255,255,1)'], [0.4, 'rgba(255,240,180,0.8)'], [1, 'rgba(255,200,80,0)']]);
  x.fillRect(0, 0, 16, 16);
  return c;
}

function drawScrap() {
  const { c, x } = make(18, 18);
  x.fillStyle = '#f8f9fa';
  x.beginPath(); x.moveTo(2, 4); x.lineTo(15, 2); x.lineTo(16, 13); x.lineTo(6, 16); x.closePath(); x.fill();
  x.strokeStyle = 'rgba(0,0,0,0.3)'; x.lineWidth = 1; x.stroke();
  return c;
}

// ============ 道具图标 ============
function drawItem(kind) {
  const { c, x } = make(64, 64);
  x.fillStyle = 'rgba(0,0,0,0.25)';
  x.beginPath(); x.ellipse(32, 56, 18, 5, 0, 0, Math.PI * 2); x.fill();
  const colors = {
    ink_bottle: '#343a40', red_pen: '#e03131', draft_paper: '#f1f3f5',
    eraser: '#ffd43b', stamp: '#cc5de8', shredded_paper: '#adb5bd',
    paperclip: '#ced4da', paperweight: '#495057', faith: '#fff3bf',
  };
  const col = colors[kind] || '#adb5bd';
  switch (kind) {
    case 'ink_bottle':
      x.fillStyle = lin(x, 18, 14, 46, 54, [[0, '#5c6773'], [1, '#1b1f24']]);
      rr(x, 20, 22, 24, 30, 5); x.fill();
      x.fillStyle = '#343a40'; rr(x, 26, 12, 12, 12, 3); x.fill();
      x.fillStyle = '#495057'; rr(x, 24, 8, 16, 6, 2); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.35)'; rr(x, 24, 28, 5, 18, 2); x.fill();
      break;
    case 'red_pen':
      x.save(); x.translate(32, 32); x.rotate(-0.5);
      x.fillStyle = lin(x, -5, -26, 5, 26, [[0, '#ff6b6b'], [1, '#a61e1e']]);
      rr(x, -6, -24, 12, 40, 4); x.fill();
      x.fillStyle = '#f8f9fa'; x.beginPath(); x.moveTo(-6, 16); x.lineTo(0, 28); x.lineTo(6, 16); x.closePath(); x.fill();
      x.fillStyle = '#212529'; rr(x, -6, -26, 12, 8, 3); x.fill();
      x.restore();
      break;
    case 'draft_paper':
      x.save(); x.translate(32, 32); x.rotate(0.1);
      x.fillStyle = lin(x, -20, -24, 20, 24, [[0, '#ffffff'], [1, '#d0d7de']]);
      rr(x, -20, -24, 40, 48, 3); x.fill();
      x.strokeStyle = '#8d949e'; x.lineWidth = 2; rr(x, -20, -24, 40, 48, 3); x.stroke();
      x.strokeStyle = 'rgba(80,90,100,0.4)'; x.lineWidth = 2;
      for (let i = -14; i <= 14; i += 8) { x.beginPath(); x.moveTo(-13, i); x.lineTo(13, i); x.stroke(); }
      x.restore();
      break;
    case 'eraser':
      x.fillStyle = lin(x, 16, 24, 48, 46, [[0, '#ffe066'], [1, '#e8a900']]);
      rr(x, 16, 24, 32, 22, 5); x.fill();
      x.fillStyle = '#4dabf7'; rr(x, 16, 24, 32, 8, 4); x.fill();
      x.strokeStyle = '#8a6a00'; x.lineWidth = 2; rr(x, 16, 24, 32, 22, 5); x.stroke();
      break;
    case 'stamp':
      x.fillStyle = '#5c2a4a'; rr(x, 22, 40, 20, 10, 3); x.fill();
      x.fillStyle = lin(x, 26, 16, 38, 42, [[0, '#e599f7'], [1, '#9c36b5']]);
      rr(x, 26, 16, 12, 26, 5); x.fill();
      x.fillStyle = '#cc5de8'; rr(x, 16, 10, 32, 10, 4); x.fill();
      x.strokeStyle = '#3b1a33'; x.lineWidth = 2; rr(x, 16, 10, 32, 10, 4); x.stroke();
      break;
    case 'shredded_paper':
      for (let i = 0; i < 5; i++) {
        x.save(); x.translate(18 + i * 7, 30 + (i % 2) * 8); x.rotate((i - 2) * 0.25);
        x.fillStyle = i % 2 ? '#e9ecef' : '#ced4da';
        rr(x, -4, -14, 8, 28, 2); x.fill();
        x.restore();
      }
      break;
    case 'paperclip':
      x.strokeStyle = '#ced4da'; x.lineWidth = 4; x.lineCap = 'round';
      x.beginPath(); x.moveTo(24, 44); x.lineTo(24, 22); x.arc(32, 22, 8, Math.PI, 0); x.lineTo(40, 40); x.arc(32, 40, 8, 0, Math.PI); x.lineTo(26, 24); x.stroke();
      break;
    case 'paperweight':
      x.fillStyle = lin(x, 14, 26, 50, 50, [[0, '#6c757d'], [1, '#212529']]);
      x.beginPath(); x.moveTo(16, 44); x.lineTo(24, 22); x.lineTo(40, 22); x.lineTo(48, 44); x.closePath(); x.fill();
      x.strokeStyle = '#0d0f14'; x.lineWidth = 2; x.stroke();
      x.fillStyle = 'rgba(255,255,255,0.25)'; x.beginPath(); x.moveTo(26, 24); x.lineTo(30, 24); x.lineTo(24, 42); x.lineTo(20, 42); x.closePath(); x.fill();
      break;
    case 'faith':
      x.fillStyle = rad(x, 32, 32, 2, 26, [[0, '#fffbe6'], [0.5, '#ffd43b'], [1, 'rgba(255,212,59,0)']]);
      x.beginPath(); x.arc(32, 32, 26, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#fff';
      x.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const r = i % 2 === 0 ? 18 : 7;
        x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r);
      }
      x.closePath(); x.fill();
      break;
    default:
      x.fillStyle = col; rr(x, 18, 18, 28, 28, 6); x.fill();
  }
  return c;
}

// ============ UI ============
function drawPanel(w, h, border, top = 'rgba(22,24,40,0.92)', bottom = 'rgba(10,11,20,0.94)') {
  const { c, x } = make(w, h);
  x.save();
  shadow(x, 'rgba(0,0,0,0.5)', 8, 0, 2);
  x.fillStyle = lin(x, 0, 0, 0, h, [[0, top], [1, bottom]]);
  rr(x, 2, 2, w - 4, h - 4, 12); x.fill();
  x.restore();
  // 顶部高光
  x.fillStyle = lin(x, 0, 3, 0, h * 0.4, [[0, 'rgba(255,255,255,0.10)'], [1, 'rgba(255,255,255,0)']]);
  rr(x, 4, 4, w - 8, h * 0.36, 10); x.fill();
  // 描边
  x.strokeStyle = border; x.lineWidth = 2;
  rr(x, 2, 2, w - 4, h - 4, 12); x.stroke();
  return c;
}

function drawButton(w, h, primary) {
  const { c, x } = make(w, h);
  x.save();
  shadow(x, primary ? 'rgba(255,212,59,0.55)' : 'rgba(120,140,255,0.35)', 14, 0, 2);
  x.fillStyle = primary
    ? lin(x, 0, 0, 0, h, [[0, '#ffd43b'], [1, '#e8a900']])
    : lin(x, 0, 0, 0, h, [[0, '#2c3350'], [1, '#171b2e']]);
  rr(x, 3, 3, w - 6, h - 6, 12); x.fill();
  x.restore();
  x.fillStyle = 'rgba(255,255,255,0.18)';
  rr(x, 6, 6, w - 12, h * 0.4, 9); x.fill();
  x.strokeStyle = primary ? 'rgba(255,255,255,0.55)' : 'rgba(140,160,255,0.55)';
  x.lineWidth = 2;
  rr(x, 3, 3, w - 6, h - 6, 12); x.stroke();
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
  const { c, x } = make(32, 32);
  x.fillStyle = lin(x, 0, 4, 0, 28, [[0, '#ff8787'], [1, '#e03131']]);
  x.beginPath();
  x.moveTo(16, 28);
  x.bezierCurveTo(2, 18, 2, 6, 10, 6);
  x.bezierCurveTo(14, 6, 16, 9, 16, 11);
  x.bezierCurveTo(16, 9, 18, 6, 22, 6);
  x.bezierCurveTo(30, 6, 30, 18, 16, 28);
  x.fill();
  x.fillStyle = 'rgba(255,255,255,0.55)';
  x.beginPath(); x.ellipse(10, 12, 3, 2.2, -0.6, 0, Math.PI * 2); x.fill();
  return c;
}

function drawCoin() {
  const { c, x } = make(32, 32);
  x.fillStyle = rad(x, 13, 11, 2, 16, [[0, '#fff3bf'], [0.6, '#ffd43b'], [1, '#b8860b']]);
  x.beginPath(); x.arc(16, 16, 13, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#8a6a00'; x.lineWidth = 2;
  x.beginPath(); x.arc(16, 16, 13, 0, Math.PI * 2); x.stroke();
  x.fillStyle = '#8a6a00';
  x.font = 'bold 16px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('金', 16, 17);
  return c;
}

function drawDoor(open) {
  const { c, x } = make(48, 140);
  if (open) {
    x.fillStyle = rad(x, 24, 70, 4, 70, [[0, 'rgba(105,219,124,0.9)'], [0.5, 'rgba(81,207,102,0.5)'], [1, 'rgba(81,207,102,0)']]);
    x.fillRect(0, 0, 48, 140);
    x.fillStyle = 'rgba(81,207,102,0.35)';
    rr(x, 10, 14, 28, 112, 8); x.fill();
    x.strokeStyle = '#69db7c'; x.lineWidth = 3;
    rr(x, 10, 14, 28, 112, 8); x.stroke();
    x.fillStyle = '#d3f9d8';
    x.font = 'bold 30px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('→', 24, 72);
  } else {
    x.fillStyle = lin(x, 0, 0, 0, 140, [[0, '#4a1a1a'], [1, '#24090d']]);
    rr(x, 6, 8, 36, 124, 6); x.fill();
    x.strokeStyle = '#1a0505'; x.lineWidth = 4;
    rr(x, 6, 8, 36, 124, 6); x.stroke();
    // 锁
    x.fillStyle = '#ffd43b';
    rr(x, 16, 62, 16, 18, 4); x.fill();
    x.strokeStyle = '#ffd43b'; x.lineWidth = 4;
    x.beginPath(); x.arc(24, 60, 8, Math.PI, 0); x.stroke();
    x.fillStyle = '#8a6a00';
    x.beginPath(); x.arc(24, 70, 3, 0, Math.PI * 2); x.fill();
  }
  return c;
}

// ============ 房间背景 ============
function drawRoomBackground(theme) {
  const { c, x } = make(1280, 720);
  // 地板渐变
  x.fillStyle = lin(x, 0, 0, 0, 720, [[0, theme.floorTop], [1, theme.floorBot]]);
  x.fillRect(0, 0, 1280, 720);

  // 地砖（棋盘格 + 缝隙）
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

  // 装饰：墙面符号 / 裂纹
  x.strokeStyle = theme.deco || 'rgba(255,255,255,0.05)';
  x.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const px = 120 + (i * 173) % 1040;
    const py = 140 + (i * 97) % 460;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px + 26, py - 12);
    x.lineTo(px + 40, py + 8);
    x.stroke();
  }

  // 中心光照
  x.fillStyle = rad(x, 640, 360, 60, 520, [[0, 'rgba(255,255,255,0.07)'], [1, 'rgba(0,0,0,0)']]);
  x.fillRect(0, 0, 1280, 720);

  // 四边墙
  const wallGrad = lin(x, 0, 0, 0, 30, [[0, theme.wallTop], [1, theme.wallBot]]);
  x.fillStyle = wallGrad;
  x.fillRect(0, 0, 1280, 30);
  x.fillRect(0, 690, 1280, 30);
  x.fillStyle = lin(x, 0, 0, 30, 0, [[0, theme.wallTop], [1, theme.wallBot]]);
  x.fillRect(0, 0, 30, 720);
  x.fillRect(1250, 0, 30, 720);
  // 墙体高光/内阴影
  x.strokeStyle = 'rgba(255,255,255,0.08)'; x.lineWidth = 2;
  x.strokeRect(30, 30, 1220, 660);
  x.strokeStyle = 'rgba(0,0,0,0.5)'; x.lineWidth = 6;
  x.strokeRect(33, 33, 1214, 654);
  // 砖缝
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

// ============ 导出 ============
export function generateAllTextures(scene) {
  add(scene, 'player', drawPlayer());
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

  add(scene, 'bullet_player', drawBullet('#fff9db', '#ffd43b', 28, 'rgba(255,212,59,0.45)'));
  add(scene, 'bullet_enemy', drawBullet('#ffc9c9', '#e03131', 24, 'rgba(255,80,80,0.4)'));
  add(scene, 'bullet_ink', drawBullet('#d0bfff', '#6f2dbd', 24, 'rgba(150,90,255,0.45)'));
  add(scene, 'bullet_boss', drawBullet('#ffdeeb', '#f06595', 26, 'rgba(255,0,110,0.45)'));
  add(scene, 'bullet_paper', drawPaperBullet());
  add(scene, 'bullet_staple', drawStaple());
  add(scene, 'bullet_cross', drawCross());
  add(scene, 'p_soft', drawSoft(64));
  add(scene, 'p_spark', drawSpark());
  add(scene, 'p_scrap', drawScrap());

  ['ink_bottle', 'red_pen', 'draft_paper', 'eraser', 'stamp', 'shredded_paper', 'paperclip', 'paperweight', 'faith'].forEach(k => {
    add(scene, 'item_' + k, drawItem(k));
  });

  add(scene, 'hud_panel', drawPanel(320, 118, 'rgba(255,212,59,0.55)'));
  add(scene, 'hud_panel_r', drawPanel(240, 86, 'rgba(170,176,255,0.5)'));
  add(scene, 'slot', drawSlot(false));
  add(scene, 'slot_filled', drawSlot(true));
  add(scene, 'ui_panel', drawPanel(560, 380, 'rgba(255,212,59,0.4)'));
  add(scene, 'ui_btn', drawButton(260, 56, false));
  add(scene, 'ui_btn_primary', drawButton(260, 56, true));
  add(scene, 'ui_btn_small', drawButton(140, 44, false));
  add(scene, 'joy_base', drawJoystick(140, false));
  add(scene, 'joy_knob', drawJoystick(60, true));
  add(scene, 'heart', drawHeart());
  add(scene, 'coin', drawCoin());
  add(scene, 'door_open', drawDoor(true));
  add(scene, 'door_closed', drawDoor(false));
  add(scene, 'white', drawWhite());

  // NPC 立绘（按 NPC 配色）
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

function drawPaperBullet() {
  const { c, x } = make(34, 26);
  x.save(); x.translate(17, 13); x.rotate(-0.15);
  x.fillStyle = '#f8f9fa';
  rr(x, -13, -9, 26, 18, 2); x.fill();
  x.strokeStyle = '#adb5bd'; x.lineWidth = 2; rr(x, -13, -9, 26, 18, 2); x.stroke();
  x.strokeStyle = 'rgba(80,90,100,0.5)'; x.lineWidth = 1.5;
  x.beginPath(); x.moveTo(-8, -3); x.lineTo(8, -3); x.stroke();
  x.beginPath(); x.moveTo(-8, 3); x.lineTo(8, 3); x.stroke();
  x.restore();
  return c;
}

function drawStaple() {
  const { c, x } = make(34, 18);
  x.strokeStyle = '#ced4da'; x.lineWidth = 4; x.lineCap = 'round';
  x.beginPath(); x.moveTo(6, 12); x.lineTo(26, 12); x.stroke();
  x.beginPath(); x.moveTo(6, 12); x.lineTo(6, 5); x.stroke();
  x.beginPath(); x.moveTo(26, 12); x.lineTo(26, 5); x.stroke();
  return c;
}

function drawCross() {
  const { c, x } = make(34, 34);
  x.strokeStyle = '#ff6b6b'; x.lineWidth = 7; x.lineCap = 'round';
  x.beginPath(); x.moveTo(7, 7); x.lineTo(27, 27); x.stroke();
  x.beginPath(); x.moveTo(27, 7); x.lineTo(7, 27); x.stroke();
  return c;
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

function drawWhite() {
  const { c, x } = make(4, 4);
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 4, 4);
  return c;
}

// NPC：抽象几何人形，按 NPC 配色区分
function drawNpc(color) {
  const { c, x } = make(80, 104);
  x.fillStyle = 'rgba(0,0,0,0.3)';
  x.beginPath(); x.ellipse(40, 96, 20, 6, 0, 0, Math.PI * 2); x.fill();
  // 光晕
  x.fillStyle = rad(x, 40, 44, 6, 44, [[0, color + '55'], [1, color + '00']]);
  x.beginPath(); x.arc(40, 44, 44, 0, Math.PI * 2); x.fill();
  // 身体
  x.fillStyle = lin(x, 20, 40, 60, 92, [[0, color], [1, '#14161d']]);
  rr(x, 22, 44, 36, 46, 12); x.fill();
  x.strokeStyle = '#0d0f14'; x.lineWidth = 2;
  rr(x, 22, 44, 36, 46, 12); x.stroke();
  // 头
  x.fillStyle = rad(x, 36, 22, 3, 18, [[0, '#ffe0bd'], [1, '#c9905a']]);
  x.beginPath(); x.arc(40, 26, 15, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#2b1a0e'; x.lineWidth = 2; x.stroke();
  // 头发
  x.fillStyle = '#17191f';
  x.beginPath(); x.arc(40, 24, 15, Math.PI * 1.05, Math.PI * 1.95); x.closePath(); x.fill();
  // 眼睛
  x.fillStyle = '#17191f';
  x.beginPath(); x.arc(35, 27, 2, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(45, 27, 2, 0, Math.PI * 2); x.fill();
  return c;
}
