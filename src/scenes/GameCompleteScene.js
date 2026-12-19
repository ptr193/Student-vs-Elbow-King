import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';
import { loadMeta, saveMeta, formatTime } from '../core/save.js';
import cycleStory from '../data/cycle_story.json';

// 八周目终章结局：一切都过去了 → 游戏完结 → 完整制作组与致谢
export class GameCompleteScene extends Phaser.Scene {
  constructor() { super('GameComplete'); }

  create(data) {
    this.data = data || {};
    this.stage = 'lines';
    this.lineIdx = 0;
    const meta = loadMeta();
    meta.completed = true;
    meta.cycle = 1; // 完结后"开始征程"从一周目重新开始，可用周目选择重玩任意周目
    saveMeta(meta);
    this.audio = this.game.registry.get('audio');
    this.audio?.stopBgm();

    this.add.rectangle(W / 2, H / 2, W, H, 0x000000);
    if (this.textures.exists('art_ending')) {
      this.add.image(W / 2, H / 2, 'art_ending').setDisplaySize(W, H).setAlpha(0.5);
      this.add.rectangle(W / 2, H / 2, W, H, 0x05060c, 0.42);
    }
    // 一束阳光
    const sun = this.add.graphics();
    sun.fillStyle(0xffe8a0, 0.10);
    sun.fillCircle(W / 2, -60, 420);
    sun.fillStyle(0xffe8a0, 0.06);
    sun.fillCircle(W / 2, -60, 620);

    this.lineText = this.add.text(W / 2, H / 2 - 30, '', textStyle(34, '#fff3bf', {
      align: 'center', fontStyle: 'italic', wordWrap: { width: 900 },
    })).setOrigin(0.5).setAlpha(0);
    this.hint = this.add.text(W / 2, H - 36, '点击继续', textStyle(14, '#5c6370')).setOrigin(0.5);

    this.lines = cycleStory.complete.lines || ['一切都过去了。'];
    this.input.on('pointerdown', () => this._advance());
    this._showLine();
  }

  _showLine() {
    const text = this.lines[this.lineIdx];
    this.lineText.setText(text);
    this.lineText.setAlpha(0);
    this.tweens.add({ targets: this.lineText, alpha: 1, duration: 900 });
    this._timer = setTimeout(() => this._advance(), 3200);
  }

  _advance() {
    if (this.stage !== 'lines') return;
    if (this._timer) { clearTimeout(this._timer); this._timer = null; }
    this.lineIdx++;
    if (this.lineIdx >= this.lines.length) {
      this._showEnding();
    } else {
      this._showLine();
    }
  }

  _showEnding() {
    this.stage = 'ending';
    this.children.removeAll(true);
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000);
    if (this.textures.exists('art_ending')) {
      this.add.image(W / 2, H / 2, 'art_ending').setDisplaySize(W, H).setAlpha(0.42);
      this.add.rectangle(W / 2, H / 2, W, H, 0x05060c, 0.46);
    }
    this.add.text(W / 2, H / 2 - 70, cycleStory.complete.ending_title || '游 戏 完 结', textStyle(64, '#ffd43b', { fontStyle: 'bold' }))
      .setOrigin(0.5).setShadow(0, 0, '#ff006e', 22, true, true);
    const meta = loadMeta();
    const allTime = meta.records?.allCyclesTimeMs ? formatTime(meta.records.allCyclesTimeMs) : '—';
    this.add.text(W / 2, H / 2 + 6, `八周目全部通关 · 全周目用时 ${allTime}`, textStyle(18, '#dee2e6')).setOrigin(0.5);
    this.add.text(W / 2, H / 2 + 44, cycleStory.complete.thanks || '', textStyle(20, '#fff3bf', { fontStyle: 'italic' })).setOrigin(0.5);
    this.add.text(W / 2, H - 60, '点击查看制作组名单', textStyle(14, '#5c6370')).setOrigin(0.5);
    this._timer = setTimeout(() => this._showCredits(), 3200);
  }

  _showCredits() {
    if (this.stage === 'credits') return;
    this.stage = 'credits';
    if (this._timer) { clearTimeout(this._timer); this._timer = null; }
    this.children.removeAll(true);
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000);
    if (this.textures.exists('art_ending')) {
      this.add.image(W / 2, H / 2, 'art_ending').setDisplaySize(W, H).setAlpha(0.26);
      this.add.rectangle(W / 2, H / 2, W, H, 0x05060c, 0.58);
    }
    this.add.text(W / 2, 70, '制 作 组', textStyle(34, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);
    const lines = cycleStory.complete.credits || [];
    this.add.text(W / 2, 140, lines.join('\n'), textStyle(18, '#dee2e6', { align: 'center', lineSpacing: 8 })).setOrigin(0.5, 0);

    const audio = this.audio;
    addButton(this, W / 2 - 160, H - 56, 260, 52, '周目选择', () => {
      audio?.stopBgm();
      this.scene.start('CycleSelect');
    }, { primary: true, fontSize: 20 });
    addButton(this, W / 2 + 160, H - 56, 260, 52, '返回主菜单', () => {
      audio?.stopBgm();
      this.scene.start('Menu');
    }, { fontSize: 20 });
  }

  update() {}
}
