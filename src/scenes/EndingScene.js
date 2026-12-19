import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';
import crawlData from '../data/ending_crawl.json';

// 通关结局四阶段：星战字幕 → 制作组 → 黑屏低语 → 终局统计
export class EndingScene extends Phaser.Scene {
  constructor() { super('Ending'); }

  create(data) {
    this.data = data || {};
    this.stage = 'crawl';
    this.audio = this.game.registry.get('audio');
    this._stageTimer = null;
    this.audio?.startBgm('ending');
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000);
    this.crawlLayer = this.add.container(0, 0);

    this.input.on('pointerdown', () => {
      if (this.stage === 'crawl') { this._skipCrawl(); }
      else if (this.stage === 'credits') { this._startWhisper(); }
      else if (this.stage === 'whisper') { this._showFinalStats(); }
    });

    this.events.once('shutdown', () => {
      if (this._stageTimer) { clearTimeout(this._stageTimer); this._stageTimer = null; }
      this.audio?.stopBgm();
    });

    if (this.data.abandoned) {
      this._showCredits();
      return;
    }
    this._startCrawl();
  }

  // ===== 阶段一：星战字幕 =====
  _startCrawl() {
    const deaths = this.data.deaths || 0;
    const lines = deaths >= 2 && crawlData.crawl_extended ? crawlData.crawl_extended : crawlData.crawl;
    const startY = H + 10;
    let y = startY;
    this.lineObjs = [];
    lines.forEach(line => {
      if (!line) { y += 26; return; }
      const t = this.add.text(W / 2, y, line, textStyle(26, '#ffd43b', { align: 'center', wordWrap: { width: 860 } }))
        .setOrigin(0.5);
      this.crawlLayer.add(t);
      this.lineObjs.push(t);
      y += 54;
    });
    this.crawlTotal = y - startY;

    this.crawlTitle = this.add.text(W / 2, 74, '大 战 肘 击 王', textStyle(40, '#ffd43b', { fontStyle: 'bold' }))
      .setOrigin(0.5).setDepth(10);
    this.skipHint = this.add.text(W - 24, H - 22, '点击跳过', textStyle(13, '#5c6370')).setOrigin(1, 1).setDepth(10);

    const totalDist = this.crawlTotal + H + 160;
    const duration = Math.min(32000, Math.max(16000, Math.round((totalDist / 90) * 1000)));
    this.crawlTween = this.tweens.add({
      targets: this.crawlLayer,
      y: -(this.crawlTotal + H + 150),
      duration,
      ease: 'Linear',
      onComplete: () => this._showCredits(),
    });
  }

  _skipCrawl() {
    this.crawlTween?.stop();
    this._showCredits();
  }

  update() {
    // 星战字幕透视：越往上越小
    if (this.stage !== 'crawl' || !this.lineObjs) return;
    const layerY = this.crawlLayer.y;
    for (const t of this.lineObjs) {
      const wy = t.y + layerY;
      const k = Phaser.Math.Clamp(1.15 - (wy / H) * 0.55, 0.5, 1.15);
      t.setScale(k);
      t.setAlpha(Phaser.Math.Clamp((wy + 40) / 140, 0, 1));
    }
  }

  _clearStage() {
    if (this._stageTimer) { clearTimeout(this._stageTimer); this._stageTimer = null; }
    this.tweens.killAll();
    this.crawlLayer?.destroy(true);
    this.crawlLayer = null;
    this.lineObjs = null;
    this.children.removeAll(true);
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000);
  }

  // ===== 阶段二：制作组 =====
  _showCredits() {
    if (this.stage === 'credits' || this.stage === 'whisper' || this.stage === 'stats') return;
    this.stage = 'credits';
    this._clearStage();
    if (this.textures.exists('art_ending')) {
      this.add.image(W / 2, H / 2, 'art_ending').setDisplaySize(W, H).setAlpha(0.28);
      this.add.rectangle(W / 2, H / 2, W, H, 0x05060c, 0.55);
    }

    this.add.text(W / 2, 64, '制作组', textStyle(30, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);
    this.add.text(W / 2, 118, crawlData.credits.join('\n'), textStyle(15, '#adb5bd', { align: 'center', lineSpacing: 3 })).setOrigin(0.5, 0);
    const stats = this.data.abandoned
      ? '你选择了放弃。故事没有走到最后。'
      : `第 ${this.data.gen || 1} 任起义军 · 倒下 ${this.data.deaths || 0} 次 · 终于走到了最后`;
    this.add.text(W / 2, H - 56, stats, textStyle(15, '#868e96')).setOrigin(0.5);
    this.add.text(W / 2, H - 26, '点击继续', textStyle(13, '#5c6370')).setOrigin(0.5);

    // 自动进入下一阶段
    this._stageTimer = setTimeout(() => { if (this.stage === 'credits') this._startWhisper(); }, 6000);
  }

  // ===== 阶段三：黑屏低语 =====
  _startWhisper() {
    if (this.stage === 'whisper' || this.stage === 'stats') return;
    this.stage = 'whisper';
    this._clearStage();
    this.audio?.stopBgm();

    // 黑屏沉默 3 秒
    this._stageTimer = setTimeout(() => {
      if (this.stage !== 'whisper') return;
      const whisper = this.add.text(W / 2, H / 2, crawlData.whisper, textStyle(30, '#f8f9fa', { fontStyle: 'italic' }))
        .setOrigin(0.5).setAlpha(0);
      this.tweens.add({ targets: whisper, alpha: 1, duration: 1400, ease: 'Sine.easeInOut' });
      // 停留 5 秒后淡出
      this._stageTimer = setTimeout(() => {
        if (this.stage !== 'whisper') return;
        this.tweens.add({
          targets: whisper, alpha: 0, duration: 1200, ease: 'Sine.easeInOut',
          onComplete: () => this._showFinalStats(),
        });
      }, 6400);
    }, 3000);
  }

  // ===== 阶段四：终局统计 =====
  _showFinalStats() {
    if (this.stage === 'stats') return;
    this.stage = 'stats';
    this._clearStage();
    if (this.textures.exists('art_ending')) {
      this.add.image(W / 2, H / 2, 'art_ending').setDisplaySize(W, H).setAlpha(0.3);
      this.add.rectangle(W / 2, H / 2, W, H, 0x05060c, 0.58);
    }

    const d = this.data;
    const rules = crawlData.rating_rules || {};
    const deaths = d.deaths || 0;
    const timeMs = d.timeMs || 0;
    let rating = 'C';
    ['S', 'A', 'B'].some(r => {
      const rule = rules[r];
      if (rule && deaths <= rule.maxDeaths && timeMs <= rule.maxTimeMs) { rating = r; return true; }
      return false;
    });
    const ratingColor = { S: '#ffd43b', A: '#ff8787', B: '#74c0fc', C: '#adb5bd' }[rating];
    const sec = Math.floor(timeMs / 1000);
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    const rebel = d.rebel || { name: '起义军', gender: '男' };

    this.add.text(W / 2, 56, d.abandoned ? '终 局' : '终 局 统 计', textStyle(34, '#ffd43b', { fontStyle: 'bold' }))
      .setOrigin(0.5).setShadow(0, 0, '#ff006e', 12, true, true);

    if (d.abandoned) {
      this.add.text(W / 2, H / 2 - 40, '你选择了放弃。\n钟声依旧在走廊里回响。', textStyle(24, '#dee2e6', { align: 'center', lineSpacing: 12 }))
        .setOrigin(0.5);
    } else {
      const lines = [
        `第 ${d.cycle || 1} 周目 · 起义军：${rebel.name}（${rebel.gender}）　第 ${d.gen || 1} 任`,
        `传承代数（累计倒下）：${deaths} 次`,
        `携带装备：${(d.items && d.items.length) ? d.items.join('、') : '无'}`,
        `武器：${d.weapon || '—'}　被动技能：${d.skill || '—'}`,
        `击败 BOSS：${(d.bosses && d.bosses.length) ? d.bosses.join('、') : '无'}`,
        `命中率：${d.hitRate ?? 0}%　背诵诗句：${d.poems || 0} 首`,
        `通关时间：${mm}:${ss}`,
      ];
      this.add.text(W / 2, 110, lines.join('\n'), textStyle(18, '#dee2e6', { align: 'center', lineSpacing: 10 })).setOrigin(0.5, 0);
      // 评级
      this.add.text(W / 2 - 80, 356, '评级', textStyle(20, '#868e96')).setOrigin(0.5);
      this.add.text(W / 2 + 20, 354, rating, textStyle(72, ratingColor, { fontStyle: 'bold' }))
        .setOrigin(0.5).setShadow(0, 0, ratingColor, 18, true, true);
      this.add.text(W / 2, 412, '这不是一个英雄的故事，这是所有人的故事。', textStyle(16, '#adb5bd', { fontStyle: 'italic' })).setOrigin(0.5);
    }

    const nextCycle = d.abandoned ? null : (d.nextCycle || ((d.cycle || 1) < 8 ? (d.cycle || 1) + 1 : null));
    addButton(this, W / 2 - 150, 540, 260, 56, nextCycle ? `进入第 ${nextCycle} 周目` : '再战一局', () => {
      this.audio?.stopBgm();
      if (nextCycle) this.scene.start('CycleTransition', { next: nextCycle });
      else this.scene.start('Game');
    }, { primary: true, fontSize: 22 });
    addButton(this, W / 2 + 150, 540, 260, 56, '返回主菜单', () => {
      this.audio?.stopBgm();
      this.scene.start('Menu');
    }, { fontSize: 22 });
  }
}
