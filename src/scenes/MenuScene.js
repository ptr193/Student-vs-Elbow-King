import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';
import { loadMeta } from '../core/save.js';
import { t } from '../core/i18n.js';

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
    glow.fillCircle(W / 2, H * 0.26, 300);
    glow.fillStyle(0x2a1a4a, 0.15);
    glow.fillCircle(W / 2, H * 0.26, 460);

    // 高清像素画主视觉 CG（AI 生成立绘背景）
    const hasArt = this.textures.exists('art_menu_bg');
    if (hasArt) {
      const art = this.add.image(W / 2, H / 2, 'art_menu_bg').setDisplaySize(W, H).setDepth(0);
      this.tweens.add({
        targets: art, scaleX: art.scaleX * 1.04, scaleY: art.scaleY * 1.04,
        duration: 16000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      });
      this.add.rectangle(W / 2, H / 2, W, H, 0x05060c, 0.30).setDepth(0);
      this.add.rectangle(W / 2, 96, 760, 140, 0x05060c, 0.35).setDepth(0);
    }

    // 肘击王剪影（压迫感；无高清主视觉时的程序化替代）
    if (!hasArt && this.textures.exists('boss_zjw2')) {
      const sil = this.add.image(W * 0.84, H * 0.46, 'boss_zjw2')
        .setDisplaySize(220, 270).setTint(0xff006e).setAlpha(0.10).setDepth(0);
      this.tweens.add({
        targets: sil, y: H * 0.46 - 10, alpha: 0.16, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      });
      const sil2 = this.add.image(W * 0.15, H * 0.48, 'boss_zjw1')
        .setDisplaySize(170, 210).setTint(0x9c36b5).setAlpha(0.07).setDepth(0);
      this.tweens.add({
        targets: sil2, y: H * 0.48 + 8, duration: 3200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      });
    }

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
    this.add.text(W / 2, 96, t('title'), textStyle(78, '#ffd43b', { fontStyle: 'bold' }))
      .setOrigin(0.5).setStroke('#fa5252', 3).setShadow(0, 0, '#ff006e', 24, true, true);
    this.add.text(W / 2, 154, t('subtitle'), textStyle(22, '#adb5bd')).setOrigin(0.5);

    const meta = loadMeta();
    const cycle = meta.cycle || 1;

    // 按钮（横屏两列 × 四行）
    const btnW = 280, btnH = 52, gap = 12;
    const leftX = W / 2 - btnW / 2 - gap / 2;
    const rightX = W / 2 + btnW / 2 + gap / 2;
    const y0 = 214;
    const items = [
      { label: cycle > 1 ? `${t('start')} · 第 ${cycle} 周目` : t('start'), primary: true, icon: 'k_icon_target', onClick: () => this._start() },
      { label: t('cycleSelect'), icon: 'k_icon_medal', onClick: () => this.scene.start('CycleSelect') },
      { label: t('codex'), icon: 'k_icon_trophy', onClick: () => this.scene.start('Codex') },
      { label: t('collection'), icon: 'k_icon_star', onClick: () => this.scene.start('Collection') },
      { label: t('achievements'), icon: 'k_icon_medal', onClick: () => this.scene.start('Achievements') },
      { label: t('leaderboard'), icon: 'k_icon_trophy', onClick: () => this.scene.start('Leaderboard') },
      { label: t('settings'), icon: 'k_icon_gear', onClick: () => this.scene.start('Settings') },
      { label: t('about'), icon: 'k_icon_info', onClick: () => this.scene.start('About') },
    ];
    items.forEach((it, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = col === 0 ? leftX : rightX;
      const y = y0 + row * (btnH + gap);
      addButton(this, x, y, btnW, btnH, it.label, it.onClick, { primary: it.primary, fontSize: 22, icon: it.icon });
    });

    // 底部信息
    let info;
    if (cycle > 1) {
      info = `第 ${cycle} 周目 · 起义军（男） · 已倒下 ${meta.deaths} 次 · 通关 ${meta.clearedRuns || 0} 次`;
    } else {
      info = `第 ${meta.gen} 任起义军 · 已倒下 ${meta.deaths} 次 · 通关 ${meta.clearedRuns || 0} 次`;
    }
    if (meta.completed) info += ' · 已完结';
    this.add.text(W / 2, H - 64, info, textStyle(17, '#ffd43b')).setOrigin(0.5);
    this.add.text(W / 2, H - 36, 'v2.0 周目剧情完整版', textStyle(14, '#5c6370')).setOrigin(0.5);

    this.input.keyboard?.on('keydown-ENTER', () => this._start());
  }

  _start() {
    const meta = loadMeta();
    if ((meta.cycle || 1) > 1) {
      // 周目 2-8：固定主角与初始装备，直接进入
      this.scene.start('Game', { cycle: meta.cycle });
    } else {
      this.scene.start('Intro');
    }
  }
}
