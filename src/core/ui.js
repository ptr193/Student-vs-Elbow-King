// 通用 UI 组件与文字样式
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

// 带悬停/按下反馈的按钮
export function addButton(scene, x, y, w, h, label, onClick, opts = {}) {
  const { primary = false, fontSize = 22, depth = 100, texture = null } = opts;
  const key = texture || (primary ? 'ui_btn_primary' : 'ui_btn');
  const img = scene.add.image(x, y, key).setDisplaySize(w, h).setDepth(depth);
  const txt = scene.add.text(x, y, label, textStyle(fontSize, primary ? '#1a1408' : '#eef1ff', {
    fontStyle: 'bold',
  })).setOrigin(0.5).setDepth(depth + 1);

  img.setInteractive({ useHandCursor: true });
  img.on('pointerover', () => { img.setScale(img.scaleX * 1.03, img.scaleY * 1.03); });
  img.on('pointerout', () => { img.setScale(1, 1); });
  img.on('pointerdown', () => {
    const audio = scene.game?.registry?.get('audio');
    audio?.button();
    img.setScale(1, 1);
    onClick();
  });
  return { img, txt };
}

// 在场景内画一个深色遮罩
export function addOverlay(scene, alpha = 0.72, depth = 0) {
  const g = scene.add.graphics().setDepth(depth);
  g.fillStyle(0x05060c, alpha);
  g.fillRect(0, 0, 1280, 720);
  return g;
}
