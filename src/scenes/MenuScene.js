import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';
import { loadMeta, rebelDisplay } from '../core/save.js';

export class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    const audio = this.game.registry.get('audio');
    audio?.startBgm('menu');

    // 背景
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1030, 0x1a1030, 0x05060c, 0x05060c, 1);
    bg.fillRect(0, 0, W, H);
    const glow = this.add.graphics();
    glow.fillStyle(0x3a1a5a, 0.25);
    glow.fillCircle(W / 2, H * 0.32, 300);
    glow.fillStyle(0x2a1a4a, 0.15);
    glow.fillCircle(W / 2, H * 0.32, 460);

    // 上升粒子
    for (let i = 0; i < 26; i++) {
      const p = this.add.image(Math.random() * W, Math.random() * H, 'p_spark')
        .setTint(0xffd43b).setAlpha(0.15 + Math.random() * 0.35)
        .setDisplaySize(6 + Math.random() * 8, 6 + Math.random() * 8);
      this.tweens.add({
        targets: p, y: p.y - 200 - Math.random() * 200,
        alpha: 0, duration: 4000 + Math.random() * 4000, repeat: -1,
        onRepeat: () => { p.y = H + 20; p.x = Math.random() * W; p.alpha = 0.15 + Math.random() * 0.35; },
      });
    }

    // 标题
    this.add.text(W / 2, H * 0.22, '大战肘击王', textStyle(92, '#ffd43b', { fontStyle: 'bold' }))
      .setOrigin(0.5).setStroke('#fa5252', 3).setShadow(0, 0, '#ff006e', 24, true, true);
    this.add.text(W / 2, H * 0.22 + 72, '起义军的最后一战', textStyle(24, '#adb5bd')).setOrigin(0.5);

    const meta = loadMeta();

    // 按钮（横屏两列）
    const btnW = 280, btnH = 58, gap = 18;
    const leftX = W / 2 - btnW / 2 - gap / 2;
    const rightX = W / 2 + btnW / 2 + gap / 2;
    const y0 = H * 0.44;
    const items = [
      { label: '开始征程', primary: true, icon: 'k_icon_target', onClick: () => this._start() },
      { label: '图鉴', icon: 'k_icon_trophy', onClick: () => this.scene.start('Codex') },
      { label: '收藏', icon: 'k_icon_star', onClick: () => this.scene.start('Collection') },
      { label: '设置', icon: 'k_icon_gear', onClick: () => this.scene.start('Settings') },
      { label: '关于', icon: 'k_icon_info', onClick: () => this.scene.start('About') },
    ];
    items.forEach((it, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = col === 0 ? leftX : rightX;
      const y = y0 + row * (btnH + gap);
      addButton(this, x, y, btnW, btnH, it.label, it.onClick, { primary: it.primary, fontSize: 24, icon: it.icon });
    });

    // 底部信息
    this.add.text(W / 2, H - 60, `第 ${meta.gen} 任起义军 · 已倒下 ${meta.deaths} 次`, textStyle(18, '#ffd43b')).setOrigin(0.5);
    this.add.text(W / 2, H - 32, 'v1.0 架构修复版', textStyle(14, '#5c6370')).setOrigin(0.5);

    this.input.keyboard?.on('keydown-ENTER', () => this._start());
  }

  _start() {
    this.scene.start('Intro');
  }
}
