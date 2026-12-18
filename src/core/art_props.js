// 高精度像素画：道具图标 / 子弹 / 特效 / 宝箱 / 门
import { Px } from './pixkit.js';

const OUT = '#0e1018';

// ================= 道具（32x32） =================
function itemBase() {
  const p = new Px(32, 32);
  return p;
}

function drawItemHi(kind) {
  const p = itemBase();
  p.shadow(16, 29, 11, 3, 0.35);
  switch (kind) {
    case 'ink_bottle': {
      // 玻璃墨水瓶
      p.roundRect(9, 12, 14, 15, 3, '#18202e');
      p.roundRect(10, 13, 12, 13, 2, '#2b3a52');
      p.rect(11, 15, 10, 10, '#1b3a6b');
      p.rect(12, 16, 8, 8, '#27509c');
      p.rect(13, 17, 5, 5, '#3a6fd0');
      p.rect(14, 18, 2, 2, '#8ab4ff');
      p.rect(11, 13, 2, 11, 'rgba(255,255,255,0.25)');
      // 瓶颈与软木塞
      p.rect(13, 7, 6, 6, '#2b3a52');
      p.rect(12, 5, 8, 4, '#8b5a2b');
      p.rect(13, 5, 6, 2, '#b87a3f');
      p.rect(13, 10, 6, 2, '#5c7aa8');
      // 标签
      p.rect(12, 19, 8, 5, '#f1f3f5');
      p.rect(13, 20, 6, 1, '#495057');
      p.rect(13, 22, 4, 1, '#868e96');
      p.outline(OUT);
      break;
    }
    case 'red_pen': {
      // 红笔（斜放）
      p.poly([[20, 4], [25, 9], [12, 24], [8, 26], [9, 22]], '#6e1414');
      p.poly([[19, 5], [23, 9], [11, 23], [9, 24], [10, 21]], '#e03131');
      p.line(20, 7, 11, 20, '#ff8787', 1);
      p.poly([[20, 4], [25, 9], [23, 11], [18, 6]], '#a32525');
      p.line(21, 6, 23, 8, '#ffd0d0', 1);
      // 笔尖
      p.poly([[9, 23], [12, 23], [8, 28]], '#f8f9fa');
      p.px(9, 26, '#e03131');
      // 笔夹
      p.line(23, 8, 21, 12, '#ffd43b', 1);
      p.px(21, 12, '#ffd43b');
      p.outline(OUT);
      break;
    }
    case 'draft_paper': {
      // 草稿纸
      p.poly([[7, 5], [24, 4], [26, 26], [8, 27]], '#adb5bd');
      p.poly([[8, 5], [23, 5], [25, 25], [9, 26]], '#f8f9fa');
      p.poly([[23, 5], [23, 10], [19, 8]], '#dee2e6');
      // 横线
      for (let i = 0; i < 4; i++) {
        p.line(11, 10 + i * 4, 21 - (i === 3 ? 4 : 0), 10 + i * 4, '#ced4da', 1);
      }
      // 红笔批注
      p.line(13, 14, 19, 18, '#e03131', 1);
      p.line(19, 14, 13, 18, '#e03131', 1);
      p.outline(OUT);
      break;
    }
    case 'eraser': {
      // 橡皮擦
      p.roundRect(6, 12, 20, 12, 3, '#1a1d26');
      p.roundRect(7, 13, 18, 10, 2, '#ffb3c8');
      p.rect(7, 13, 18, 4, '#f783ac');
      p.rect(7, 19, 18, 4, '#f8f9fa');
      p.rect(9, 20, 14, 2, '#dee2e6');
      p.rect(8, 14, 6, 2, '#ffd0de');
      // 高光
      p.line(9, 15, 12, 15, '#ffffff', 1);
      p.outline(OUT);
      break;
    }
    case 'stamp': {
      // 印章
      p.roundRect(8, 21, 16, 6, 2, '#6e1414');
      p.roundRect(9, 22, 14, 4, 2, '#e03131');
      p.rect(10, 23, 12, 1, '#ff8787');
      p.roundRect(12, 12, 8, 10, 2, '#5f3dc4');
      p.rect(13, 13, 6, 8, '#845ef7');
      p.rect(14, 14, 2, 6, '#b197fc');
      // 手柄
      p.ellTone(16, 8, 6, 5, ['#b197fc', '#845ef7', '#5f3dc4', '#3b2a8a']);
      p.rect(12, 11, 8, 2, '#3b2a8a');
      p.outline(OUT);
      break;
    }
    case 'shredded_paper': {
      // 碎纸片
      p.poly([[6, 8], [10, 6], [12, 24], [8, 26]], '#e9ecef');
      p.poly([[11, 4], [15, 5], [16, 26], [12, 25]], '#f8f9fa');
      p.poly([[16, 8], [20, 7], [21, 24], [17, 25]], '#ced4da');
      p.poly([[21, 6], [25, 8], [24, 23], [20, 22]], '#e9ecef');
      p.line(8, 11, 9, 15, '#adb5bd', 1);
      p.line(13, 9, 14, 13, '#adb5bd', 1);
      p.line(18, 12, 19, 16, '#adb5bd', 1);
      p.line(22, 10, 23, 14, '#adb5bd', 1);
      p.outline(OUT);
      break;
    }
    case 'paperclip': {
      // 回形针
      p.line(11, 7, 21, 7, '#495057', 3);
      p.line(21, 7, 21, 23, '#495057', 3);
      p.line(21, 23, 11, 23, '#495057', 3);
      p.line(11, 23, 11, 11, '#495057', 3);
      p.line(11, 11, 18, 11, '#495057', 3);
      p.line(18, 11, 18, 19, '#495057', 3);
      p.line(18, 19, 14, 19, '#495057', 3);
      // 金属高光
      p.line(10, 6, 20, 6, '#dee2e6', 1);
      p.line(20, 8, 20, 21, '#adb5bd', 1);
      p.line(12, 22, 19, 22, '#ced4da', 1);
      p.outline(OUT);
      break;
    }
    case 'paperweight': {
      // 压纸石
      p.poly([[7, 15], [16, 9], [26, 13], [25, 24], [10, 26], [6, 21]], '#495057');
      p.poly([[8, 15], [16, 10], [24, 14], [23, 22], [11, 24], [7, 20]], '#868e96');
      p.poly([[8, 15], [16, 10], [24, 14], [16, 18]], '#adb5bd');
      p.poly([[9, 16], [16, 12], [22, 15], [16, 17]], '#ced4da');
      p.line(12, 20, 16, 19, '#6c757d', 1);
      p.line(17, 21, 21, 20, '#6c757d', 1);
      p.outline(OUT);
      break;
    }
    case 'fountain_pen': {
      // 钢笔
      p.poly([[20, 3], [26, 8], [13, 25], [8, 27], [9, 22]], '#1b2a4a');
      p.poly([[19, 4], [24, 8], [12, 23], [10, 24], [11, 21]], '#2f4f8a');
      p.line(20, 7, 12, 19, '#74c0fc', 1);
      p.poly([[8, 22], [12, 24], [7, 29]], '#ffd43b');
      p.px(9, 26, '#fff3bf');
      p.rect(21, 4, 4, 4, '#b8860b');
      p.px(22, 5, '#ffe066');
      p.outline(OUT);
      break;
    }
    case 'highlighter': {
      // 荧光笔
      p.poly([[8, 20], [16, 4], [25, 8], [17, 24]], '#e6b800');
      p.poly([[10, 20], [17, 6], [23, 9], [16, 22]], '#ffd43b');
      p.poly([[8, 20], [17, 24], [15, 28], [6, 24]], '#495057');
      p.rect(17, 5, 8, 5, '#ff922b');
      p.line(13, 13, 20, 16, '#fff3bf', 2);
      p.outline(OUT);
      break;
    }
    case 'sand_timer': {
      // 沙漏
      p.rect(8, 4, 16, 3, '#8a5a2b');
      p.rect(8, 25, 16, 3, '#8a5a2b');
      p.rect(10, 6, 2, 20, '#b8860b');
      p.rect(20, 6, 2, 20, '#b8860b');
      p.poly([[12, 7], [20, 7], [16, 15]], '#a5d8ff');
      p.poly([[12, 25], [20, 25], [16, 17]], '#ffd43b');
      p.poly([[14, 9], [18, 9], [16, 14]], '#e9ecef');
      p.rect(15, 15, 2, 4, '#ffa94d');
      p.ell(16, 23, 3, 2, '#ffd43b');
      p.outline(OUT);
      break;
    }
    case 'correction_tape': {
      // 涂改带
      p.roundRect(5, 10, 22, 16, 4, '#495057');
      p.roundRect(6, 11, 20, 14, 3, '#dee2e6');
      p.ell(13, 18, 5, 5, '#adb5bd');
      p.ell(13, 18, 3, 3, '#ffffff');
      p.poly([[25, 14], [30, 16], [30, 20], [25, 21]], '#f8f9fa');
      p.line(26, 16, 30, 17, '#ced4da', 1);
      p.rect(8, 13, 3, 2, '#ffffff');
      p.outline(OUT);
      break;
    }
    case 'sticky_note': {
      // 便利贴
      p.poly([[7, 6], [25, 5], [26, 23], [21, 27], [8, 26]], '#b08a00');
      p.poly([[8, 7], [24, 6], [25, 22], [20, 26], [9, 25]], '#ffe066');
      p.poly([[20, 26], [25, 22], [24, 18]], '#ffd43b');
      p.line(11, 11, 21, 10, '#8a6a00', 1);
      p.line(11, 15, 21, 14, '#8a6a00', 1);
      p.line(11, 19, 17, 18, '#8a6a00', 1);
      p.ell(16, 7, 2, 2, '#e03131');
      p.outline(OUT);
      break;
    }
    case 'stapler': {
      // 订书机
      p.poly([[5, 22], [27, 12], [28, 16], [8, 27]], '#495057');
      p.poly([[6, 18], [25, 9], [27, 13], [8, 23]], '#adb5bd');
      p.rect(7, 24, 22, 3, '#212529');
      p.rect(22, 15, 4, 3, '#e03131');
      p.line(10, 19, 22, 13, '#dee2e6', 1);
      p.outline(OUT);
      break;
    }
    case 'compass': {
      // 圆规
      p.line(16, 4, 8, 27, '#adb5bd', 3);
      p.line(16, 4, 24, 27, '#868e96', 3);
      p.line(16, 4, 8, 27, '#dee2e6', 1);
      p.ell(16, 5, 4, 4, '#495057');
      p.ell(16, 5, 2, 2, '#ffd43b');
      p.poly([[8, 25], [6, 30], [10, 28]], '#ffd43b');
      p.rect(18, 20, 6, 2, '#ffd43b');
      p.poly([[24, 26], [26, 30], [22, 28]], '#e03131');
      p.outline(OUT);
      break;
    }
    case 'notebook': {
      // 笔记本
      p.roundRect(7, 5, 18, 23, 2, '#4a2f15');
      p.roundRect(8, 6, 16, 21, 2, '#8a5a2b');
      p.rect(9, 7, 3, 19, '#5c3a1a');
      p.rect(13, 9, 9, 2, '#f1f3f5');
      p.rect(13, 13, 9, 2, '#f1f3f5');
      p.rect(13, 17, 6, 2, '#f1f3f5');
      p.rect(22, 7, 3, 9, '#e03131');
      for (let i = 0; i < 3; i++) p.px(9, 9 + i * 6, '#adb5bd');
      p.outline(OUT);
      break;
    }
    case 'battery': {
      // 电池
      p.roundRect(10, 8, 12, 20, 2, '#2b303c');
      p.roundRect(11, 9, 10, 18, 2, '#51cf66');
      p.rect(13, 5, 6, 4, '#adb5bd');
      p.poly([[18, 11], [13, 18], [16, 18], [14, 24], [20, 16], [17, 16]], '#fff3bf');
      p.line(13, 11, 13, 23, '#a9e34b', 1);
      p.outline(OUT);
      break;
    }
    case 'alarm_clock': {
      // 闹钟
      p.ell(9, 8, 5, 4, '#e03131'); p.ell(23, 8, 5, 4, '#e03131');
      p.rect(14, 2, 4, 4, '#495057');
      p.ellTone(16, 17, 11, 11, ['#f8f9fa', '#dee2e6', '#adb5bd', '#6c757d']);
      p.ell(16, 17, 8, 8, '#fff3bf');
      p.line(16, 17, 16, 11, '#212529', 2);
      p.line(16, 17, 21, 19, '#e03131', 2);
      p.ell(16, 17, 1, 1, '#212529');
      p.rect(9, 28, 4, 2, '#495057'); p.rect(19, 28, 4, 2, '#495057');
      p.outline(OUT);
      break;
    }
    case 'faith':
    default: {
      // 信念（金色光芒十字）
      p.line(16, 3, 16, 28, '#ffd43b', 4);
      p.line(6, 15, 26, 15, '#ffd43b', 4);
      p.line(16, 5, 16, 26, '#fff3bf', 2);
      p.line(8, 15, 24, 15, '#fff3bf', 2);
      p.ellTone(16, 15, 6, 6, ['#ffffff', '#fff3bf', '#ffd43b', '#e67700']);
      // 光芒
      p.line(7, 6, 10, 9, '#ffe066', 1);
      p.line(25, 6, 22, 9, '#ffe066', 1);
      p.line(7, 24, 10, 21, '#ffe066', 1);
      p.line(25, 24, 22, 21, '#ffe066', 1);
      p.outline(OUT);
      break;
    }
  }
  return p.c;
}

// ================= 子弹 / 特效 =================
function drawOrb(size, tones, ring) {
  const p = new Px(size, size);
  const c = size / 2;
  p.ell(c, c, c - 1, c - 1, ring);
  p.ellTone(c, c, c - 2, c - 2, tones);
  p.ell(c - c * 0.25, c - c * 0.25, c * 0.3, c * 0.3, tones[0]);
  p.rect(c - 1, c - 1, 2, 2, '#ffffff');
  // 十字星芒
  p.rect(c - 1, 0, 2, 2, ring);
  p.rect(c - 1, size - 2, 2, 2, ring);
  p.rect(0, c - 1, 2, 2, ring);
  p.rect(size - 2, c - 1, 2, 2, ring);
  return p.c;
}

function drawBulletPaper() {
  const p = new Px(20, 14);
  p.poly([[2, 3], [17, 2], [18, 11], [3, 12]], '#adb5bd');
  p.poly([[3, 3], [16, 3], [17, 10], [4, 11]], '#f8f9fa');
  p.line(5, 6, 13, 5, '#ced4da', 1);
  p.line(5, 8, 11, 8, '#ced4da', 1);
  p.outline(OUT);
  return p.c;
}

function drawStapleHi() {
  const p = new Px(22, 12);
  p.rect(4, 5, 14, 3, '#495057');
  p.rect(4, 4, 14, 2, '#ced4da');
  p.rect(3, 2, 3, 6, '#495057');
  p.rect(3, 2, 2, 5, '#dee2e6');
  p.rect(16, 2, 3, 6, '#495057');
  p.rect(16, 2, 2, 5, '#dee2e6');
  p.rect(4, 7, 14, 1, '#212529');
  p.outline(OUT);
  return p.c;
}

function drawCrossHi() {
  const p = new Px(20, 20);
  p.line(5, 4, 15, 15, '#7a1717', 5);
  p.line(15, 4, 5, 15, '#7a1717', 5);
  p.line(5, 4, 14, 14, '#e03131', 3);
  p.line(15, 4, 6, 14, '#e03131', 3);
  p.line(5, 4, 11, 10, '#ff8787', 1);
  p.line(15, 4, 9, 10, '#ff8787', 1);
  p.outline(OUT);
  return p.c;
}

function drawSparkHi() {
  const p = new Px(16, 16);
  p.rect(7, 0, 2, 16, '#ffd43b');
  p.rect(0, 7, 16, 2, '#ffd43b');
  p.rect(5, 5, 6, 6, '#fff3bf');
  p.rect(6, 6, 4, 4, '#ffffff');
  p.rect(2, 2, 3, 3, '#fff3bf');
  p.rect(11, 11, 3, 3, '#fff3bf');
  p.rect(11, 2, 3, 3, '#fff3bf');
  p.rect(2, 11, 3, 3, '#fff3bf');
  return p.c;
}

function drawMuzzleHi() {
  const p = new Px(32, 24);
  p.poly([[2, 12], [14, 8], [26, 2], [20, 10], [30, 12], [20, 14], [26, 22], [14, 16]], '#ffd43b');
  p.poly([[4, 12], [14, 10], [22, 6], [17, 11], [25, 12], [17, 13], [22, 18], [14, 14]], '#fff3bf');
  p.ell(9, 12, 4, 3, '#ffffff');
  return p.c;
}

function drawHitHi() {
  const p = new Px(28, 28);
  p.ell(14, 14, 13, 13, 'rgba(255,212,59,0.35)');
  p.line(14, 2, 14, 26, '#ffd43b', 2);
  p.line(2, 14, 26, 14, '#ffd43b', 2);
  p.line(5, 5, 23, 23, '#ffd43b', 2);
  p.line(23, 5, 5, 23, '#ffd43b', 2);
  p.ell(14, 14, 6, 6, '#fff3bf');
  p.ell(14, 14, 3, 3, '#ffffff');
  return p.c;
}

function drawShardHi() {
  const p = new Px(10, 10);
  p.poly([[1, 3], [8, 1], [9, 7], [3, 9]], '#f8f9fa');
  p.line(2, 4, 7, 2, '#ffffff', 1);
  p.line(3, 8, 8, 7, '#ced4da', 1);
  p.outline(OUT);
  return p.c;
}

// ================= 宝箱（36x32） =================
function drawChestHi() {
  const p = new Px(36, 32);
  p.shadow(18, 29, 14, 3, 0.4);
  // 箱体
  p.roundRect(5, 14, 26, 14, 2, '#2e1c0c');
  p.roundRect(6, 15, 24, 12, 2, '#8b5a2b');
  p.rect(7, 16, 22, 3, '#b87a3f');
  p.rect(7, 23, 22, 4, '#5c3a1a');
  for (let x = 9; x < 28; x += 6) p.line(x, 17, x, 26, '#6e4520', 1);
  // 箱盖
  p.roundRect(4, 7, 28, 9, 3, '#2e1c0c');
  p.roundRect(5, 8, 26, 7, 3, '#a06a34');
  p.rect(7, 9, 22, 2, '#c98a4b');
  p.rect(6, 13, 24, 2, '#6e4520');
  // 金边与锁
  p.rect(15, 7, 6, 21, '#b8860b');
  p.rect(16, 7, 4, 21, '#ffd43b');
  p.rect(16, 8, 2, 19, '#ffe27a');
  p.rect(16, 16, 4, 5, '#b8860b');
  p.rect(17, 17, 2, 3, '#fff3bf');
  p.rect(16, 24, 4, 2, '#b8860b');
  // 边角铆钉
  p.px(7, 10, '#ffd43b'); p.px(28, 10, '#ffd43b');
  p.px(7, 25, '#ffd43b'); p.px(28, 25, '#ffd43b');
  p.outline(OUT);
  return p.c;
}

// 宝箱开启帧（盖子掀开 + 金光）
function drawChestOpenHi() {
  const p = new Px(36, 32);
  p.shadow(18, 29, 14, 3, 0.4);
  // 箱体
  p.roundRect(5, 14, 26, 14, 2, '#2e1c0c');
  p.roundRect(6, 15, 24, 12, 2, '#8b5a2b');
  p.rect(7, 16, 22, 3, '#b87a3f');
  p.rect(7, 23, 22, 4, '#5c3a1a');
  for (let x = 9; x < 28; x += 6) p.line(x, 17, x, 26, '#6e4520', 1);
  // 箱内金光
  p.rect(8, 12, 20, 5, '#ffd43b');
  p.rect(10, 12, 16, 3, '#fff3bf');
  p.rect(14, 11, 8, 3, '#ffffff');
  // 掀起的盖子（向后翻）
  p.poly([[4, 10], [32, 10], [28, 2], [8, 2]], '#2e1c0c');
  p.poly([[5, 9], [31, 9], [27, 3], [9, 3]], '#a06a34');
  p.rect(8, 4, 20, 2, '#c98a4b');
  p.rect(15, 3, 6, 7, '#b8860b');
  p.rect(16, 3, 4, 7, '#ffd43b');
  // 锁
  p.rect(16, 16, 4, 5, '#b8860b');
  p.rect(17, 17, 2, 3, '#fff3bf');
  // 金边铆钉
  p.px(7, 10, '#ffd43b'); p.px(28, 10, '#ffd43b');
  p.px(7, 25, '#ffd43b'); p.px(28, 25, '#ffd43b');
  p.outline(OUT);
  return p.c;
}

// ================= 门（40x96） =================
function drawDoorHi(open) {
  const p = new Px(40, 96);
  // 门框
  p.roundRect(2, 2, 36, 92, 5, '#0e1018');
  p.roundRect(4, 4, 32, 88, 4, open ? '#163a24' : '#3a1216');
  if (open) {
    // 绿色能量门
    p.roundRect(7, 8, 26, 80, 3, '#1f7a3f');
    p.roundRect(10, 12, 20, 72, 2, '#3fbf5f');
    p.roundRect(13, 18, 14, 60, 2, '#8ce99a');
    p.roundRect(16, 26, 8, 44, 2, '#e6ffed');
    // 向上的光粒
    p.rect(15, 22, 2, 2, '#ffffff');
    p.rect(23, 40, 2, 2, '#ffffff');
    p.rect(17, 58, 2, 2, '#ffffff');
    p.rect(22, 68, 1, 2, '#ffffff');
    // 边框
    p.rect(4, 4, 32, 3, '#51cf66');
    p.rect(4, 89, 32, 3, '#2b8a3e');
  } else {
    // 红色封锁门（带铆钉与锁）
    p.roundRect(7, 8, 26, 80, 3, '#2a0b0f');
    p.roundRect(9, 10, 22, 76, 2, '#4a161c');
    for (let y = 14; y < 84; y += 12) {
      p.rect(10, y, 20, 2, '#7a2530');
      p.rect(10, y + 2, 20, 1, '#2a0b0f');
      p.px(12, y - 2, '#b0525c');
      p.px(27, y - 2, '#b0525c');
    }
    // 锁
    p.roundRect(14, 40, 12, 12, 2, '#b8860b');
    p.roundRect(15, 41, 10, 10, 2, '#ffd43b');
    p.rect(19, 43, 2, 5, '#7a5a00');
    p.rect(18, 47, 4, 2, '#7a5a00');
    // 锁梁
    p.roundRect(16, 34, 8, 8, 3, '#868e96');
    p.roundRect(18, 36, 4, 5, 2, '#2a0b0f');
    // 边框
    p.rect(4, 4, 32, 3, '#ff6b6b');
    p.rect(4, 89, 32, 3, '#a32525');
  }
  p.outline(OUT);
  return p.c;
}

function drawBladeHi() {
  const p = new Px(30, 14);
  p.poly([[2, 7], [20, 2], [29, 7], [20, 12]], '#2b303c');
  p.poly([[4, 7], [20, 4], [26, 7], [20, 10]], '#f8f9fa');
  p.line(6, 7, 24, 7, '#ffffff', 1);
  p.px(26, 7, '#74c0fc');
  p.outline(OUT);
  return p.c;
}

function drawCommaHi() {
  const p = new Px(16, 16);
  p.ell(8, 6, 5, 5, '#d9480f');
  p.ell(8, 6, 4, 4, '#ff922b');
  p.poly([[10, 9], [12, 10], [8, 15], [6, 14]], '#d9480f');
  p.px(6, 4, '#fff4e6');
  p.outline(OUT);
  return p.c;
}

export function drawPropTextures() {
  const out = {};
  ['ink_bottle', 'red_pen', 'draft_paper', 'eraser', 'stamp', 'shredded_paper', 'paperclip', 'paperweight',
    'fountain_pen', 'highlighter', 'sand_timer', 'correction_tape', 'sticky_note', 'stapler', 'compass',
    'notebook', 'battery', 'alarm_clock', 'faith'].forEach(k => {
    out['item_' + k] = drawItemHi(k);
  });
  out.bullet_player = drawOrb(22, ['#fff9db', '#ffe066', '#ffd43b', '#e67700'], '#ffd43b88');
  out.bullet_enemy = drawOrb(16, ['#ffd0d0', '#ff6b6b', '#e03131', '#7a1717'], '#e0313188');
  out.bullet_ink = drawOrb(18, ['#e5dbff', '#b197fc', '#7048e8', '#3b2a8a'], '#7048e888');
  out.bullet_boss = drawOrb(20, ['#ffdeeb', '#ff8fab', '#f06595', '#a61e4d'], '#f0659588');
  out.bullet_paper = drawBulletPaper();
  out.bullet_staple = drawStapleHi();
  out.bullet_cross = drawCrossHi();
  // v1.5 新增子弹外观
  out.bullet_heavy = drawOrb(26, ['#f3d9ff', '#d0bfff', '#9775fa', '#5f3dc4'], '#9775fa88');
  out.bullet_homing = drawOrb(16, ['#e3fafc', '#99e9f2', '#22b8cf', '#0b7285'], '#22b8cf88');
  out.bullet_bomb = drawOrb(20, ['#fff4e6', '#ffc078', '#ff922b', '#d9480f'], '#ff922b88');
  out.bullet_blade = drawBladeHi();
  out.bullet_punct_comma = drawCommaHi();
  out.bullet_punct_period = drawOrb(14, ['#fff4e6', '#ffc078', '#f08c00', '#b45309'], '#f08c0088');
  out.p_spark = drawSparkHi();
  out.fx_muzzle = drawMuzzleHi();
  out.fx_hit = drawHitHi();
  out.fx_shard = drawShardHi();
  out.chest = drawChestHi();
  out.chest_open = drawChestOpenHi();
  out.door_open = drawDoorHi(true);
  out.door_closed = drawDoorHi(false);
  return out;
}
