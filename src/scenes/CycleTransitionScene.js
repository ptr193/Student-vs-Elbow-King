import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';
import cycleStory from '../data/cycle_story.json';

// 周目过渡画面：当前周目淡出 → 下一周目标题与引言 → 进入下一周目
export class CycleTransitionScene extends Phaser.Scene {
  constructor() { super('CycleTransition'); }

  create(data) {
    this.next = Math.max(2, Math.min(8, data?.next || 2));
    this.done = false;
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000);
    const artKey = this.next >= 8 ? 'art_ending' : 'art_intro';
    if (this.textures.exists(artKey)) {
      this.add.image(W / 2, H / 2, artKey).setDisplaySize(W, H).setAlpha(0.24);
      this.add.rectangle(W / 2, H / 2, W, H, 0x05060c, 0.35);
    }
    const info = (cycleStory.transitions && cycleStory.transitions[String(this.next)]) || {
      title: `第 ${this.next} 周目`, quote: '……',
    };

    // 倒放/淡入效果
    this.oldText = this.add.text(W / 2, H / 2 - 60, `第 ${this.next - 1} 周目`, textStyle(34, '#5c6370'))
      .setOrigin(0.5).setAlpha(1);
    this.tweens.add({ targets: this.oldText, alpha: 0, duration: 900 });

    this.title = this.add.text(W / 2, H / 2 - 40, info.title, textStyle(46, '#ffd43b', { fontStyle: 'bold' }))
      .setOrigin(0.5).setAlpha(0);
    this.tweens.add({ targets: this.title, alpha: 1, duration: 1100, delay: 700 });
    this.quote = this.add.text(W / 2, H / 2 + 40, `「${info.quote}」`, textStyle(24, '#dee2e6', { fontStyle: 'italic' }))
      .setOrigin(0.5).setAlpha(0);
    this.tweens.add({ targets: this.quote, alpha: 1, duration: 1100, delay: 1500 });

    this.hint = this.add.text(W / 2, H - 40, '点击继续', textStyle(14, '#5c6370')).setOrigin(0.5);

    this.input.on('pointerdown', () => this._go());
    this._timer = setTimeout(() => this._go(), 3600);
    this.events.once('shutdown', () => { if (this._timer) clearTimeout(this._timer); });
  }

  _go() {
    if (this.done) return;
    this.done = true;
    if (this._timer) clearTimeout(this._timer);
    const audio = this.game.registry.get('audio');
    audio?.stopBgm();
    this.scene.start('Game', { cycle: this.next });
  }
}
