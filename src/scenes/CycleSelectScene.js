import Phaser from 'phaser';
import { W, H, CYCLE_CONFIG } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';
import { loadMeta, saveMeta } from '../core/save.js';
import { t } from '../core/i18n.js';
import cycleStory from '../data/cycle_story.json';

// 周目选择：八周目全部通关后解锁，可自由重玩任意周目
export class CycleSelectScene extends Phaser.Scene {
  constructor() { super('CycleSelect'); }

  create() {
    const meta = loadMeta();
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0c14);
    this.add.text(W / 2, 46, t('cycleSelectTitle'), textStyle(38, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);

    if (!meta.completed) {
      this.add.text(W / 2, H / 2 - 20, '通关全部 8 周目后解锁周目选择', textStyle(26, '#adb5bd')).setOrigin(0.5);
      this.add.text(W / 2, H / 2 + 30, `当前进度：第 ${meta.cycle || 1} 周目 / 已解锁至第 ${meta.maxCycle || 1} 周目`, textStyle(18, '#868e96')).setOrigin(0.5);
      addButton(this, 100, H - 46, 140, 44, t('back'), () => this.scene.start('Menu'), { fontSize: 18 });
      return;
    }

    CYCLE_CONFIG.forEach((cfg, i) => {
      const n = i + 1;
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = 170 + col * 310;
      const y = 190 + row * 220;
      const cleared = (meta.cycleCleared || []).includes(n);
      const box = this.add.rectangle(x, y, 280, 190, 0x151a26, 0.95).setStrokeStyle(2, cleared ? 0xffd43b : 0x2c3350);
      this.add.text(x, y - 66, `第 ${n} 周目`, textStyle(24, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);
      const tr = cycleStory.transitions[String(n)];
      this.add.text(x, y - 34, n === 1 ? '正常游玩' : (tr ? tr.title.split('·')[1] || tr.title : ''), textStyle(15, '#dee2e6')).setOrigin(0.5);
      this.add.text(x, y + 6, `敌人 ×${cfg.hpMult}/${cfg.atkMult}`, textStyle(14, '#adb5bd')).setOrigin(0.5);
      this.add.text(x, y + 30, cfg.hpLock ? '血条封锁 50%' : '无血条封锁', textStyle(13, cfg.hpLock ? '#ff8787' : '#868e96')).setOrigin(0.5);
      if (cleared) this.add.text(x, y + 56, '✓ 已通关', textStyle(15, '#69db7c', { fontStyle: 'bold' })).setOrigin(0.5);
      addButton(this, x, y + 86, 150, 38, '重玩', () => {
        const m = loadMeta();
        m.cycle = n;
        m.cycleRun = null;
        m.succession = null;
        saveMeta(m);
        this.scene.start('Game', { cycle: n });
      }, { primary: n === meta.cycle, fontSize: 16 });
    });

    addButton(this, 100, H - 46, 140, 44, t('back'), () => this.scene.start('Menu'), { fontSize: 18 });
  }
}
