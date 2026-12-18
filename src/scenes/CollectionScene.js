import Phaser from 'phaser';
import { W, H, ENEMY_DEFS, BOSS_INFO } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';
import { t } from '../core/i18n.js';
import items from '../config/items.json';
import skills from '../config/skills.json';
import weapons from '../config/weapons.json';
import { loadMeta } from '../core/save.js';
import npcs from '../data/npcs.json';

export class CollectionScene extends Phaser.Scene {
  constructor() { super('Collection'); }

  create() {
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0c14);
    this.add.text(W / 2, 44, t('collectionTitle'), textStyle(38, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);

    // 本地记录
    const meta = loadMeta();
    const codexTotal = Object.keys(ENEMY_DEFS).filter(k => k !== 'shadow').length
      + Object.keys(BOSS_INFO).length + npcs.length;
    const got = Object.keys(meta.codex.enemies || {}).length
      + Object.keys(meta.codex.bosses || {}).length
      + Object.keys(meta.codex.npcs || {}).length;
    const best = meta.bestTimeMs
      ? `${String(Math.floor(meta.bestTimeMs / 60000)).padStart(2, '0')}:${String(Math.floor(meta.bestTimeMs / 1000) % 60).padStart(2, '0')}`
      : '—';
    this.add.text(W / 2, 84, `图鉴完成度 ${got}/${codexTotal}　·　诗句收藏 ${meta.totalPoems || 0} 首　·　最佳通关 ${best}　·　通关 ${meta.clearedRuns || 0} 次`, textStyle(14, '#adb5bd')).setOrigin(0.5);

    // 道具（6 列）
    this.add.text(70, 98, '道具', textStyle(16, '#74c0fc', { fontStyle: 'bold' }));
    items.forEach((it, i) => {
      const col = i % 6;
      const row = Math.floor(i / 6);
      const x = 104 + col * 182;
      const y = 154 + row * 82;
      const box = this.add.rectangle(x, y, 172, 74, 0x151a26, 0.9).setStrokeStyle(2, 0x2c3350);
      const icon = this.add.image(x - 62, y, it.icon).setDisplaySize(34, 34);
      const name = this.add.text(x - 36, y - 21, it.name, textStyle(12, '#ffd43b')).setOrigin(0, 0.5);
      const desc = this.add.text(x - 36, y + 8, it.desc, textStyle(9, '#adb5bd', { wordWrap: { width: 120 } })).setOrigin(0, 0.5);
      this.add.existing(box); this.add.existing(icon); this.add.existing(name); this.add.existing(desc);
    });

    // 被动技能（5 列）
    this.add.text(70, 482, '被动技能', textStyle(16, '#74c0fc', { fontStyle: 'bold' }));
    skills.passive.forEach((s, i) => {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const x = 148 + col * 238;
      const y = 518 + row * 44;
      const box = this.add.rectangle(x, y, 226, 40, 0x151a26, 0.9).setStrokeStyle(2, 0x2c3350);
      const name = this.add.text(x - 104, y - 9, s.name, textStyle(12, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0, 0.5);
      const desc = this.add.text(x - 104, y + 9, s.desc, textStyle(9, '#adb5bd', { wordWrap: { width: 208 } })).setOrigin(0, 0.5);
      this.add.existing(box); this.add.existing(name); this.add.existing(desc);
    });

    // 武器与特殊子弹
    this.add.text(70, 650, '武器与特殊子弹', textStyle(14, '#ff8787', { fontStyle: 'bold' }));
    const line1 = weapons.map(w => `${w.name}：${w.desc}`).join('　');
    this.add.text(70, 670, line1, textStyle(10, '#adb5bd'));
    const line2 = skills.bullets.map(b => `${b.name}：${b.desc}`).join('　');
    this.add.text(70, 690, line2, textStyle(10, '#adb5bd'));

    addButton(this, 92, 46, 130, 42, t('back'), () => this.scene.start('Menu'), { fontSize: 18 });
  }
}
