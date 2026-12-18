import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';
import crawlData from '../data/ending_crawl.json';

// 通关结局：星战字幕 → 制作组 → 黑屏低语 → 终局统计
export class EndingScene extends Phaser.Scene {
  constructor() { super('Ending'); }

  create(data) {
    this.data = data || {};
    this.stage = 'crawl';
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000);
    this.crawlLayer = this.add.container(0, 0);

    if (this.data.abandoned) {
      this._showCredits();
      return;
    }

    const lines = crawlData.crawl;
    const startY = H + 80;
    let y = startY;
    this.lineObjs = [];
    lines.forEach(line => {
      if (!line) { y += 24; return; }
      const t = this.add.text(W / 2, y, line, textStyle(28, '#ffd43b', { align: 'center', wordWrap: { width: 820 } }))
        .setOrigin(0.5);
      this.crawlLayer.add(t);
      this.lineObjs.push(t);
      y += 56;
    });
    this.crawlTotal = y - startY;

    this.add.text(W / 2, 80, '大 战 肘 击 王', textStyle(40, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);

    this.tweens.add({
      targets: this.crawlLayer,
      y: -(this.crawlTotal + 200),
      duration: 20000,
      ease: 'Linear',
      onComplete: () => this._showCredits(),
    });

    this.input.on('pointerdown', () => {
      if (this.stage === 'crawl') {
        this.tweens.killAll();
        this._showCredits();
      }
    });
  }

  update() {
    // 星战字幕透视：越往上越小
    if (this.stage !== 'crawl' || !this.lineObjs) return;
    const layerY = this.crawlLayer.y;
    for (const t of this.lineObjs) {
      const wy = t.y + layerY;
      const k = Phaser.Math.Clamp(1.1 - (wy / H) * 0.5, 0.55, 1.1);
      t.setScale(k);
    }
  }

  _showCredits() {
    if (this.stage === 'credits') return;
    this.stage = 'credits';
    this.crawlLayer?.destroy(true);
    this.children.removeAll(true);

    this.add.rectangle(W / 2, H / 2, W, H, 0x000000);
    this.add.text(W / 2, 70, '制作组', textStyle(30, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);
    this.add.text(W / 2, 140, crawlData.credits.join('\n'), textStyle(16, '#adb5bd', { align: 'center', lineSpacing: 4 })).setOrigin(0.5, 0);

    this.add.text(W / 2, H - 150, `「${crawlData.whisper}」`, textStyle(22, '#f8f9fa', { fontStyle: 'italic' })).setOrigin(0.5);
    const stats = this.data.abandoned
      ? '你选择了放弃。故事没有走到最后。'
      : `第 ${this.data.gen || 1} 任起义军 · 倒下 ${this.data.deaths || 0} 次 · 终于走到了最后`;
    this.add.text(W / 2, H - 108, stats, textStyle(16, '#868e96')).setOrigin(0.5);

    addButton(this, W / 2, H - 50, 240, 52, '返回主菜单', () => this.scene.start('Menu'), { primary: true, fontSize: 20 });
  }
}
