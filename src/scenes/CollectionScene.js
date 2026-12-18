import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';
import items from '../config/items.json';
import skills from '../config/skills.json';
import { loadMeta } from '../core/save.js';

export class CollectionScene extends Phaser.Scene {
  constructor() { super('Collection'); }

  create() {
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0c14);
    this.add.text(W / 2, 48, '收 藏', textStyle(40, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);

    // 本地记录
    const meta = loadMeta();
    const codexTotal = 8 + 7 + 5;
    const got = Object.keys(meta.codex.enemies || {}).length
      + Object.keys(meta.codex.bosses || {}).length
      + Object.keys(meta.codex.npcs || {}).length;
    const best = meta.bestTimeMs
      ? `${String(Math.floor(meta.bestTimeMs / 60000)).padStart(2, '0')}:${String(Math.floor(meta.bestTimeMs / 1000) % 60).padStart(2, '0')}`
      : '—';
    this.add.text(W / 2, 88, `图鉴完成度 ${got}/${codexTotal}　·　诗句收藏 ${meta.totalPoems || 0} 首　·　最佳通关 ${best}　·　通关 ${meta.clearedRuns || 0} 次`, textStyle(15, '#adb5bd')).setOrigin(0.5);

    // 道具
    this.add.text(90, 110, '道具', textStyle(22, '#74c0fc', { fontStyle: 'bold' }));
    items.forEach((it, i) => {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const x = 150 + col * 240;
      const y = 180 + row * 120;
      const box = this.add.rectangle(x, y, 210, 100, 0x151a26, 0.9).setStrokeStyle(2, 0x2c3350);
      const icon = this.add.image(x - 72, y, it.icon).setDisplaySize(48, 48);
      const name = this.add.text(x - 34, y - 28, `${it.name}`, textStyle(15, '#ffd43b')).setOrigin(0, 0.5);
      const desc = this.add.text(x - 34, y + 10, it.desc, textStyle(12, '#adb5bd', { wordWrap: { width: 150 } })).setOrigin(0, 0.5);
      this.add.existing(box); this.add.existing(icon); this.add.existing(name); this.add.existing(desc);
    });

    // 技能
    this.add.text(90, 430, '被动技能', textStyle(22, '#74c0fc', { fontStyle: 'bold' }));
    skills.passive.forEach((s, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = 300 + col * 320;
      const y = 500 + row * 80;
      const box = this.add.rectangle(x, y, 300, 64, 0x151a26, 0.9).setStrokeStyle(2, 0x2c3350);
      const name = this.add.text(x - 135, y - 14, s.name, textStyle(16, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0, 0.5);
      const desc = this.add.text(x - 135, y + 12, s.desc, textStyle(13, '#adb5bd')).setOrigin(0, 0.5);
      this.add.existing(box); this.add.existing(name); this.add.existing(desc);
    });

    // 特殊子弹
    this.add.text(90, 640, '特殊子弹', textStyle(18, '#ff8787', { fontStyle: 'bold' }));
    skills.bullets.forEach((b, i) => {
      this.add.text(220 + i * 250, 640, `${b.name}：${b.desc}`, textStyle(13, '#adb5bd'));
    });

    addButton(this, 92, 48, 130, 42, '返回', () => this.scene.start('Menu'), { fontSize: 18 });
  }
}
