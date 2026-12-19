// 高精度像素画：房间背景（1280x720，按区域主题）
import { makeCanvas, prand } from './pixkit.js';

const THEMES = {
  C1A: { f1: '#343a46', f2: '#2a2f39', fHi: '#3f4654', fLo: '#1d2129', wall: '#262b35', wallHi: '#3b4352', wallLo: '#12151b', lamp: '#ffd43b', lampGlow: 'rgba(255,212,59,0.10)', deco: '#5c6880' },
  C1B: { f1: '#4a3a22', f2: '#3d301c', fHi: '#5c492c', fLo: '#2b2113', wall: '#3a2d1a', wallHi: '#544226', wallLo: '#1b140b', lamp: '#ffa94d', lampGlow: 'rgba(255,169,77,0.10)', deco: '#8a7048' },
  C2A: { f1: '#4a1e24', f2: '#3c171c', fHi: '#5e2830', fLo: '#2a0f13', wall: '#3a151b', wallHi: '#54212a', wallLo: '#1b080c', lamp: '#ff6b6b', lampGlow: 'rgba(255,107,107,0.10)', deco: '#96424f' },
  C2B: { f1: '#1b2748', f2: '#151f3a', fHi: '#24335c', fLo: '#0f1730', wall: '#182444', wallHi: '#263766', wallLo: '#0a1124', lamp: '#74c0fc', lampGlow: 'rgba(116,192,252,0.10)', deco: '#3f5a9c' },
  C3: { f1: '#2e2818', f2: '#241f12', fHi: '#3b3320', fLo: '#14110a', wall: '#221d10', wallHi: '#3a3220', wallLo: '#0d0b06', lamp: '#ff006e', lampGlow: 'rgba(255,0,110,0.10)', deco: '#6b5a3a' },
};

// 每个区域的第二套配色变体（v1.5 楼层主题变体）
const ALT_THEMES = {
  C1A: { f1: '#3a4048', f2: '#2e333c', fHi: '#474f5a', fLo: '#1f232b', wall: '#2b303a', wallHi: '#3f4858', wallLo: '#14171d', lamp: '#74c0fc', lampGlow: 'rgba(116,192,252,0.10)', deco: '#7c8aa6' },
  C1B: { f1: '#3d3a26', f2: '#32301f', fHi: '#4d4a30', fLo: '#221f13', wall: '#2e2b1a', wallHi: '#464226', wallLo: '#141209', lamp: '#ffd43b', lampGlow: 'rgba(255,212,59,0.10)', deco: '#8a8050' },
  C2A: { f1: '#3a2028', f2: '#2e1a20', fHi: '#4a2a34', fLo: '#200f14', wall: '#2e1820', wallHi: '#442430', wallLo: '#15090d', lamp: '#cc5de8', lampGlow: 'rgba(204,93,232,0.10)', deco: '#96424f' },
  C2B: { f1: '#182a3a', f2: '#122230', fHi: '#203a50', fLo: '#0c1824', wall: '#142433', wallHi: '#203a52', wallLo: '#08121c', lamp: '#63e6be', lampGlow: 'rgba(99,230,190,0.10)', deco: '#3f6a8c' },
  C3: { f1: '#2a2230', f2: '#201a26', fHi: '#362c3e', fLo: '#120e16', wall: '#1e1824', wallHi: '#342a40', wallLo: '#0a070d', lamp: '#ffd43b', lampGlow: 'rgba(255,212,59,0.10)', deco: '#6b5a7a' },
};

export function drawRoomBgHi(key, variant = 0) {
  const th = (variant && ALT_THEMES[key]) ? ALT_THEMES[key] : (THEMES[key] || THEMES.C1A);
  const { c, x } = makeCanvas(1280, 720);
  x.imageSmoothingEnabled = false;
  const rnd = prand(key.length * 977 + 13 + variant * 7919);

  // ---- 地板底色 ----
  x.fillStyle = th.fLo;
  x.fillRect(0, 0, 1280, 720);

  // ---- 32px 地砖（每块带倒角与颗粒） ----
  const T = 32;
  for (let ty = 0; ty < 720; ty += T) {
    for (let tx = 0; tx < 1280; tx += T) {
      const even = ((tx / T) + (ty / T)) % 2 === 0;
      const base = even ? th.f1 : th.f2;
      x.fillStyle = base;
      x.fillRect(tx + 1, ty + 1, T - 1, T - 1);
      // 左上高光边 / 右下暗边
      x.fillStyle = th.fHi;
      x.fillRect(tx + 1, ty + 1, T - 2, 1);
      x.fillRect(tx + 1, ty + 1, 1, T - 2);
      x.fillStyle = th.fLo;
      x.fillRect(tx + 1, ty + T - 2, T - 1, 1);
      x.fillRect(tx + T - 2, ty + 1, 1, T - 1);
      // 砖面颗粒
      const r = rnd();
      if (r < 0.35) {
        const gx = tx + 4 + Math.floor(rnd() * (T - 10));
        const gy = ty + 4 + Math.floor(rnd() * (T - 10));
        x.fillStyle = r < 0.15 ? th.fHi : th.fLo;
        x.fillRect(gx, gy, 2, 1);
        x.fillRect(gx + 3, gy + 4, 1, 2);
      }
      // 少量裂痕
      if (rnd() < 0.05) {
        const cx = tx + 8, cy = ty + 6;
        x.fillStyle = th.fLo;
        x.fillRect(cx, cy, 6, 1);
        x.fillRect(cx + 5, cy, 1, 5);
        x.fillRect(cx + 5, cy + 4, 4, 1);
        x.fillStyle = th.fHi;
        x.fillRect(cx, cy - 1, 4, 1);
      }
    }
  }

  // ---- 地面散落纸张 / 纸屑（高精度细节） ----
  for (let i = 0; i < 16; i++) {
    const dx = 70 + ((i * 197 + 53) % 1120);
    const dy = 80 + ((i * 151 + 37) % 560);
    x.fillStyle = 'rgba(0,0,0,0.25)';
    x.fillRect(dx + 1, dy + 1, 14, 16);
    x.fillStyle = 'rgba(240,242,246,0.16)';
    x.fillRect(dx, dy, 14, 16);
    x.fillStyle = 'rgba(255,255,255,0.12)';
    x.fillRect(dx, dy, 14, 2);
    x.fillStyle = 'rgba(0,0,0,0.18)';
    x.fillRect(dx + 2, dy + 4, 10, 1);
    x.fillRect(dx + 2, dy + 7, 8, 1);
    x.fillRect(dx + 2, dy + 10, 9, 1);
  }

  // ---- 墙面符号 / 涂鸦装饰 ----
  for (let i = 0; i < 10; i++) {
    const px0 = 130 + ((i * 241) % 1000);
    const py0 = 120 + ((i * 173) % 480);
    x.fillStyle = th.deco;
    x.globalAlpha = 0.22;
    x.fillRect(px0, py0, 3, 9);
    x.fillRect(px0 + 5, py0 - 3, 3, 12);
    x.fillRect(px0 + 10, py0 + 2, 3, 7);
    x.globalAlpha = 1;
  }

  // ---- 四边墙体（砖块纹理） ----
  const brick = (bx, by, bw, bh, vertical) => {
    for (let y = by; y < by + bh; y += 8) {
      const off = ((y - by) / 8) % 2 === 0 ? 0 : 12;
      for (let xx = bx - 24 + off; xx < bx + bw; xx += 24) {
        const x0 = Math.max(bx, xx);
        const x1 = Math.min(bx + bw, xx + 23);
        if (x1 <= x0) continue;
        const shade = rnd();
        x.fillStyle = shade < 0.25 ? th.wallHi : shade > 0.75 ? th.wallLo : th.wall;
        x.fillRect(x0, y, x1 - x0, 7);
        x.fillStyle = 'rgba(255,255,255,0.06)';
        x.fillRect(x0, y, x1 - x0, 1);
        x.fillStyle = 'rgba(0,0,0,0.35)';
        x.fillRect(x0, y + 7, x1 - x0, 1);
      }
    }
  };
  // 上墙 30px + 内侧高光边
  brick(0, 0, 1280, 30);
  // 下墙
  brick(0, 690, 1280, 30);
  // 左墙
  brick(0, 30, 30, 660);
  // 右墙（留门洞）
  brick(1250, 30, 30, 302);
  brick(1250, 418, 30, 272);

  // 墙内沿描边
  x.fillStyle = 'rgba(0,0,0,0.55)';
  x.fillRect(30, 30, 1220, 3);
  x.fillRect(30, 687, 1220, 3);
  x.fillRect(30, 30, 3, 660);
  x.fillRect(1247, 30, 3, 660);
  x.fillStyle = 'rgba(255,255,255,0.10)';
  x.fillRect(30, 33, 1220, 1);
  x.fillRect(30, 30, 1, 660);
  x.fillStyle = 'rgba(0,0,0,0.35)';
  x.fillRect(30, 33, 1, 660);
  x.fillRect(1249, 30, 1, 660);

  // 壁灯（上墙 4 盏）
  [140, 420, 860, 1140].forEach(lx => {
    // 光晕
    const g = x.createRadialGradient(lx, 30, 4, lx, 30, 90);
    g.addColorStop(0, th.lampGlow);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(lx - 90, 10, 180, 140);
    // 灯体
    x.fillStyle = '#0e1018';
    x.fillRect(lx - 9, 12, 18, 16);
    x.fillStyle = th.lamp;
    x.fillRect(lx - 7, 14, 14, 10);
    x.fillStyle = 'rgba(255,255,255,0.75)';
    x.fillRect(lx - 5, 15, 4, 4);
    x.fillStyle = 'rgba(0,0,0,0.3)';
    x.fillRect(lx - 7, 22, 14, 2);
  });

  // 左侧墙灯
  [220, 500].forEach(ly => {
    const g = x.createRadialGradient(30, ly, 4, 30, ly, 80);
    g.addColorStop(0, th.lampGlow);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(10, ly - 80, 130, 160);
    x.fillStyle = '#0e1018';
    x.fillRect(10, ly - 8, 14, 16);
    x.fillStyle = th.lamp;
    x.fillRect(12, ly - 6, 10, 12);
    x.fillStyle = 'rgba(255,255,255,0.75)';
    x.fillRect(13, ly - 4, 3, 4);
  });

  // ---- 右侧门洞（深色门框） ----
  x.fillStyle = '#05060a';
  x.fillRect(1250, 302, 30, 116);
  x.fillStyle = 'rgba(255,255,255,0.14)';
  x.fillRect(1250, 302, 3, 116);
  x.fillStyle = 'rgba(255,255,255,0.08)';
  x.fillRect(1250, 302, 30, 2);
  x.fillRect(1250, 416, 30, 2);

  // 四角立柱装饰
  [[30, 30], [1250, 30], [30, 690], [1250, 690]].forEach(([cx, cy]) => {
    x.fillStyle = th.wallLo;
    x.fillRect(cx - (cx > 640 ? 14 : 0), cy - (cy > 360 ? 14 : 0), 14, 14);
    x.fillStyle = th.wallHi;
    x.fillRect(cx - (cx > 640 ? 12 : 0), cy - (cy > 360 ? 12 : 0), 10, 10);
  });

  // 暗角
  const vg = x.createRadialGradient(640, 360, 280, 640, 360, 780);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(0.75, 'rgba(0,0,0,0.22)');
  vg.addColorStop(1, 'rgba(0,0,0,0.6)');
  x.fillStyle = vg;
  x.fillRect(0, 0, 1280, 720);

  return c;
}
