import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';
import dialogs from '../data/succession_dialogs.json';

// 传承空间：到达上一任倒下之处时触发
export class InheritScene extends Phaser.Scene {
  constructor() { super('Inherit'); }

  create(data) {
    this.inheritData = data?.data || null;
    const gen = this.inheritData?.gen || 1;

    // 白色虚空
    this.add.rectangle(W / 2, H / 2, W, H, 0xdfe3ea, 1);
    const glow = this.add.graphics();
    glow.fillStyle(0xffffff, 0.9);
    glow.fillCircle(W / 2, H / 2, 300);

    // 上一任虚影
    const ghost = this.add.image(W / 2, H / 2 - 40, 'player').setDisplaySize(150, 200).setAlpha(0.35).setTint(0x6b7280);
    this.tweens.add({ targets: ghost, alpha: 0.15, duration: 1800, yoyo: true, repeat: -1 });

    // 选一段符合代数的遗言
    const list = dialogs.dialogs.filter(d => gen >= d.minGen);
    const pick = list[list.length - 1] || dialogs.dialogs[0];
    this.lines = pick.lines;
    this.lineIndex = 0;

    this.title = this.add.text(W / 2, 90, `第 ${gen} 任起义军 的虚影`, textStyle(30, '#343a40', { fontStyle: 'bold' })).setOrigin(0.5);
    this.lineText = this.add.text(W / 2, H / 2 + 130, '', textStyle(26, '#212529', { align: 'center', wordWrap: { width: 880 } })).setOrigin(0.5);
    this.hint = this.add.text(W / 2, H - 70, '点击继续', textStyle(16, '#6b7280')).setOrigin(0.5);

    this.input.on('pointerdown', () => this._advance());
    this.input.keyboard?.on('keydown-SPACE', () => this._advance());

    this._show();
  }

  _show() {
    this.lineText.setText(this.lines[this.lineIndex]);
    this.lineText.setAlpha(0);
    this.tweens.add({ targets: this.lineText, alpha: 1, duration: 350 });
  }

  _advance() {
    if (this.done) return;
    this.lineIndex++;
    if (this.lineIndex >= this.lines.length) {
      this._finish();
    } else {
      this._show();
    }
  }

  _finish() {
    if (this.done) return;
    this.done = true;
    const game = this.scene.get('Game');
    this.scene.stop('Inherit');
    game.applyInheritance(this.inheritData);
  }
}
