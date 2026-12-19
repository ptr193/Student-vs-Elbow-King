import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';
import { loadMeta, saveMeta } from '../core/save.js';
import { t } from '../core/i18n.js';
import weapons from '../config/weapons.json';

// 武器选择：通关周目逐步解锁（单发 / 散弹 / 连射 / 蓄力）
export class WeaponSelectScene extends Phaser.Scene {
  constructor() { super('WeaponSelect'); }

  create(data) {
    const meta = loadMeta();
    const cycle = data?.cycle || meta.cycle || 1;
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0c14);
    this.add.text(W / 2, 52, t('weaponTitle'), textStyle(38, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);
    this.add.text(W / 2, 96, t('cycleInfo', { c: cycle, m: meta.maxCycle || 1 }), textStyle(16, '#adb5bd')).setOrigin(0.5);

    weapons.forEach((w, i) => {
      const unlocked = w.unlockCycle <= (meta.maxCycle || 1);
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = W / 2 + (col === 0 ? -230 : 230);
      const y = 250 + row * 220;
      const box = this.add.image(x, y, 'ui_panel').setDisplaySize(400, 180).setAlpha(unlocked ? 0.95 : 0.4);
      this.add.text(x, y - 56, w.name, textStyle(24, unlocked ? '#ffd43b' : '#5c6370', { fontStyle: 'bold' })).setOrigin(0.5);
      const infoStr = w.count > 1
        ? t('weaponInfoMulti', { tier: w.tier, dmg: w.damage, count: w.count, rate: Math.round(1000 / w.cd) })
        : t('weaponInfo', { tier: w.tier, dmg: w.damage, rate: Math.round(1000 / w.cd) });
      this.add.text(x, y - 26, infoStr, textStyle(14, '#adb5bd')).setOrigin(0.5);
      this.add.text(x, y + 8, w.desc, textStyle(14, '#dee2e6', { align: 'center', wordWrap: { width: 340 } })).setOrigin(0.5);
      if (!unlocked) {
        this.add.text(x, y + 54, t('unlockAt', { n: w.unlockCycle }), textStyle(15, '#fa5252', { fontStyle: 'bold' })).setOrigin(0.5);
        box.setTint(0x555555);
      } else {
        addButton(this, x, y + 56, 180, 42, t('select'), () => {
          const m = loadMeta();
          m.weapon = w.id;
          saveMeta(m);
          this.scene.start('Game', { weapon: w.id, cycle });
        }, { primary: true, fontSize: 18 });
      }
    });

    addButton(this, 100, H - 46, 140, 44, t('back'), () => this.scene.start('Menu'), { fontSize: 18 });
  }
}
