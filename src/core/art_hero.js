// 高精度像素画：主角（80x112，多帧动画）与 NPC
import { Px } from './pixkit.js';

const OUT = '#0e1018';

const SKIN = ['#ffe4c2', '#f6cfa0', '#e0ab77', '#b8814f'];
const HAIR = ['#4a3a2e', '#2e231b', '#1c1510', '#0f0b08'];
const JACKET = ['#50638f', '#3a4b70', '#2a3854', '#1a2338'];
const PANTS = ['#3c4864', '#2c364e', '#1e2538', '#121624'];
const BOOT = ['#343b4d', '#232836', '#151822'];
const SCARF = ['#ff7a6e', '#e6453f', '#b52c2c', '#7a1717'];
const GUN = ['#9aa6bd', '#5d6880', '#3a4357', '#1d2230'];
const BELT = ['#6b5330', '#4a3820', '#2e2213'];
const GOLD = ['#ffe27a', '#ffd43b', '#b8860b'];

function limb(p, x0, y0, x1, y1, tones, thick = 6) {
  p.line(x0, y0, x1, y1, tones[3], thick + 1);
  p.line(x0, y0, x1, y1, tones[1], thick);
  p.line(x0 - 1, y0 - 1, x1 - 1, y1 - 1, tones[0], 2);
  p.line(x0, y0 + 2, x1, y1 + 2, tones[2], 2);
}

function drawLeg(p, hipX, footX, lift, front) {
  const hipY = 76;
  const footY = 102 - lift;
  const kneeX = Math.round((hipX + footX) / 2 + (front ? 2 : -1));
  const kneeY = 88 - Math.round(lift * 0.6);
  const t = front ? PANTS : [PANTS[1], PANTS[2], PANTS[3], '#0d111c'];
  // 裤腿
  p.line(hipX, hipY, kneeX, kneeY, t[3], 9);
  p.line(hipX, hipY, kneeX, kneeY, t[1], 8);
  p.line(hipX - 1, hipY, kneeX - 1, kneeY, t[0], 2);
  p.line(kneeX, kneeY, footX, footY - 4, t[3], 8);
  p.line(kneeX, kneeY, footX, footY - 4, t[1], 7);
  p.line(kneeX - 1, kneeY, footX - 1, footY - 6, t[0], 2);
  // 裤脚褶皱
  p.line(kneeX + 1, kneeY + 5, footX + 1, footY - 8, t[2], 2);
  // 靴子
  const bx = footX - 5, by = footY - 5;
  p.roundRect(bx, by, 14, 9, 3, BOOT[2]);
  p.roundRect(bx + 1, by, 12, 5, 2, BOOT[0]);
  p.rect(bx + 2, by + 1, 8, 2, BOOT[1]);
  p.rect(bx, by + 7, 14, 2, '#0b0d14');
  p.rect(bx + 1, by + 7, 11, 1, BOOT[1]);
  // 鞋带
  p.px(bx + 8, by + 2, '#c9d1e0');
  p.px(bx + 10, by + 3, '#c9d1e0');
}

function drawArm(p, sx, sy, hx, hy, front) {
  const t = front ? JACKET : [JACKET[1], JACKET[2], JACKET[3], '#0d1220'];
  limb(p, sx, sy, hx, hy, t, 7);
  // 袖口
  p.line(hx - 2, hy - 2, hx + 2, hy + 2, JACKET[3], 2);
  // 手
  p.ell(hx + 1, hy + 2, 3.5, 3.5, SKIN[3]);
  p.ell(hx + 1, hy + 2, 3, 3, SKIN[2]);
  p.ell(hx + 1, hy + 1, 2, 2, SKIN[1]);
  p.px(hx, hy + 1, SKIN[0]);
}

function drawGun(p, gx, gy, recoil, flash) {
  const x = gx - recoil;
  // 握把
  p.poly([[x, gy], [x + 6, gy], [x + 4, gy + 9], [x - 2, gy + 8]], GUN[3]);
  p.poly([[x + 1, gy + 1], [x + 5, gy + 1], [x + 3, gy + 8], [x - 1, gy + 7]], GUN[2]);
  // 扳机护圈
  p.line(x + 4, gy + 6, x + 8, gy + 6, GUN[3], 1);
  // 套筒
  p.roundRect(x - 2, gy - 7, 22, 8, 2, GUN[3]);
  p.roundRect(x - 1, gy - 7, 20, 6, 2, GUN[1]);
  p.rect(x, gy - 7, 18, 2, GUN[0]);
  p.rect(x + 2, gy - 5, 12, 1, GUN[2]);
  // 准星与枪口
  p.rect(x + 17, gy - 8, 3, 2, GUN[2]);
  p.rect(x + 19, gy - 6, 3, 4, GUN[3]);
  p.rect(x + 20, gy - 5, 2, 2, '#0a0c12');
  p.px(x + 3, gy - 4, GOLD[1]);
  if (flash > 0) {
    // 枪口火焰
    const fx = x + 23, fy = gy - 4;
    p.poly([[fx, fy - 2], [fx + 6 + flash * 2, fy - 5], [fx + 4, fy], [fx + 9 + flash * 2, fy + 1], [fx + 5, fy + 3], [fx + 6, fy + 6], [fx, fy + 3]], '#ffd43b');
    p.poly([[fx, fy - 1], [fx + 4 + flash * 2, fy - 2], [fx + 3, fy + 1], [fx + 5, fy + 2], [fx, fy + 2]], '#fff9db');
    p.rect(fx, fy - 1, 2, 2, '#ffffff');
  }
}

// opts: { bob, stride, armSwing, scarf, attack(0..2), flash }
export function drawHeroFrame(opts = {}) {
  const p = new Px(80, 112);
  const { bob = 0, stride = 0, armSwing = 0, scarf = 0, attack = 0, flash = 0, hurt = false } = opts;
  const by = bob; // 身体上下浮动
  p.shadow(40, 106, 23, 5, 0.42);

  // ---- 后侧手臂（左臂）----
  const backHandX = 27 - armSwing * 2;
  const backHandY = 64 + by + Math.abs(armSwing) * 2;
  drawArm(p, 31, 55 + by, backHandX, backHandY, false);

  // ---- 双腿 ----
  const frontFootX = 45 + stride * 5;
  const backFootX = 34 - stride * 5;
  const liftF = stride > 0 ? Math.round(stride * 4) : 0;
  const liftB = stride < 0 ? Math.round(-stride * 4) : 0;
  drawLeg(p, 33, backFootX, liftB, false);
  drawLeg(p, 46, frontFootX, liftF, true);

  // ---- 躯干（外套）----
  // 外套主体
  p.roundRect(26, 48 + by, 28, 32, 6, JACKET[3]);
  p.roundRect(27, 49 + by, 26, 30, 5, JACKET[1]);
  p.rect(28, 51 + by, 24, 3, JACKET[0]);
  p.rect(28, 72 + by, 24, 4, JACKET[2]);
  // 内衬与拉链
  p.poly([[40, 51 + by], [45, 51 + by], [43, 74 + by], [40, 74 + by]], '#1b2233');
  p.poly([[40, 51 + by], [42, 51 + by], [41, 74 + by], [40, 74 + by]], '#2b3550');
  for (let y = 54; y < 73; y += 4) p.px(41, y + by, '#9fb0d0');
  // 衣领
  p.poly([[29, 48 + by], [38, 50 + by], [36, 55 + by], [27, 52 + by]], JACKET[0]);
  p.poly([[51, 48 + by], [42, 50 + by], [44, 55 + by], [53, 52 + by]], JACKET[1]);
  // 胸前口袋与褶皱
  p.rect(30, 60 + by, 7, 6, JACKET[2]);
  p.rect(30, 60 + by, 7, 1, JACKET[0]);
  p.rect(31, 62 + by, 5, 1, JACKET[3]);
  p.line(47, 57 + by, 49, 66 + by, JACKET[2], 1);
  p.line(32, 68 + by, 35, 70 + by, JACKET[2], 1);
  // 腰带
  p.rect(27, 73 + by, 26, 4, BELT[2]);
  p.rect(27, 73 + by, 26, 2, BELT[0]);
  p.rect(38, 72 + by, 6, 6, GOLD[2]);
  p.rect(39, 73 + by, 4, 4, GOLD[1]);
  p.rect(40, 74 + by, 2, 2, GOLD[2]);

  // ---- 头部 ----
  const hy = by;
  // 脖子
  p.rect(35, 43 + hy, 10, 6, SKIN[3]);
  p.rect(36, 43 + hy, 8, 4, SKIN[2]);
  // 耳朵
  p.ell(27, 31 + hy, 3, 4, SKIN[2]);
  p.ell(53, 31 + hy, 3, 4, SKIN[2]);
  p.px(27, 31 + hy, SKIN[3]);
  // 脸
  p.ellTone(40, 29 + hy, 14, 15, SKIN);
  // 下巴阴影
  p.rect(33, 41 + hy, 14, 2, SKIN[2]);
  // 眼睛
  const eyeY = 29 + hy;
  if (hurt) {
    // 受击：紧闭双眼 + 咬牙
    p.line(33, eyeY + 1, 37, eyeY + 3, '#221a14', 2);
    p.line(37, eyeY + 1, 33, eyeY + 3, '#221a14', 2);
    p.line(45, eyeY + 1, 49, eyeY + 3, '#221a14', 2);
    p.line(49, eyeY + 1, 45, eyeY + 3, '#221a14', 2);
    p.line(33, eyeY - 2, 38, eyeY - 1, HAIR[1], 2);
    p.line(44, eyeY - 1, 49, eyeY - 2, HAIR[1], 2);
    p.rect(37, eyeY + 8, 8, 3, '#7a2a2a');
    p.rect(38, eyeY + 8, 6, 1, '#ffffff');
    p.px(41, eyeY + 5, SKIN[3]);
    // 汗滴
    p.rect(53, eyeY - 4, 2, 4, '#a5d8ff');
    p.px(53, eyeY - 5, '#d0ebff');
  } else {
    p.rect(33, eyeY, 5, 4, '#ffffff');
    p.rect(45, eyeY, 5, 4, '#ffffff');
    p.rect(35, eyeY, 3, 4, '#221a14');
    p.rect(47, eyeY, 3, 4, '#221a14');
    p.px(35, eyeY, '#ffffff');
    p.px(47, eyeY, '#ffffff');
    p.rect(33, eyeY + 4, 5, 1, SKIN[3]);
    p.rect(45, eyeY + 4, 5, 1, SKIN[3]);
    // 眉毛（坚定）
    p.line(32, eyeY - 2, 38, eyeY - 3, HAIR[1], 2);
    p.line(44, eyeY - 3, 50, eyeY - 2, HAIR[1], 2);
    // 鼻子与嘴
    p.px(41, eyeY + 5, SKIN[3]);
    p.rect(37, eyeY + 9, 7, 1, '#7a4a3a');
    p.px(36, eyeY + 8, '#7a4a3a');
    p.px(44, eyeY + 8, '#7a4a3a');
    // 腮红
    p.rect(31, eyeY + 6, 3, 1, 'rgba(224,120,100,0.35)');
    p.rect(48, eyeY + 6, 3, 1, 'rgba(224,120,100,0.35)');
  }

  // ---- 头发（凌乱短发）----
  p.ellTone(40, 19 + hy, 16, 11, HAIR);
  p.poly([[24, 22 + hy], [26, 12 + hy], [31, 16 + hy], [34, 8 + hy], [39, 14 + hy], [43, 7 + hy], [47, 14 + hy], [52, 10 + hy], [55, 22 + hy]], HAIR[1]);
  p.poly([[26, 14 + hy], [32, 9 + hy], [36, 15 + hy], [40, 8 + hy], [45, 15 + hy], [50, 11 + hy], [54, 20 + hy], [52, 24 + hy], [28, 24 + hy]], HAIR[2]);
  // 发丝高光
  p.line(31, 14 + hy, 35, 12 + hy, HAIR[0], 1);
  p.line(40, 11 + hy, 44, 12 + hy, HAIR[0], 1);
  p.line(48, 15 + hy, 51, 17 + hy, HAIR[0], 1);
  // 刘海
  p.poly([[29, 24 + hy], [33, 18 + hy], [35, 25 + hy], [38, 19 + hy], [40, 25 + hy], [44, 18 + hy], [46, 25 + hy], [50, 20 + hy], [52, 27 + hy], [30, 27 + hy]], HAIR[1]);
  p.line(33, 21 + hy, 34, 24 + hy, HAIR[0], 1);
  p.line(43, 20 + hy, 44, 24 + hy, HAIR[0], 1);

  // ---- 围巾（红，飘动）----
  const sw = Math.sin(scarf) * 3;
  const sw2 = Math.sin(scarf + 1.2) * 4;
  // 飘带（向左后方）
  p.poly([[28, 46 + hy], [22, 45 + hy + sw], [12, 50 + hy + sw2], [6, 48 + hy + sw2 * 0.6], [7, 54 + hy + sw2 * 0.6], [14, 56 + hy + sw2], [23, 51 + hy + sw], [29, 52 + hy]], SCARF[1]);
  p.poly([[28, 47 + hy], [22, 46 + hy + sw], [13, 51 + hy + sw2], [8, 50 + hy + sw2 * 0.6], [9, 53 + hy + sw2 * 0.6], [15, 54 + hy + sw2], [23, 50 + hy + sw], [29, 50 + hy]], SCARF[0]);
  p.line(22, 48 + hy + sw, 14, 52 + hy + sw2, SCARF[2], 1);
  p.line(26, 50 + hy, 20, 51 + hy + sw, SCARF[2], 1);
  // 围巾主体
  p.roundRect(27, 43 + hy, 26, 10, 4, SCARF[2]);
  p.roundRect(28, 43 + hy, 24, 8, 4, SCARF[1]);
  p.rect(29, 44 + hy, 22, 3, SCARF[0]);
  p.line(30, 48 + hy, 36, 50 + hy, SCARF[2], 1);
  p.line(42, 47 + hy, 50, 48 + hy, SCARF[2], 1);
  p.line(32, 50 + hy, 40, 51 + hy, SCARF[3], 1);
  // 围巾结
  p.roundRect(46, 48 + hy, 7, 7, 3, SCARF[2]);
  p.rect(47, 49 + hy, 5, 3, SCARF[0]);
  p.rect(48, 52 + hy, 3, 2, SCARF[3]);

  // ---- 前侧手臂 + 枪 ----
  const atk = attack > 0;
  const sx = 49, sy = 55 + by;
  let hx, hy2;
  if (atk) {
    const rec = attack === 2 ? 3 : 0; // 后坐力
    hx = 59 - rec;
    hy2 = 58 + by;
  } else {
    hx = 54 + armSwing * 2;
    hy2 = 64 + by - Math.abs(armSwing);
  }
  drawArm(p, sx, sy, hx, hy2, true);
  if (atk) {
    drawGun(p, hx + 2, hy2 + 1, attack === 2 ? 3 : 0, flash);
  } else {
    drawGun(p, hx + 1, hy2 + 1, 0, 0);
  }

  // 像素描边
  p.outline(OUT, true);
  return p.c;
}

export function drawHeroFrames() {
  const frames = {};
  // 待机 2 帧（呼吸 + 围巾飘动）
  frames.player_idle_0 = drawHeroFrame({ bob: 0, scarf: 0.2 });
  frames.player_idle_1 = drawHeroFrame({ bob: 1, scarf: 1.6 });
  // 行走 4 帧
  frames.player_walk_0 = drawHeroFrame({ bob: 0, stride: 0.9, armSwing: -1, scarf: 0.4 });
  frames.player_walk_1 = drawHeroFrame({ bob: 1, stride: 0.35, armSwing: -0.4, scarf: 1.4 });
  frames.player_walk_2 = drawHeroFrame({ bob: 0, stride: -0.9, armSwing: 1, scarf: 2.4 });
  frames.player_walk_3 = drawHeroFrame({ bob: 1, stride: -0.35, armSwing: 0.4, scarf: 3.2 });
  // 攻击 3 帧（抬枪 → 开火 → 后坐）
  frames.player_attack_0 = drawHeroFrame({ bob: 0, attack: 1, scarf: 0.6, flash: 0.2 });
  frames.player_attack_1 = drawHeroFrame({ bob: 0, attack: 1, scarf: 0.8, flash: 1 });
  frames.player_attack_2 = drawHeroFrame({ bob: 0, attack: 2, scarf: 1.0, flash: 0 });
  // 受击帧
  frames.player_hurt = drawHeroFrame({ bob: 1, scarf: 2.6, hurt: true });
  // 兼容旧键
  frames.player = frames.player_idle_0;
  frames.player_0 = frames.player_idle_0;
  frames.player_1 = frames.player_walk_1;
  return frames;
}

// NPC 高精度像素立绘（64x88），按配色区分角色
export function drawNpcHi(color) {
  const p = new Px(64, 88);
  p.shadow(32, 83, 18, 4, 0.4);
  // 长袍
  p.roundRect(18, 36, 28, 44, 7, '#10131c');
  p.roundRect(19, 37, 26, 42, 6, color);
  p.rect(21, 39, 22, 3, 'rgba(255,255,255,0.35)');
  p.rect(21, 74, 22, 4, 'rgba(0,0,0,0.35)');
  // 衣襟
  p.poly([[32, 39], [38, 39], [35, 70], [32, 70]], 'rgba(0,0,0,0.28)');
  p.rect(21, 58, 22, 2, 'rgba(0,0,0,0.25)');
  // 手臂（拢在袖中）
  p.roundRect(16, 46, 8, 18, 3, 'rgba(0,0,0,0.28)');
  p.roundRect(40, 46, 8, 18, 3, 'rgba(255,255,255,0.12)');
  // 头
  p.rect(28, 32, 8, 6, '#d9a878');
  p.ellTone(32, 22, 11, 12, ['#ffe4c2', '#f6cfa0', '#e0ab77', '#b8814f']);
  // 头发
  p.ellTone(32, 14, 12, 8, ['#4a3a2e', '#2e231b', '#1c1510', '#0f0b08']);
  p.poly([[21, 18], [23, 9], [28, 13], [33, 7], [38, 13], [42, 10], [43, 19], [32, 15]], '#2e231b');
  // 眼睛
  p.rect(26, 22, 4, 3, '#ffffff');
  p.rect(34, 22, 4, 3, '#ffffff');
  p.rect(28, 22, 2, 3, '#221a14');
  p.rect(36, 22, 2, 3, '#221a14');
  p.rect(26, 25, 4, 1, '#b8814f');
  p.rect(34, 25, 4, 1, '#b8814f');
  // 嘴
  p.rect(30, 29, 4, 1, '#7a4a3a');
  // 描边
  p.outline(OUT, true);
  return p.c;
}
