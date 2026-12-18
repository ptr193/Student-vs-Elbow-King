// 通用 UI 组件与文字样式（按钮使用 Kenney CC0 UI 套件九宫格）
export const FONT = '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';

export function textStyle(size, color = '#f8f9fa', opts = {}) {
  return {
    fontFamily: FONT,
    fontSize: size + 'px',
    color,
    ...opts,
  };
}

export function addText(scene, x, y, str, size, color, opts = {}) {
  return scene.add.text(x, y, str, textStyle(size, color, opts));
}

// 用 Canvas 手动做九宫格拼接（NineSlice 在 Canvas 渲染器下不可用）
function getNineSliceTexture(scene, baseKey, w, h) {
  const cacheKey = `${baseKey}_${w}x${h}`;
  if (scene.textures.exists(cacheKey)) return cacheKey;
  const src = scene.textures.get(baseKey).getSourceImage();
  if (!src) return baseKey;
  const l = 22, r = 22, t = 22, b = 22;
  const sw = src.width, sh = src.height;
  const cw = Math.max(1, sw - l - r), ch = Math.max(1, sh - t - b);
  const dw = Math.max(1, w - l - r), dh = Math.max(1, h - t - b);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  // 四角
  ctx.drawImage(src, 0, 0, l, t, 0, 0, l, t);
  ctx.drawImage(src, sw - r, 0, r, t, w - r, 0, r, t);
  ctx.drawImage(src, 0, sh - b, l, b, 0, h - b, l, b);
  ctx.drawImage(src, sw - r, sh - b, r, b, w - r, h - b, r, b);
  // 四边
  ctx.drawImage(src, l, 0, cw, t, l, 0, dw, t);
  ctx.drawImage(src, l, sh - b, cw, b, l, h - b, dw, b);
  ctx.drawImage(src, 0, t, l, ch, 0, t, l, dh);
  ctx.drawImage(src, sw - r, t, r, ch, w - r, t, r, dh);
  // 中心
  ctx.drawImage(src, l, t, cw, ch, l, t, dw, dh);
  scene.textures.addCanvas(cacheKey, c);
  return cacheKey;
}

// 带悬停/按下反馈的按钮：Kenney button_rectangle_depth_gradient 九宫格
export function addButton(scene, x, y, w, h, label, onClick, opts = {}) {
  const { primary = false, fontSize = 22, depth = 100, icon = null, variant = null } = opts;
  const key = variant || (primary ? 'k_btn_yellow' : 'k_btn_blue');
  let bg;
  if (scene.textures.exists(key)) {
    const texKey = getNineSliceTexture(scene, key, Math.round(w), Math.round(h));
    bg = scene.add.image(x, y, texKey).setDepth(depth);
  } else {
    bg = scene.add.image(x, y, primary ? 'ui_btn_primary' : 'ui_btn').setDisplaySize(w, h).setDepth(depth);
  }

  const lightBtn = primary || variant === 'k_btn_grey';
  const textColor = lightBtn ? '#1a1408' : '#eef1ff';
  const txt = scene.add.text(x + (icon ? 14 : 0), y, label, textStyle(fontSize, textColor, {
    fontStyle: 'bold',
  })).setOrigin(0.5).setDepth(depth + 1);
  if (icon && scene.textures.exists(icon) && !primary) {
    // 图标为白色线稿，放在彩色按钮上（非黄色主按钮）可读
    const iconSize = Math.min(h * 0.55, 30);
    const iconImg = scene.add.image(x - txt.width / 2 - 8, y, icon)
      .setDisplaySize(iconSize, iconSize)
      .setDepth(depth + 1);
    txt.x += 10;
    bg.__icon = iconImg;
  }

  bg.setInteractive({ useHandCursor: true });
  bg.on('pointerover', () => {
    bg.setScale(1.03);
  });
  bg.on('pointerout', () => {
    bg.setScale(1, 1);
  });
  bg.on('pointerdown', () => {
    const audio = scene.game?.registry?.get('audio');
    audio?.button();
    bg.setScale(1, 1);
    onClick();
  });
  return { img: bg, txt };
}

// 在场景内画一个深色遮罩
export function addOverlay(scene, alpha = 0.72, depth = 0) {
  const g = scene.add.graphics().setDepth(depth);
  g.fillStyle(0x05060c, alpha);
  g.fillRect(0, 0, 1280, 720);
  return g;
}
