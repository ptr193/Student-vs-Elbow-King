import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';
import narrative from '../data/opening_narrative.json';

export class IntroScene extends Phaser.Scene {
  constructor() { super('Intro'); }

  create() {
    this.index = 0;
    this.paragraphs = narrative.paragraphs;
    this.add.rectangle(W / 2, H / 2, W, H, 0x05060c);

    this.title = this.add.text(W / 2, 120, narrative.title, textStyle(34, '#ffd43b', { fontStyle: 'bold' }))
      .setOrigin(0.5).setShadow(0, 0, '#ff006e', 14, true, true);

    this.text = this.add.text(W / 2, H / 2, '', textStyle(30, '#f8f9fa', { align: 'center', wordWrap: { width: 900 } }))
      .setOrigin(0.5);

    this.hint = this.add.text(W / 2, H - 70, '点击继续', textStyle(16, '#868e96')).setOrigin(0.5);

    addButton(this, W - 100, H - 56, 140, 44, '跳过', () => this._finish(), { fontSize: 18, depth: 50 });

    this.input.on('pointerdown', () => this._advance());
    this.input.keyboard?.on('keydown-SPACE', () => this._advance());

    this._show();
  }

  _show() {
    const str = this.paragraphs[this.index];
    this.text.setText(str);
    this.text.setAlpha(0);
    this.tweens.add({ targets: this.text, alpha: 1, duration: 450 });
    this.hint.setVisible(true);
  }

  _advance() {
    if (this.finishing) return;
    this.index++;
    if (this.index >= this.paragraphs.length) {
      this._finish();
    } else {
      this._show();
    }
  }

  _finish() {
    if (this.finishing) return;
    this.finishing = true;
    this.scene.start('WeaponSelect', { cycle: 1 });
  }
}
