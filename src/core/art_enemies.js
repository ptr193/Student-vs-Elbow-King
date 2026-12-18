// 高精度像素画：8 种怪物（待机 / 攻击帧）
import { Px } from './pixkit.js';

const OUT = '#0e1018';

function eyes(p, cx, cy, gap, w, h, white, pupil, hi = '#ffffff') {
  p.rect(cx - gap / 2 - w, cy, w, h, white);
  p.rect(cx + gap / 2, cy, w, h, white);
  p.rect(cx - gap / 2 - w + 1, cy + 1, w - 2, h - 1, pupil);
  p.rect(cx + gap / 2 + 1, cy + 1, w - 2, h - 1, pupil);
  p.px(cx - gap / 2 - w + 1, cy + 1, hi);
  p.px(cx + gap / 2 + 1, cy + 1, hi);
}

// ===== 纸片人 =====
function drawPaperling(frame) {
  const p = new Px(72, 72);
  const sway = frame === 1 ? 3 : 0;
  const atk = frame === 2;
  p.shadow(36, 64, 20, 5, 0.32);
  // 纸身（略弯的纸片）
  p.poly([[20 + sway, 10], [52 + sway, 8], [56 + sway, 58], [18 + sway, 60]], '#adb5bd');
  p.poly([[20 + sway, 10], [51 + sway, 9], [54 + sway, 56], [19 + sway, 58]], '#f8f9fa');
  // 折角
  p.poly([[52 + sway, 8], [52 + sway, 18], [44 + sway, 10]], '#dee2e6');
  p.line(52 + sway, 8, 44 + sway, 10, '#adb5bd', 1);
  // 纸纹横线
  for (let i = 0; i < 4; i++) {
    p.line(24 + sway, 18 + i * 9, 46 + sway - (i === 3 ? 8 : 0), 17 + i * 9, '#ced4da', 1);
  }
  // 墨渍
  p.ell(30 + sway, 46, 4, 3, '#495057');
  p.ell(44 + sway, 50, 3, 2, '#495057');
  p.px(28 + sway, 44, '#868e96');
  // 表情
  if (atk) {
    // 攻击：红眼 + 咧嘴
    p.rect(25 + sway, 26, 8, 7, '#ffffff');
    p.rect(39 + sway, 26, 8, 7, '#ffffff');
    p.rect(27 + sway, 27, 4, 5, '#e03131');
    p.rect(41 + sway, 27, 4, 5, '#e03131');
    p.rect(28 + sway, 28, 2, 2, '#ffd0d0');
    p.rect(42 + sway, 28, 2, 2, '#ffd0d0');
    p.line(28 + sway, 39, 36 + sway, 43, '#212529', 2);
    p.line(36 + sway, 43, 44 + sway, 39, '#212529', 2);
  } else {
    eyes(p, 36 + sway, 27, 14, 7, 6, '#ffffff', '#221a14');
    p.rect(31 + sway, 38, 10, 2, '#212529');
    p.px(30 + sway, 37, '#212529');
    p.px(41 + sway, 37, '#212529');
  }
  // 泪滴墨迹
  p.rect(24 + sway, 36, 2, 3, '#868e96');
  p.outline(OUT);
  return p.c;
}

// ===== 红叉兵 =====
function drawRedmarker(frame) {
  const p = new Px(64, 76);
  const atk = frame === 2;
  p.shadow(32, 68, 19, 5, 0.4);
  // 腿
  p.roundRect(22, 58, 8, 9, 2, '#2a0b0f');
  p.roundRect(34, 58, 8, 9, 2, '#2a0b0f');
  p.rect(20, 64, 11, 4, '#1a1d26');
  p.rect(33, 64, 11, 4, '#1a1d26');
  // 身体（红色马克笔）
  p.roundRect(14, 24, 36, 38, 8, '#5c1010');
  p.roundRect(15, 25, 34, 36, 7, '#c92a2a');
  p.rect(17, 27, 30, 5, '#ff6b6b');
  p.rect(17, 52, 30, 6, '#8f1d1d');
  // 白色胸带与红叉
  p.rect(16, 36, 32, 12, '#f8f9fa');
  p.line(20, 39, 32, 46, '#c92a2a', 3);
  p.line(32, 39, 20, 46, '#c92a2a', 3);
  p.line(33, 39, 45, 46, '#c92a2a', 3);
  p.line(45, 39, 33, 46, '#c92a2a', 3);
  // 头（笔帽）
  p.roundRect(18, 6, 28, 22, 6, '#3a0d0d');
  p.roundRect(19, 7, 26, 20, 5, '#e03131');
  p.rect(21, 9, 22, 4, '#ff8787');
  p.rect(21, 22, 22, 3, '#a32525');
  // 眼睛
  eyes(p, 32, 14, 10, 7, 6, '#ffffff', '#1a1010');
  // 眉毛
  p.line(23, 12, 29, 14, '#3a0d0d', 2);
  p.line(41, 12, 35, 14, '#3a0d0d', 2);
  // 手臂与印章
  if (atk) {
    p.line(48, 34, 58, 26, '#8f1d1d', 7);
    p.line(48, 34, 58, 26, '#e03131', 5);
    p.roundRect(54, 16, 9, 12, 2, '#3a0d0d');
    p.roundRect(55, 17, 7, 10, 2, '#ffd43b');
    p.rect(57, 21, 3, 2, '#b8860b');
  } else {
    p.line(14, 34, 8, 44, '#8f1d1d', 7);
    p.line(14, 34, 8, 44, '#c92a2a', 5);
    p.ell(8, 46, 4, 4, '#f6cfa0');
    p.line(50, 34, 56, 44, '#8f1d1d', 7);
    p.line(50, 34, 56, 44, '#e03131', 5);
    p.ell(57, 46, 4, 4, '#f6cfa0');
  }
  p.outline(OUT);
  return p.c;
}

// ===== 墨滴 =====
function drawInkdrop(frame) {
  const p = new Px(56, 56);
  const sq = frame === 1 ? 1 : 0;
  p.shadow(28, 50, 15, 4, 0.35);
  // 墨滴主体（水滴形）
  p.ellTone(28, 32 - sq, 18 + sq, 17 - sq, ['#5c5c74', '#3a3a4a', '#24242e', '#14141b']);
  p.poly([[28, 6 + sq], [40, 26], [16, 26]], '#24242e');
  p.poly([[28, 8 + sq], [37, 25], [19, 25]], '#3a3a4a');
  // 高光
  p.ell(20, 22, 5, 7, '#6c6c88');
  p.ell(19, 20, 2, 3, '#a0a0bc');
  p.px(18, 19, '#ffffff');
  // 眼睛
  const ey = 30 - sq;
  p.ell(21, ey, 4, 5, '#ff6b6b');
  p.ell(35, ey, 4, 5, '#ff6b6b');
  p.ell(21, ey, 2, 3, '#7a1717');
  p.ell(35, ey, 2, 3, '#7a1717');
  p.px(20, ey - 2, '#ffffff');
  p.px(34, ey - 2, '#ffffff');
  if (frame === 2) {
    // 攻击：溅射墨点
    p.ell(12, 40, 3, 3, '#24242e');
    p.ell(45, 38, 4, 3, '#24242e');
    p.ell(40, 47, 2, 2, '#3a3a4a');
  }
  p.outline(OUT);
  return p.c;
}

// ===== 纸飞机 =====
function drawPaperplane(frame) {
  const p = new Px(72, 56);
  const tilt = frame === 1 ? 2 : 0;
  const atk = frame === 2;
  p.shadow(34, 46, 20, 4, 0.28);
  // 机翼（朝右）
  p.poly([[6, 30 + tilt], [62, 10 + tilt], [46, 34 + tilt], [30, 42 + tilt]], '#adb5bd');
  p.poly([[8, 30 + tilt], [60, 12 + tilt], [45, 32 + tilt], [31, 39 + tilt]], '#f8f9fa');
  // 折痕
  p.poly([[30, 24 + tilt], [60, 12 + tilt], [45, 32 + tilt]], '#e9ecef');
  p.line(30, 24 + tilt, 46, 32 + tilt, '#ced4da', 1);
  p.line(12, 30 + tilt, 44, 20 + tilt, '#dee2e6', 1);
  p.line(32, 39 + tilt, 46, 32 + tilt, '#868e96', 1);
  // 机头
  p.poly([[56, 11 + tilt], [64, 12 + tilt], [60, 16 + tilt]], '#ffffff');
  // 尾翼
  p.poly([[6, 30 + tilt], [18, 34 + tilt], [10, 42 + tilt]], '#dee2e6');
  // 表情
  if (atk) {
    p.rect(40, 20 + tilt, 6, 5, '#ffffff');
    p.rect(42, 21 + tilt, 3, 3, '#e03131');
    p.line(34, 26 + tilt, 40, 24 + tilt, '#495057', 1);
  } else {
    p.rect(40, 20 + tilt, 5, 4, '#ffffff');
    p.rect(42, 21 + tilt, 2, 2, '#221a14');
    p.rect(48, 19 + tilt, 4, 4, '#ffffff');
    p.rect(50, 20 + tilt, 2, 2, '#221a14');
  }
  p.outline(OUT);
  return p.c;
}

// ===== 铃铛手 =====
function drawBellringer(frame) {
  const p = new Px(68, 76);
  const shake = frame === 1 ? 2 : 0;
  const atk = frame === 2;
  p.shadow(34, 68, 19, 5, 0.4);
  // 手柄
  p.roundRect(28 + shake, 4, 12, 12, 4, '#7a1717');
  p.roundRect(29 + shake, 5, 10, 10, 3, '#e03131');
  p.rect(31 + shake, 7, 6, 3, '#ff8787');
  // 铃体
  p.ellTone(34 + shake, 40, 24, 24, ['#fff3bf', '#ffe066', '#ffd43b', '#e67700', '#a85d00']);
  p.roundRect(12 + shake, 44, 44, 14, 6, '#e67700');
  p.roundRect(14 + shake, 44, 40, 11, 5, '#ffd43b');
  p.rect(16 + shake, 46, 36, 3, '#fff3bf');
  p.rect(12 + shake, 55, 44, 3, '#8a4b00');
  // 铃口
  p.ell(34 + shake, 60, 17, 5, '#8a4b00');
  p.ell(34 + shake, 59, 14, 3, '#2a1800');
  // 铃舌
  p.ell(34 + shake, 63, 5, 4, '#8a4b00');
  p.ell(33 + shake, 62, 3, 2, '#ffd43b');
  // 高光
  p.ell(22 + shake, 32, 5, 9, '#fffbe6');
  p.rect(19 + shake, 27, 2, 6, '#ffffff');
  // 表情
  if (atk) {
    p.rect(22 + shake, 36, 8, 7, '#ffffff');
    p.rect(38 + shake, 36, 8, 7, '#ffffff');
    p.rect(24 + shake, 37, 4, 5, '#e03131');
    p.rect(40 + shake, 37, 4, 5, '#e03131');
    // 声波
    p.line(56, 26, 62, 20, '#fff3bf', 2);
    p.line(58, 34, 66, 32, '#fff3bf', 2);
    p.line(56, 42, 62, 46, '#fff3bf', 2);
  } else {
    p.rect(22 + shake, 36, 7, 6, '#4a3500');
    p.rect(38 + shake, 36, 7, 6, '#4a3500');
    p.rect(24 + shake, 37, 3, 3, '#ffe066');
    p.rect(40 + shake, 37, 3, 3, '#ffe066');
    p.line(26 + shake, 46, 42 + shake, 46, '#8a4b00', 2);
  }
  p.outline(OUT);
  return p.c;
}

// ===== 堆积体 =====
function drawStackpile(frame) {
  const p = new Px(80, 80);
  const wob = frame === 1 ? 2 : 0;
  const atk = frame === 2;
  p.shadow(40, 72, 26, 6, 0.4);
  // 四层纸堆
  const layers = [
    { x: 10, y: 54, w: 60, h: 14, c: '#495057', hi: '#868e96' },
    { x: 14, y: 40 + wob, w: 52, h: 14, c: '#6c757d', hi: '#adb5bd' },
    { x: 20, y: 26 + wob * 2, w: 42, h: 14, c: '#868e96', hi: '#ced4da' },
    { x: 26, y: 12 + wob * 2, w: 30, h: 14, c: '#adb5bd', hi: '#e9ecef' },
  ];
  layers.forEach((l, i) => {
    p.roundRect(l.x - 1, l.y - 1, l.w + 2, l.h + 2, 3, OUT);
    p.roundRect(l.x, l.y, l.w, l.h, 2, l.c);
    p.rect(l.x + 1, l.y + 1, l.w - 2, 3, l.hi);
    p.rect(l.x + 2, l.y + l.h - 3, l.w - 4, 2, 'rgba(0,0,0,0.3)');
    // 纸页线
    for (let x = l.x + 6; x < l.x + l.w - 4; x += 8) {
      p.line(x, l.y + 4, x + 2, l.y + l.h - 4, 'rgba(0,0,0,0.18)', 1);
    }
  });
  // 眼睛（最上层）
  if (atk) {
    p.rect(31, 16, 7, 6, '#ffffff');
    p.rect(42, 16, 7, 6, '#ffffff');
    p.rect(33, 17, 4, 4, '#e03131');
    p.rect(44, 17, 4, 4, '#e03131');
  } else {
    p.rect(31, 16, 7, 6, '#1a1a1a');
    p.rect(42, 16, 7, 6, '#1a1a1a');
    p.px(32, 17, '#ffffff');
    p.px(43, 17, '#ffffff');
    p.line(34, 24, 44, 24, '#495057', 1);
  }
  p.outline(OUT);
  return p.c;
}

// ===== 回声 =====
function drawEcho(frame) {
  const p = new Px(64, 84);
  const atk = frame === 2;
  const glow = frame === 1;
  p.shadow(32, 78, 17, 5, 0.25);
  // 身体（半透明紫蓝人形）
  p.roundRect(22, 46, 20, 26, 6, '#3b3f8c');
  p.roundRect(23, 47, 18, 24, 5, '#5f5fd0');
  p.rect(25, 49, 14, 4, '#8b8bf0');
  p.rect(25, 66, 14, 4, '#3b3f8c');
  // 腿
  p.roundRect(23, 70, 7, 10, 2, '#2b2f6b');
  p.roundRect(34, 70, 7, 10, 2, '#2b2f6b');
  // 手臂
  if (atk) {
    p.line(42, 52, 56, 42, '#2b2f6b', 8);
    p.line(42, 52, 56, 42, '#7a7af0', 6);
    p.line(56, 42, 60, 36, '#d0bfff', 2);
  } else {
    p.line(22, 52, 12, 64, '#2b2f6b', 8);
    p.line(22, 52, 12, 64, '#5f5fd0', 6);
    p.line(42, 52, 52, 64, '#2b2f6b', 8);
    p.line(42, 52, 52, 64, '#5f5fd0', 6);
  }
  // 头
  p.ellTone(32, 30, 15, 16, ['#c5c8ff', '#9a9ef5', '#6f73d8', '#3b3f8c']);
  // 兜帽/阴影
  p.ellTone(32, 20, 15, 10, ['#5f5fd0', '#4347a8', '#2b2f6b', '#1a1b33']);
  // 眼睛（发白光）
  p.rect(24, 28, 7, 5, '#ffffff');
  p.rect(35, 28, 7, 5, '#ffffff');
  p.rect(26, 29, 3, 3, '#5f5fd0');
  p.rect(37, 29, 3, 3, '#5f5fd0');
  if (glow) {
    p.line(24, 28, 31, 28, '#d0bfff', 1);
    p.line(35, 28, 42, 28, '#d0bfff', 1);
  }
  // 镜面碎片
  p.poly([[48, 18], [56, 14], [58, 24], [50, 26]], '#d0bfff');
  p.line(50, 19, 55, 17, '#ffffff', 1);
  p.outline(OUT);
  return p.c;
}

// ===== 批改者 =====
function drawCorrector(frame) {
  const p = new Px(72, 88);
  const atk = frame === 2;
  p.shadow(36, 80, 21, 5, 0.4);
  // 长袍
  p.roundRect(18, 42, 36, 36, 8, '#3a0d0d');
  p.roundRect(19, 43, 34, 34, 7, '#c92a2a');
  p.rect(21, 45, 30, 5, '#ff6b6b');
  p.rect(21, 70, 30, 5, '#8f1d1d');
  // 衣襟与纽扣
  p.poly([[36, 45], [42, 45], [39, 74], [36, 74]], '#8f1d1d');
  for (let y = 52; y < 70; y += 7) p.rect(34, y, 3, 3, '#ffd43b');
  // 头
  p.rect(31, 36, 10, 8, '#b8814f');
  p.ellTone(36, 24, 13, 14, ['#ffe4c2', '#f6cfa0', '#e0ab77', '#b8814f']);
  // 头发（背头）
  p.ellTone(36, 15, 14, 8, ['#4a3a2e', '#2e231b', '#1c1510', '#0f0b08']);
  p.poly([[22, 18], [26, 8], [36, 11], [46, 8], [50, 18], [36, 14]], '#2e231b');
  // 眼镜
  p.roundRect(24, 20, 10, 8, 2, '#212529');
  p.roundRect(38, 20, 10, 8, 2, '#212529');
  p.rect(25, 21, 8, 6, '#ffffff');
  p.rect(39, 21, 8, 6, '#ffffff');
  p.rect(27, 23, 3, 3, '#c92a2a');
  p.rect(41, 23, 3, 3, '#c92a2a');
  p.line(34, 24, 38, 24, '#212529', 2);
  // 嘴
  p.line(31, 32, 41, 32, '#7a4a3a', 2);
  // 红笔
  if (atk) {
    p.line(50, 46, 64, 22, '#8f1d1d', 7);
    p.line(50, 46, 64, 22, '#e03131', 5);
    p.poly([[62, 22], [68, 12], [64, 24]], '#fff0f0');
    p.px(65, 18, '#e03131');
  } else {
    p.line(50, 46, 58, 58, '#8f1d1d', 7);
    p.line(50, 46, 58, 58, '#e03131', 5);
    p.poly([[56, 58], [62, 62], [58, 66]], '#fff0f0');
  }
  // 手臂
  p.roundRect(46, 46, 9, 16, 4, '#a32525');
  p.roundRect(17, 46, 9, 16, 4, '#a32525');
  p.outline(OUT);
  return p.c;
}

export function drawEnemyTextures() {
  const out = {};
  const set = (id, fn) => {
    out['enemy_' + id] = fn(0);
    out['enemy_' + id + '_1'] = fn(1);
    out['enemy_' + id + '_atk'] = fn(2);
  };
  set('paperling', drawPaperling);
  set('redmarker', drawRedmarker);
  set('inkdrop', drawInkdrop);
  set('paperplane', drawPaperplane);
  set('bellringer', drawBellringer);
  set('stackpile', drawStackpile);
  set('echo', drawEcho);
  set('corrector', drawCorrector);
  return out;
}
