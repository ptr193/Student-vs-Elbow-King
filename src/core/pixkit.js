// 高精度像素画绘制工具：以整数像素为单位绘制形状、分色阶明暗与像素描边
const _probe = { c: document.createElement('canvas'), x: null };
_probe.c.width = _probe.c.height = 1;
_probe.x = _probe.c.getContext('2d', { willReadFrequently: true });

export function rgbOf(color) {
  _probe.x.clearRect(0, 0, 1, 1);
  _probe.x.fillStyle = color;
  _probe.x.fillRect(0, 0, 1, 1);
  const d = _probe.x.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2], d[3]];
}

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.imageSmoothingEnabled = false;
  return { c, x };
}

export class Px {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    const { c, x } = makeCanvas(w, h);
    this.c = c;
    this.x = x;
  }

  rect(x, y, w, h, color) {
    this.x.fillStyle = color;
    this.x.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  px(x, y, color) {
    this.x.fillStyle = color;
    this.x.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  // 实心椭圆（整数扫描线，硬边缘）
  ell(cx, cy, rx, ry, color) {
    this.x.fillStyle = color;
    const y0 = Math.floor(cy - ry);
    const y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      const dy = (y + 0.5 - cy) / ry;
      if (Math.abs(dy) >= 1) continue;
      const hw = rx * Math.sqrt(1 - dy * dy);
      const a = Math.round(cx - hw);
      const b = Math.round(cx + hw);
      if (b > a) this.x.fillRect(a, y, b - a, 1);
    }
  }

  // 多色阶明暗椭圆：tones 为从亮到暗的颜色数组，光源默认来自左上方
  ellTone(cx, cy, rx, ry, tones, lx = -0.55, ly = -0.83) {
    const n = tones.length;
    const y0 = Math.floor(cy - ry);
    const y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      const dy = (y + 0.5 - cy) / ry;
      if (Math.abs(dy) >= 1) continue;
      const hw = rx * Math.sqrt(1 - dy * dy);
      const a = Math.round(cx - hw);
      const b = Math.round(cx + hw);
      for (let px = a; px < b; px++) {
        const nx = (px + 0.5 - cx) / rx;
        const v = -(nx * lx + dy * ly);
        let idx = Math.floor((1 - v) * 0.5 * n);
        if (idx < 0) idx = 0;
        if (idx >= n) idx = n - 1;
        this.x.fillStyle = tones[idx];
        this.x.fillRect(px, y, 1, 1);
      }
    }
  }

  // 圆角矩形（整数）
  roundRect(x, y, w, h, r, color) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    this.x.fillStyle = color;
    for (let yy = 0; yy < h; yy++) {
      let inset = 0;
      const d = Math.min(yy, h - 1 - yy);
      if (d < r) {
        const k = r - d;
        inset = Math.round(r - Math.sqrt(Math.max(0, r * r - k * k)));
      }
      this.x.fillRect(x + inset, y + yy, w - inset * 2, 1);
    }
  }

  // 竖向分色阶矩形（上亮下暗）
  rectTone(x, y, w, h, tones) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const n = tones.length;
    for (let yy = 0; yy < h; yy++) {
      const idx = Math.min(n - 1, Math.floor((yy / h) * n));
      this.x.fillStyle = tones[idx];
      this.x.fillRect(x, y + yy, w, 1);
    }
  }

  // 实心多边形（扫描线）
  poly(pts, color) {
    let minY = Infinity, maxY = -Infinity;
    for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    this.x.fillStyle = color;
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const yc = y + 0.5;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) {
          xs.push(a[0] + ((yc - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]);
        const x1 = Math.round(xs[i + 1]);
        if (x1 > x0) this.x.fillRect(x0, y, x1 - x0, 1);
      }
    }
  }

  // 粗线段（方形笔刷，像素硬边）
  line(x0, y0, x1, y1, color, thick = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const off = Math.floor((thick - 1) / 2);
    this.x.fillStyle = color;
    let guard = 0;
    while (guard++ < 4000) {
      this.x.fillRect(x0 - off, y0 - off, thick, thick);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }

  // 自动像素描边：在已有图形外围 1 像素画描边（位于图形下层）
  outline(color, diag = true) {
    const { w, h, x } = this;
    const img = x.getImageData(0, 0, w, h);
    const src = new Uint8ClampedArray(img.data);
    const d = img.data;
    const [r, g, b] = rgbOf(color);
    const alpha = (px, py) => (px >= 0 && py >= 0 && px < w && py < h) ? src[(py * w + px) * 4 + 3] : 0;
    const nb = diag
      ? [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]
      : [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (let y = 0; y < h; y++) {
      for (let px = 0; px < w; px++) {
        const i = (y * w + px) * 4;
        if (src[i + 3] > 40) continue;
        let hit = false;
        for (const [ox, oy] of nb) {
          if (alpha(px + ox, y + oy) > 90) { hit = true; break; }
        }
        if (hit) {
          d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
        }
      }
    }
    x.putImageData(img, 0, 0);
  }

  // 椭圆落地阴影
  shadow(cx, cy, rx, ry, alpha = 0.38) {
    this.ell(cx, cy, rx, ry, `rgba(0,0,0,${alpha})`);
  }

  // 把另一张 Px 叠加到本图
  blit(other, dx = 0, dy = 0) {
    this.x.drawImage(other.c, dx, dy);
  }
}

// 确定性伪随机，用于像素颗粒纹理
export function prand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
