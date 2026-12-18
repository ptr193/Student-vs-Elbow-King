import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';
import { loadMeta } from '../core/save.js';
import { t } from '../core/i18n.js';
import { getAchievementDefs } from '../systems/AchievementsSystem.js';

export class AchievementsScene extends Phaser.Scene {
  constructor() { super('Achievements'); }

  create() {
    const meta = loadMeta();
    const defs = getAchievementDefs();
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0c14);
    this.add.text(W / 2, 48, t('achievementsTitle'), textStyle(38, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);
    const unlockedCount = defs.filter(d => meta.achievements?.[d.id]).length;
    this.add.text(W / 2, 90, `已解锁 ${unlockedCount} / ${defs.length}`, textStyle(16, '#adb5bd')).setOrigin(0.5);

    const cols = 5;
    defs.forEach((d, i) => {
      const unlocked = !!meta.achievements?.[d.id];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 150 + col * 245;
      const y = 170 + row * 126;
      const box = this.add.rectangle(x, y, 222, 108, 0x151a26, unlocked ? 0.95 : 0.6)
        .setStrokeStyle(2, unlocked ? 0xffd43b : 0x2c3350);
      this.add.text(x, y - 34, unlocked ? d.name : '？？？？', textStyle(18, unlocked ? '#ffd43b' : '#5c6370', { fontStyle: 'bold' })).setOrigin(0.5);
      this.add.text(x, y + 6, unlocked ? d.desc : '尚未解锁', textStyle(12, unlocked ? '#dee2e6' : '#5c6370', {
        align: 'center', wordWrap: { width: 200 },
      })).setOrigin(0.5);
      this.add.text(x + 88, y - 38, unlocked ? '★' : '·', textStyle(18, unlocked ? '#ffd43b' : '#495057')).setOrigin(0.5);
    });

    addButton(this, 100, H - 46, 140, 44, t('back'), () => this.scene.start('Menu'), { fontSize: 18 });
  }
}
