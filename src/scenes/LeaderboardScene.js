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
    this.add.text(W / 2, 46, t('leaderboardTitle'), textStyle(38, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);

    // 左侧：速通排行
    this.add.text(140, 106, '速通排行（最佳 5 次）', textStyle(21, '#74c0fc', { fontStyle: 'bold' }));
    const runs = rec.speedruns || [];
    if (runs.length === 0) {
      this.add.text(140, 156, '还没有通关记录。', textStyle(18, '#868e96'));
    } else {
      runs.forEach((r, i) => {
        const y = 152 + i * 58;
        const date = r.at ? new Date(r.at) : null;
        const dateStr = date ? `${date.getMonth() + 1}/${date.getDate()}` : '';
        this.add.rectangle(370, y + 12, 470, 46, 0x151a26, 0.9).setStrokeStyle(1, 0x2c3350);
        this.add.text(154, y, `#${i + 1}`, textStyle(19, i === 0 ? '#ffd43b' : '#adb5bd', { fontStyle: 'bold' }));
        this.add.text(206, y, `第 ${r.cycle || 1} 周目`, textStyle(17, '#dee2e6'));
        this.add.text(330, y, formatTime(r.timeMs), textStyle(19, '#ffd43b', { fontStyle: 'bold' }));
        this.add.text(440, y, `倒下 ${r.deaths || 0} 次`, textStyle(14, '#adb5bd'));
        this.add.text(540, y + 2, dateStr, textStyle(12, '#868e96'));
      });
    }

    // 右上：最少死亡排行
    this.add.text(720, 106, '最少死亡排行（最佳 3 次）', textStyle(21, '#74c0fc', { fontStyle: 'bold' }));
    const byDeath = [...runs].sort((a, b) => (a.deaths || 0) - (b.deaths || 0) || (a.timeMs || 0) - (b.timeMs || 0)).slice(0, 3);
    if (byDeath.length === 0) {
      this.add.text(720, 156, '暂无记录。', textStyle(17, '#868e96'));
    } else {
      byDeath.forEach((r, i) => {
        const y = 152 + i * 52;
        this.add.rectangle(950, y + 12, 470, 42, 0x151a26, 0.9).setStrokeStyle(1, 0x2c3350);
        this.add.text(734, y, `#${i + 1}`, textStyle(18, i === 0 ? '#ffd43b' : '#adb5bd', { fontStyle: 'bold' }));
        this.add.text(784, y, `第 ${r.cycle || 1} 周目`, textStyle(16, '#dee2e6'));
        this.add.text(900, y, `${r.deaths || 0} 次倒下`, textStyle(17, '#ff8787', { fontStyle: 'bold' }));
        this.add.text(1040, y, formatTime(r.timeMs), textStyle(15, '#adb5bd'));
      });
    }

    // 右下：纪录统计
    this.add.text(720, 330, '纪录统计', textStyle(21, '#74c0fc', { fontStyle: 'bold' }));
    const best = meta.bestTimeMs ? formatTime(meta.bestTimeMs) : '—';
    const allTime = rec.allCyclesTimeMs ? formatTime(rec.allCyclesTimeMs) : '—';
    const lines = [
      `最佳单周目通关：${best}`,
      `最少累计倒下：${rec.minDeaths === null || rec.minDeaths === undefined ? '—' : rec.minDeaths + ' 次'}`,
      `全周目速通用时：${allTime}`,
      `累计通关次数：${meta.clearedRuns || 0}　累计倒下：${meta.deaths || 0} 次`,
      `累计背诵诗句：${meta.totalPoems || 0} 首`,
      `当前周目：第 ${meta.cycle || 1} 周目　最高解锁：第 ${meta.maxCycle || 1} 周目`,
      meta.completed ? '状态：已完结（八周目全部通关）' : '状态：征程中',
    ];
    this.add.text(720, 372, lines.join('\n'), textStyle(16, '#dee2e6', { lineSpacing: 12 }));

    addButton(this, 100, H - 46, 140, 44, t('back'), () => this.scene.start('Menu'), { fontSize: 18 });
  }
}
