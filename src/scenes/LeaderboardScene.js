import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';
import { loadMeta, formatTime } from '../core/save.js';
import { t } from '../core/i18n.js';

export class LeaderboardScene extends Phaser.Scene {
  constructor() { super('Leaderboard'); }

  create() {
    const meta = loadMeta();
    const rec = meta.records || {};
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0c14);
    this.add.text(W / 2, 48, t('leaderboardTitle'), textStyle(38, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);

    // 左侧：速通排行
    this.add.text(160, 120, '速通排行（最佳 5 次）', textStyle(22, '#74c0fc', { fontStyle: 'bold' }));
    const runs = rec.speedruns || [];
    if (runs.length === 0) {
      this.add.text(160, 170, '还没有通关记录。', textStyle(18, '#868e96'));
    } else {
      runs.forEach((r, i) => {
        const y = 170 + i * 56;
        const date = r.at ? new Date(r.at) : null;
        const dateStr = date ? `${date.getMonth() + 1}/${date.getDate()}` : '';
        this.add.rectangle(420, y + 12, 520, 46, 0x151a26, 0.9).setStrokeStyle(1, 0x2c3350);
        this.add.text(180, y, `#${i + 1}`, textStyle(20, i === 0 ? '#ffd43b' : '#adb5bd', { fontStyle: 'bold' }));
        this.add.text(240, y, `第 ${r.cycle || 1} 周目`, textStyle(18, '#dee2e6'));
        this.add.text(400, y, formatTime(r.timeMs), textStyle(20, '#ffd43b', { fontStyle: 'bold' }));
        this.add.text(530, y, `倒下 ${r.deaths || 0} 次`, textStyle(15, '#adb5bd'));
        this.add.text(660, y + 2, dateStr, textStyle(13, '#868e96'));
      });
    }

    // 右侧：统计
    const x2 = 900;
    this.add.text(x2 - 160, 120, '纪录统计', textStyle(22, '#74c0fc', { fontStyle: 'bold' }));
    const best = meta.bestTimeMs ? formatTime(meta.bestTimeMs) : '—';
    const allTime = rec.allCyclesTimeMs ? formatTime(rec.allCyclesTimeMs) : '—';
    const lines = [
      `最佳单周目通关：${best}`,
      `最少累计倒下：${rec.minDeaths === null || rec.minDeaths === undefined ? '—' : rec.minDeaths + ' 次'}`,
      `全周目速通用时：${allTime}`,
      `累计通关次数：${meta.clearedRuns || 0}`,
      `累计倒下次数：${meta.deaths || 0}`,
      `累计背诵诗句：${meta.totalPoems || 0} 首`,
      `当前周目：第 ${meta.cycle || 1} 周目`,
      `最高解锁：第 ${meta.maxCycle || 1} 周目`,
      meta.completed ? '状态：已完结' : '状态：征程中',
    ];
    this.add.text(x2 - 160, 170, lines.join('\n'), textStyle(17, '#dee2e6', { lineSpacing: 12 }));

    addButton(this, 100, H - 46, 140, 44, t('back'), () => this.scene.start('Menu'), { fontSize: 18 });
  }
}
