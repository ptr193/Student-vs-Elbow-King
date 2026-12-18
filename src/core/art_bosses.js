// 高精度像素画：7 个 BOSS（待机 2 帧，肘击王含面具 / 真面目两形态）
import { Px } from './pixkit.js';

const OUT = '#0e1018';

// ===== 读卡机 =====
function drawReader(frame) {
  const p = new Px(128, 128);
  const glow = frame === 1;
  p.shadow(64, 116, 40, 8, 0.45);
  // 底座
  p.roundRect(24, 102, 80, 16, 5, '#1c1030');
  p.roundRect(26, 103, 76, 12, 4, '#3b2a5e');
  p.rect(30, 105, 68, 3, '#5f4a8a');
  p.rect(30, 111, 68, 2, '#241a3a');
  for (let x = 34; x < 96; x += 12) p.px(x, 109, '#8a75b8');
  // 机身
  p.roundRect(22, 22, 84, 84, 10, '#1c1030');
  p.roundRect(24, 24, 80, 80, 9, '#7b3fa0');
  p.rect(28, 28, 72, 8, '#a05cc9');
  p.rect(28, 92, 72, 8, '#4a2468');
  // 侧边散热孔
  for (let y = 40; y < 88; y += 8) p.rect(26, y, 5, 3, '#2c1440');
  for (let y = 40; y < 88; y += 8) p.rect(97, y, 5, 3, '#2c1440');
  // 屏幕
  p.roundRect(34, 34, 60, 38, 5, '#1a0e2e');
  p.roundRect(36, 36, 56, 34, 4, glow ? '#3d5aa8' : '#24407a');
  p.rect(38, 38, 52, 6, glow ? '#7aa2ff' : '#3d63b0');
  // 屏幕眼睛
  p.rect(44, 46, 14, 12, glow ? '#ffffff' : '#d0ebff');
  p.rect(70, 46, 14, 12, glow ? '#ffffff' : '#d0ebff');
  p.rect(47, 48, 8, 8, '#0b1d2a');
  p.rect(73, 48, 8, 8, '#0b1d2a');
  p.rect(49, 50, 3, 3, glow ? '#ffd43b' : '#74c0fc');
  p.rect(75, 50, 3, 3, glow ? '#ffd43b' : '#74c0fc');
  // 扫描线
  p.rect(38, 62, 52, 2, '#ff8787');
  p.rect(38, 64, 52, 1, '#8f1d1d');
  // 插卡口
  p.roundRect(42, 80, 44, 8, 3, '#2c1440');
  p.rect(46, 83, 36, 2, '#0b0514');
  p.rect(56, 79, 16, 4, '#ffd43b');
  p.rect(58, 80, 12, 2, '#fff3bf');
  // 按钮
  [40, 56, 72].forEach((x, i) => {
    p.roundRect(x, 94, 12, 6, 2, '#2c1440');
    p.roundRect(x + 1, 95, 10, 4, 1, ['#ffd43b', '#51cf66', '#ff6b6b'][i]);
  });
  // 天线
  p.rect(62, 8, 4, 16, '#495057');
  p.rect(63, 8, 2, 14, '#adb5bd');
  p.ellTone(64, 8, 7, 6, glow ? ['#ff8787', '#ff6b6b', '#e03131', '#7a1717'] : ['#ffd0d0', '#ff8787', '#e03131', '#7a1717']);
  p.outline(OUT);
  return p.c;
}

// ===== 计时器 =====
function drawTimer(frame) {
  const p = new Px(128, 128);
  const tick = frame === 1 ? 1 : 0;
  p.shadow(64, 116, 40, 8, 0.45);
  // 双铃
  [[30, 22], [98, 22]].forEach(([bx, by], i) => {
    p.ellTone(bx, by, 16, 14, ['#fff3bf', '#ffe066', '#ffd43b', '#c98a00']);
    p.roundRect(bx - 16, by + 6, 32, 8, 3, '#b8860b');
    p.roundRect(bx - 14, by + 6, 28, 5, 2, '#ffd43b');
    p.rect(bx - 8, by - 10, 6, 3, '#fffbe6');
  });
  // 顶部提手
  p.roundRect(56, 4, 16, 10, 4, '#343a40');
  p.roundRect(58, 5, 12, 7, 3, '#adb5bd');
  // 钟体
  p.ellTone(64, 64, 46, 46, ['#6c7686', '#4a5568', '#343d4d', '#1e2530']);
  // 表盘
  p.ell(64, 64, 37, 37, '#1e2530');
  p.ellTone(64, 64, 34, 34, ['#ffffff', '#f8f9fa', '#e9ecef', '#ced4da']);
  // 刻度
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r1 = 27, r2 = i % 3 === 0 ? 21 : 24;
    p.line(64 + Math.cos(a) * r1, 64 + Math.sin(a) * r1, 64 + Math.cos(a) * r2, 64 + Math.sin(a) * r2, i % 3 === 0 ? '#343a40' : '#868e96', i % 3 === 0 ? 3 : 2);
  }
  // 指针
  const ha = -Math.PI / 2 + 0.6;
  const ma = -Math.PI / 2 + tick * 0.35 + 2.2;
  p.line(64, 64, 64 + Math.cos(ha) * 16, 64 + Math.sin(ha) * 16, '#212529', 4);
  p.line(64, 64, 64 + Math.cos(ma) * 25, 64 + Math.sin(ma) * 25, '#e03131', 3);
  p.ell(64, 64, 5, 5, '#343a40');
  p.ell(64, 64, 3, 3, '#ffd43b');
  // 玻璃高光
  p.line(44, 44, 56, 34, 'rgba(255,255,255,0.75)', 3);
  p.line(40, 52, 46, 46, 'rgba(255,255,255,0.5)', 2);
  // 支脚
  p.roundRect(34, 108, 16, 10, 3, '#1e2530');
  p.roundRect(78, 108, 16, 10, 3, '#1e2530');
  p.outline(OUT);
  return p.c;
}

// ===== 抄写板 =====
function drawChalkboard(frame) {
  const p = new Px(128, 112);
  const spark = frame === 1;
  p.shadow(64, 100, 42, 8, 0.45);
  // 木框
  p.roundRect(10, 10, 108, 80, 6, '#2e1c0c');
  p.roundRect(12, 12, 104, 76, 5, '#8a5a2b');
  p.rect(16, 14, 96, 6, '#b87a3f');
  p.rect(16, 80, 96, 5, '#5c3a1a');
  // 黑板
  p.roundRect(20, 20, 88, 58, 3, '#12241a');
  p.roundRect(22, 22, 84, 54, 2, '#1f3d2b');
  // 粉笔字迹
  p.line(28, 30, 46, 30, '#f8f9fa', 2);
  p.line(28, 38, 54, 38, '#dee2e6', 2);
  p.line(28, 46, 42, 46, '#ced4da', 2);
  p.line(28, 54, 50, 54, '#dee2e6', 2);
  // 公式
  p.line(62, 32, 74, 32, '#ffd43b', 2);
  p.line(68, 26, 68, 38, '#ffd43b', 2);
  p.line(80, 32, 92, 32, '#ff8787', 2);
  p.line(62, 46, 80, 46, '#a5d8ff', 2);
  p.line(84, 42, 96, 50, '#f8f9fa', 2);
  p.line(96, 42, 84, 50, '#f8f9fa', 2);
  // 眼睛
  p.ell(46, 60, 7, 6, '#1a1a1a');
  p.ell(82, 60, 7, 6, '#1a1a1a');
  p.ell(46, 60, 4, 4, spark ? '#fff3bf' : '#ffd43b');
  p.ell(82, 60, 4, 4, spark ? '#fff3bf' : '#ffd43b');
  p.rect(45, 59, 2, 2, '#ffffff');
  p.rect(81, 59, 2, 2, '#ffffff');
  // 粉笔槽
  p.roundRect(22, 86, 84, 10, 3, '#2e1c0c');
  p.roundRect(24, 87, 80, 7, 2, '#6e4520');
  // 粉笔与板擦
  p.roundRect(32, 83, 16, 6, 2, '#f8f9fa');
  p.rect(33, 84, 14, 2, '#ffffff');
  p.roundRect(54, 84, 12, 5, 2, '#ffd43b');
  p.roundRect(76, 82, 20, 8, 2, '#495057');
  p.roundRect(77, 82, 18, 4, 2, '#adb5bd');
  // 支架
  p.roundRect(30, 98, 12, 8, 2, '#5c3a1a');
  p.roundRect(86, 98, 12, 8, 2, '#5c3a1a');
  if (spark) {
    p.px(58, 26, '#fff3bf');
    p.px(90, 56, '#fff3bf');
  }
  p.outline(OUT);
  return p.c;
}

// ===== 排名表 =====
function drawRanking(frame) {
  const p = new Px(112, 128);
  const shine = frame === 1;
  p.shadow(56, 116, 38, 8, 0.45);
  // 板体
  p.roundRect(14, 24, 84, 88, 6, '#241d0c');
  p.roundRect(16, 26, 80, 84, 5, '#3d3522');
  p.rect(20, 30, 72, 6, '#5a4d33');
  // 金边
  p.roundRect(14, 24, 84, 88, 6, 'rgba(0,0,0,0)');
  p.line(16, 26, 96, 26, '#ffd43b', 3);
  p.line(16, 108, 96, 108, '#ffd43b', 3);
  p.line(16, 26, 16, 108, '#ffd43b', 3);
  p.line(96, 26, 96, 108, '#ffd43b', 3);
  p.line(17, 27, 95, 27, '#fff3bf', 1);
  // 皇冠
  p.poly([[38, 26], [40, 8], [48, 18], [56, 4], [64, 18], [72, 8], [74, 26]], '#b8860b');
  p.poly([[40, 24], [42, 11], [49, 20], [56, 8], [63, 20], [70, 11], [72, 24]], '#ffd43b');
  p.ell(56, 18, 4, 4, shine ? '#fff9db' : '#e03131');
  p.px(45, 15, '#fff9db'); p.px(67, 15, '#fff9db');
  // 排名行
  const rows = [
    { y: 38, c: '#ffd43b', hi: '#fff3bf', w: 62 },
    { y: 54, c: '#ced4da', hi: '#f1f3f5', w: 52 },
    { y: 70, c: '#e67700', hi: '#ffa94d', w: 42 },
    { y: 86, c: '#868e96', hi: '#adb5bd', w: 32 },
  ];
  rows.forEach((r, i) => {
    p.roundRect(24, r.y, r.w, 11, 2, '#1a150a');
    p.roundRect(25, r.y + 1, r.w - 2, 9, 2, r.c);
    p.rect(27, r.y + 2, r.w - 6, 3, r.hi);
    // 数字条
    p.rect(30, r.y + 4, 4, 4, '#3d3522');
    p.rect(38, r.y + 4, 12, 3, '#3d3522');
    p.rect(r.w + 10, r.y + 4, 4, 4, '#3d3522');
  });
  // 眼睛
  p.rect(30, 34, 8, 5, '#1a1a1a');
  p.rect(74, 34, 8, 5, '#1a1a1a');
  p.px(32, 35, shine ? '#fff9db' : '#ffd43b');
  p.px(76, 35, shine ? '#fff9db' : '#ffd43b');
  // 底座
  p.roundRect(30, 110, 52, 8, 3, '#1a150a');
  p.roundRect(32, 111, 48, 5, 2, '#5a4d33');
  p.outline(OUT);
  return p.c;
}

// ===== 通告板 =====
function drawBulletin(frame) {
  const p = new Px(128, 136);
  const flap = frame === 1 ? 1 : 0;
  p.shadow(64, 124, 44, 8, 0.45);
  // 支架
  p.roundRect(30, 108, 10, 16, 2, '#2e1c0c');
  p.roundRect(88, 108, 10, 16, 2, '#2e1c0c');
  // 木板
  p.roundRect(12, 26, 104, 88, 6, '#2e1c0c');
  p.roundRect(14, 28, 100, 84, 5, '#8a5a2b');
  p.rect(18, 32, 92, 8, '#b87a3f');
  p.rect(18, 100, 92, 6, '#5c3a1a');
  for (let x = 26; x < 106; x += 18) p.line(x, 36, x + 2, 102, 'rgba(0,0,0,0.18)', 1);
  // 顶部横幅
  p.roundRect(12, 8, 104, 22, 5, '#2e1c0c');
  p.roundRect(14, 10, 100, 18, 4, '#ffd43b');
  p.rect(18, 12, 92, 5, '#fff3bf');
  p.rect(18, 22, 92, 3, '#e67700');
  // 横幅标题笔画
  for (let x = 30; x < 98; x += 12) {
    p.rect(x, 14, 7, 6, '#7a1717');
  }
  // 贴纸
  const papers = [
    { x: 22, y: 40 + flap, w: 24, h: 24, c: '#f8f9fa', l: '#ced4da' },
    { x: 52, y: 38, w: 26, h: 28, c: '#fff3bf', l: '#ffe066' },
    { x: 84, y: 42 - flap, w: 22, h: 22, c: '#ffc9c9', l: '#ff8787' },
    { x: 24, y: 70, w: 24, h: 24, c: '#e7f5ff', l: '#a5d8ff' },
    { x: 54, y: 72 + flap, w: 26, h: 22, c: '#f8f9fa', l: '#ced4da' },
    { x: 86, y: 70, w: 20, h: 24, c: '#fff3bf', l: '#ffe066' },
  ];
  papers.forEach((q, i) => {
    p.rect(q.x - 1, q.y - 1, q.w + 2, q.h + 2, '#3d2a18');
    p.rect(q.x, q.y, q.w, q.h, q.c);
    p.rect(q.x, q.y, q.w, 2, q.l);
    for (let k = 0; k < 3; k++) p.rect(q.x + 3, q.y + 7 + k * 5, q.w - 8 - (k === 2 ? 5 : 0), 2, '#adb5bd');
    // 图钉
    p.rect(q.x + q.w / 2 - 2, q.y + 2, 4, 4, i % 2 ? '#e03131' : '#ffd43b');
    p.px(q.x + q.w / 2 - 1, q.y + 3, '#ffffff');
  });
  // 眼睛（在中间两张纸上）
  p.rect(59, 52, 6, 7, '#ffffff');
  p.rect(68, 52, 6, 7, '#ffffff');
  p.rect(61, 54, 3, 4, '#e03131');
  p.rect(70, 54, 3, 4, '#e03131');
  p.line(60, 64, 72, 64, '#495057', 2);
  p.outline(OUT);
  return p.c;
}

// ===== 审判台 =====
function drawTribunal(frame) {
  const p = new Px(128, 136);
  const tilt = frame === 1 ? 1 : 0;
  p.shadow(64, 124, 44, 8, 0.45);
  // 台阶
  p.roundRect(18, 108, 92, 16, 4, '#1c1030');
  p.roundRect(20, 109, 88, 12, 3, '#3b2a5e');
  p.rect(24, 111, 80, 3, '#5f4a8a');
  // 台体
  p.roundRect(22, 54, 84, 56, 6, '#1c1030');
  p.roundRect(24, 56, 80, 52, 5, '#5f3dc4');
  p.rect(28, 60, 72, 8, '#845ef7');
  p.rect(28, 96, 72, 8, '#3b2a8a');
  // 立柱装饰
  [30, 94].forEach(x => {
    p.roundRect(x, 68, 8, 28, 2, '#3b2a8a');
    p.roundRect(x + 1, 69, 6, 26, 2, '#7048e8');
    p.rect(x + 2, 70, 2, 22, '#9c7cf5');
  });
  // 核心徽记
  p.ellTone(64, 82, 14, 14, ['#e5dbff', '#b197fc', '#845ef7', '#5f3dc4']);
  p.ell(64, 82, 7, 7, '#ffd43b');
  p.ell(64, 82, 4, 4, '#fff3bf');
  // 天平
  p.line(40, 44, 88, 44, '#ffd43b', 3);
  p.line(40, 43, 88, 43, '#fff3bf', 1);
  p.rect(62, 30, 4, 16, '#ffd43b');
  p.ell(64, 29, 5, 5, '#ffd43b');
  p.ell(63, 28, 2, 2, '#fff9db');
  // 秤盘
  const ly = 44 + 12 + tilt * 3;
  const ry = 44 + 12 - tilt * 3;
  p.line(42, 44, 38, ly, '#b8860b', 1);
  p.line(42, 44, 48, ly, '#b8860b', 1);
  p.line(86, 44, 80, ry, '#b8860b', 1);
  p.line(86, 44, 92, ry, '#b8860b', 1);
  p.ell(43, ly + 2, 9, 4, '#b8860b');
  p.ell(43, ly + 1, 7, 2, '#ffd43b');
  p.ell(86, ry + 2, 9, 4, '#b8860b');
  p.ell(86, ry + 1, 7, 2, '#ffd43b');
  // 法槌
  p.line(96, 78, 108, 68, '#7a5a00', 5);
  p.line(96, 78, 108, 68, '#ffd43b', 3);
  p.roundRect(100, 56, 20, 12, 3, '#7a5a00');
  p.roundRect(101, 57, 18, 10, 2, '#e03131');
  p.rect(103, 58, 14, 3, '#ff8787');
  // 眼睛（台体上）
  p.rect(38, 74, 8, 5, '#1a1a1a');
  p.rect(82, 74, 8, 5, '#1a1a1a');
  p.px(40, 75, '#ffd43b');
  p.px(84, 75, '#ffd43b');
  p.outline(OUT);
  return p.c;
}

// ===== 肘击王 =====
function drawZJW(phase, frame) {
  const p = new Px(144, 176);
  const bob = frame === 1 ? 2 : 0;
  p.shadow(72, 162, 50, 10, 0.5);
  // 披风（身后）
  p.poly([[36, 62 + bob], [108, 62 + bob], [124, 154], [96, 148], [72, 158], [48, 148], [20, 154]], '#2a0810');
  p.poly([[42, 66 + bob], [102, 66 + bob], [114, 146], [92, 142], [72, 150], [52, 142], [30, 146]], '#4a0d1f');
  p.line(46, 78 + bob, 34, 140, '#6b1830', 2);
  p.line(98, 78 + bob, 110, 140, '#6b1830', 2);
  // 腿与靴
  p.roundRect(46, 130, 22, 26, 5, '#1a1d26');
  p.roundRect(76, 130, 22, 26, 5, '#1a1d26');
  p.rect(50, 134, 14, 6, '#343b4d');
  p.rect(80, 134, 14, 6, '#343b4d');
  p.roundRect(40, 150, 32, 12, 4, '#0e1018');
  p.roundRect(72, 150, 32, 12, 4, '#0e1018');
  p.rect(44, 152, 22, 4, '#343b4d');
  p.rect(76, 152, 22, 4, '#343b4d');
  // 身体
  p.roundRect(38, 58 + bob, 68, 78, 12, '#1c0a14');
  p.roundRect(40, 60 + bob, 64, 74, 11, phase === 1 ? '#8a1c3e' : '#a01040');
  p.rect(44, 64 + bob, 56, 8, phase === 1 ? '#b8345c' : '#d61a5a');
  p.rect(44, 122 + bob, 56, 8, '#5c0f28');
  // 胸口金饰
  p.poly([[58, 70 + bob], [86, 70 + bob], [80, 96 + bob], [64, 96 + bob]], '#b8860b');
  p.poly([[60, 72 + bob], [84, 72 + bob], [79, 94 + bob], [65, 94 + bob]], '#ffd43b');
  p.poly([[66, 76 + bob], [78, 76 + bob], [76, 88 + bob], [68, 88 + bob]], phase === 1 ? '#7a1717' : '#ff006e');
  // 左臂（画面左）
  p.roundRect(20, 66 + bob, 22, 54, 8, '#1c0a14');
  p.roundRect(22, 68 + bob, 18, 50, 7, phase === 1 ? '#8a1c3e' : '#a01040');
  p.rect(24, 70 + bob, 14, 6, phase === 1 ? '#b8345c' : '#d61a5a');
  // 左拳
  p.ellTone(30, 122 + bob, 13, 13, ['#ffb3c8', '#f6cfa0', '#e0ab77', '#b8814f']);
  p.line(22, 120 + bob, 34, 128 + bob, '#b8814f', 2);
  p.line(24, 126 + bob, 32, 132 + bob, '#b8814f', 2);
  // 右臂 + 巨大肘部
  p.roundRect(102, 66 + bob, 22, 54, 8, '#1c0a14');
  p.roundRect(104, 68 + bob, 18, 50, 7, phase === 1 ? '#8a1c3e' : '#a01040');
  p.rect(106, 70 + bob, 14, 6, phase === 1 ? '#b8345c' : '#d61a5a');
  // 巨大肘甲
  p.ellTone(114, 104 + bob, 24, 22, ['#ff8fab', '#ff006e', '#c2255c', '#7a1030']);
  p.ell(114, 104 + bob, 15, 13, '#ff4d94');
  p.ell(110, 99 + bob, 8, 6, '#ffb3c8');
  p.ell(108, 97 + bob, 4, 3, '#ffffff');
  // 肘甲铆钉
  p.ell(114, 104 + bob, 4, 4, '#ffd43b');
  p.px(113, 103, '#fff9db');
  // 右拳
  p.ellTone(122, 128 + bob, 12, 12, ['#ffb3c8', '#f6cfa0', '#e0ab77', '#b8814f']);
  // 脖子
  p.rect(60, 52 + bob, 24, 12, '#b8814f');
  p.rect(62, 54 + bob, 20, 8, '#e0ab77');
  // 头
  p.ellTone(72, 38 + bob, 25, 25, ['#ffe4c2', '#f6cfa0', '#e0ab77', '#b8814f']);
  // 头发（黑）
  p.ellTone(72, 20 + bob, 26, 14, ['#3a3a44', '#24242e', '#14141b', '#0a0a10']);
  p.poly([[48, 26 + bob], [54, 12 + bob], [64, 18 + bob], [72, 8 + bob], [80, 18 + bob], [90, 12 + bob], [96, 26 + bob], [72, 20 + bob]], '#24242e');
  // 王冠
  p.poly([[50, 16 + bob], [52, 0 + bob], [60, 9 + bob], [68, -2 + bob], [72, 6 + bob], [76, -2 + bob], [84, 9 + bob], [92, 0 + bob], [94, 16 + bob]], '#b8860b');
  p.poly([[52, 14 + bob], [54, 4 + bob], [61, 11 + bob], [68, 2 + bob], [72, 9 + bob], [76, 2 + bob], [83, 11 + bob], [90, 4 + bob], [92, 14 + bob]], '#ffd43b');
  p.ell(72, 10 + bob, 3, 3, '#ff006e');
  p.px(60, 10 + bob, '#fff9db');
  p.px(84, 10 + bob, '#fff9db');

  if (phase === 1) {
    // 白色面具
    p.roundRect(53, 28 + bob, 38, 24, 6, '#495057');
    p.roundRect(55, 30 + bob, 34, 20, 5, '#f1f3f5');
    p.rect(57, 32 + bob, 30, 4, '#ffffff');
    p.rect(60, 37 + bob, 9, 8, '#1a1a1a');
    p.rect(75, 37 + bob, 9, 8, '#1a1a1a');
    p.rect(62, 39 + bob, 4, 4, '#e03131');
    p.rect(77, 39 + bob, 4, 4, '#e03131');
    p.rect(66, 49 + bob, 12, 2, '#868e96');
    p.line(58, 46 + bob, 62, 49 + bob, '#adb5bd', 1);
    p.line(86, 46 + bob, 82, 49 + bob, '#adb5bd', 1);
  } else {
    // 真面目（凶相，发光红眼）
    p.line(56, 32 + bob, 68, 36 + bob, '#24242e', 3);
    p.line(88, 32 + bob, 76, 36 + bob, '#24242e', 3);
    p.ell(63, 40 + bob, 6, 5, '#1a1010');
    p.ell(81, 40 + bob, 6, 5, '#1a1010');
    p.ell(63, 40 + bob, 4, 3, '#ff006e');
    p.ell(81, 40 + bob, 4, 3, '#ff006e');
    p.px(62, 39 + bob, '#ffffff');
    p.px(80, 39 + bob, '#ffffff');
    // 鼻与怒嘴
    p.line(70, 44 + bob, 74, 46 + bob, '#b8814f', 2);
    p.line(62, 52 + bob, 70, 49 + bob, '#7a1a1a', 2);
    p.line(70, 49 + bob, 74, 49 + bob, '#7a1a1a', 2);
    p.line(74, 49 + bob, 82, 52 + bob, '#7a1a1a', 2);
    p.rect(64, 50 + bob, 16, 2, '#fff0f0');
  }
  p.outline(OUT);
  return p.c;
}


// ===== v1.5 小 BOSS：监工（监视 / 被人盯着）=====
function drawOverseer(phase) {
  const p = new Px(124, 148);
  const bob = phase === 2 ? 1 : 0;
  p.shadow(62, 140, 40, 8, 0.4);
  // 三脚支架
  p.line(62, 84 + bob, 34, 138, '#3b4252', 6);
  p.line(62, 84 + bob, 90, 138, '#3b4252', 6);
  p.line(62, 84 + bob, 62, 136, '#2b303c', 5);
  p.ell(34, 138, 6, 4, '#232833'); p.ell(90, 138, 6, 4, '#232833'); p.ell(62, 136, 6, 4, '#232833');
  // 机身（监控头）
  p.roundRect(24, 20 + bob, 76, 66, 12, '#2b303c');
  p.roundRect(27, 23 + bob, 70, 60, 10, phase === 2 ? '#3d4a63' : '#49546b');
  p.rect(30, 26 + bob, 64, 6, '#6b7a99');
  p.rect(30, 74 + bob, 64, 5, '#232833');
  // 大镜头眼
  p.ell(62, 50 + bob, 26, 24, '#12161f');
  p.ell(62, 50 + bob, 21, 19, phase === 2 ? '#7a1a1a' : '#1f3a5c');
  p.ell(62, 50 + bob, 14, 13, phase === 2 ? '#ff4d4d' : '#4dabf7');
  p.ell(62, 50 + bob, 8, 7, '#0d1018');
  p.ell(57, 45 + bob, 5, 4, '#ffffff');
  p.ell(66, 55 + bob, 2, 2, '#ffffff');
  // 镜头圈
  p.ell(62, 50 + bob, 25, 23, 'rgba(0,0,0,0)');
  p.line(38, 32 + bob, 48, 42 + bob, '#ffffff', 2);
  // 顶部扫描天线
  p.rect(58, 6 + bob, 8, 16, '#2b303c');
  p.rect(60, 4 + bob, 4, 6, phase === 2 ? '#ff4d4d' : '#ffd43b');
  p.rect(48, 10 + bob, 28, 5, '#3b4252');
  p.px(49, 11 + bob, phase === 2 ? '#ff8787' : '#4dabf7');
  p.px(75, 11 + bob, phase === 2 ? '#ff8787' : '#4dabf7');
  // 侧边小镜头（二阶段分裂）
  if (phase === 2) {
    p.ell(20, 42 + bob, 8, 8, '#2b303c'); p.ell(20, 42 + bob, 5, 5, '#ff4d4d'); p.ell(20, 42 + bob, 2, 2, '#0d1018');
    p.ell(104, 42 + bob, 8, 8, '#2b303c'); p.ell(104, 42 + bob, 5, 5, '#ff4d4d'); p.ell(104, 42 + bob, 2, 2, '#0d1018');
    // 裂纹
    p.line(38, 24 + bob, 50, 34 + bob, '#12161f', 2);
    p.line(86, 68 + bob, 74, 60 + bob, '#12161f', 2);
  } else {
    // 指示灯
    p.px(32, 34 + bob, '#51cf66'); p.px(36, 34 + bob, '#51cf66'); p.px(32, 38 + bob, '#ffd43b');
  }
  // 下方线缆
  p.line(46, 86 + bob, 40, 104 + bob, '#1c2028', 3);
  p.line(78, 86 + bob, 84, 100 + bob, '#1c2028', 3);
  p.outline(OUT);
  return p.c;
}

// ===== v1.5 小 BOSS：广播站（公开点名 / 公开处刑）=====
function drawBroadcast(phase) {
  const p = new Px(124, 148);
  const bob = phase === 2 ? 1 : 0;
  p.shadow(62, 140, 38, 8, 0.4);
  // 底座
  p.roundRect(38, 122, 48, 16, 4, '#3b2f2a');
  p.roundRect(42, 124, 40, 12, 3, '#5a463c');
  // 塔身
  p.roundRect(50, 66 + bob, 24, 58, 4, '#4a3a32');
  p.roundRect(52, 68 + bob, 20, 54, 3, '#6b5448');
  p.rect(54, 72 + bob, 16, 4, '#8a6e5e');
  // 喇叭口（大喇叭，朝右）
  p.poly([[62, 34 + bob], [104, 16 + bob], [112, 66 + bob], [62, 74 + bob]], '#2f3b54');
  p.poly([[64, 38 + bob], [101, 22 + bob], [107, 62 + bob], [64, 70 + bob]], '#49546b');
  p.ell(106, 41 + bob, 9, 25, '#1c2333');
  p.ell(106, 41 + bob, 5, 18, phase === 2 ? '#ff922b' : '#4dabf7');
  p.ell(106, 41 + bob, 2, 8, '#ffffff');
  // 喇叭口高光
  p.line(68, 40 + bob, 100, 26 + bob, '#7a8bb0', 2);
  // 左侧小喇叭
  p.poly([[48, 42 + bob], [22, 32 + bob], [18, 60 + bob], [48, 66 + bob]], '#2f3b54');
  p.poly([[47, 45 + bob], [25, 36 + bob], [22, 57 + bob], [47, 63 + bob]], '#49546b');
  p.ell(21, 46 + bob, 6, 14, '#1c2333');
  p.ell(21, 46 + bob, 3, 9, phase === 2 ? '#ff922b' : '#4dabf7');
  // 顶部天线 + 信号灯
  p.rect(60, 4 + bob, 4, 30, '#2b303c');
  p.rect(56, 22 + bob, 12, 4, '#3b4252');
  p.ell(62, 6 + bob, 5, 5, phase === 2 ? '#ff4d4d' : '#ffd43b');
  p.px(60, 4 + bob, '#ffffff');
  // 声波弧线
  const waveColor = phase === 2 ? '#ff922b' : '#74c0fc';
  p.line(116, 28 + bob, 122, 41 + bob, waveColor, 2);
  p.line(122, 41 + bob, 116, 54 + bob, waveColor, 2);
  if (phase === 2) {
    p.line(120, 22 + bob, 123, 41 + bob, waveColor, 2);
    p.line(123, 41 + bob, 120, 60 + bob, waveColor, 2);
    // 裂纹
    p.line(58, 84 + bob, 66, 96 + bob, '#1c1512', 2);
    p.line(66, 96 + bob, 60, 110 + bob, '#1c1512', 2);
  }
  // 指示灯
  for (let i = 0; i < 4; i++) {
    p.rect(56 + i * 4, 102 + bob, 3, 4, i < (phase === 2 ? 4 : 2) ? '#ffd43b' : '#2b303c');
  }
  p.outline(OUT);
  return p.c;
}

// ===== v2.0 六周目关卡 BOSS：一生分水岭（巨大的刀形剪影）=====
function drawDivide(phase) {
  const p = new Px(150, 150);
  const bob = phase === 2 ? 1 : 0;
  p.shadow(75, 142, 48, 8, 0.42);
  // 身后的门楣
  p.roundRect(20, 6, 110, 16, 4, '#1a1d26');
  p.roundRect(24, 8, 102, 8, 3, phase === 2 ? '#4a1a1a' : '#2f3647');
  // 披风 / 剪影身躯
  p.poly([[52, 54 + bob], [98, 54 + bob], [110, 140], [40, 140]], '#10131b');
  p.poly([[56, 58 + bob], [94, 58 + bob], [102, 134], [48, 134]], phase === 2 ? '#2a1014' : '#1c2330');
  // 兜帽头
  p.ell(75, 42 + bob, 20, 20, '#10131b');
  p.ell(75, 43 + bob, 15, 15, '#1c2330');
  // 发光眼
  const eye = phase === 2 ? '#ff4d4d' : '#e9ecef';
  p.rect(65, 41 + bob, 7, 4, eye); p.rect(79, 41 + bob, 7, 4, eye);
  p.px(66, 42 + bob, '#ffffff'); p.px(80, 42 + bob, '#ffffff');
  // 巨型刀（竖立在身前）
  p.poly([[106, 10 + bob], [118, 14 + bob], [112, 108 + bob], [104, 122 + bob], [98, 108 + bob]], '#232a38');
  p.poly([[108, 16 + bob], [115, 18 + bob], [110, 104 + bob], [104, 114 + bob], [101, 104 + bob]], '#8d99ae');
  p.line(110, 20 + bob, 106, 104 + bob, '#f8f9fa', 2);
  if (phase === 2) {
    p.line(108, 24 + bob, 112, 60 + bob, '#ff4d4d', 2);
    p.line(112, 60 + bob, 106, 96 + bob, '#ff4d4d', 2);
    // 第二把刀（横在身后）
    p.poly([[30, 96], [58, 92], [58, 100], [30, 104]], '#232a38');
    p.poly([[32, 97], [56, 94], [56, 98], [32, 101]], '#adb5bd');
  }
  // 刀柄
  p.rect(102, 120 + bob, 12, 16, '#3b2f2a');
  p.rect(98, 118 + bob, 20, 5, '#b8860b');
  // 刀气光晕
  p.line(116, 18 + bob, 120, 60 + bob, phase === 2 ? '#ff4d4d' : '#ffffff', 1);
  p.line(120, 60 + bob, 114, 106 + bob, phase === 2 ? '#ff4d4d' : '#ffffff', 1);
  p.outline(OUT);
  return p.c;
}

export function drawBossTextures() {
  const out = {};
  const pair = (key, fn) => {
    out[key] = fn(0);
    out[key + '_1'] = fn(1);
  };
  pair('boss_reader', drawReader);
  pair('boss_timer', drawTimer);
  pair('boss_chalkboard', drawChalkboard);
  pair('boss_ranking', drawRanking);
  pair('boss_bulletin', drawBulletin);
  pair('boss_tribunal', drawTribunal);
  pair('boss_zjw1', f => drawZJW(1, f));
  pair('boss_zjw2', f => drawZJW(2, f));
  // v1.5 / v2.0 新增
  pair('boss_overseer', f => drawOverseer(f + 1));
  pair('boss_overseer2', f => drawOverseer(2));
  pair('boss_broadcast', f => drawBroadcast(f + 1));
  pair('boss_broadcast2', f => drawBroadcast(2));
  pair('boss_divide', f => drawDivide(f + 1));
  pair('boss_divide2', f => drawDivide(2));
  return out;
}
