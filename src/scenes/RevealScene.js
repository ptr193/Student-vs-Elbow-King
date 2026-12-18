import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { textStyle } from '../core/ui.js';

// 身份揭示过场（击败审判台后触发）
export class RevealScene extends Phaser.Scene {
  constructor() { super('Reveal'); }

  create() {
    this.lines = [
      '判决书缓缓展开……',
      '上面写着你的名字，和你的来历。',
      '「你曾是肘击王最得意的门生。」',
      '起义军：原来……我竟然是……',
      '但审判台已经碎了。前面的路，还要继续走。',
    ];
    this.index = 0;
    this.done = false;

    this.add.rectangle(W / 2, H / 2, W, H, 0x05060c, 0.92);
    this.add.image(W / 2, H / 2, 'ui_panel').setDisplaySize(820, 380);

    this.add.text(W / 2, H / 2 - 140, '判 决 书', textStyle(30, '#ffd43b', { fontStyle: 'bold' }))
      .setOrigin(0.5).setShadow(0, 0, '#cc5de8', 14, true, true);

    this.lineText = this.add.text(W / 2, H / 2 - 20, '', textStyle(26, '#f8f9fa', {
      align: 'center', wordWrap: { width: 720 },
    })).setOrigin(0.5);

    this.hint = this.add.text(W / 2, H / 2 + 140, '点击继续', textStyle(15, '#868e96')).setOrigin(0.5);

    this.input.on('pointerdown', () => this._advance());
    this.input.keyboard?.on('keydown-SPACE', () => this._advance());
    this.input.keyboard?.on('keydown-ENTER', () => this._advance());

    this._show();
  }

  _show() {
    this.lineText.setText(this.lines[this.index]);
    this.lineText.setAlpha(0);
    this.tweens.add({ targets: this.lineText, alpha: 1, duration: 300 });
  }

  _advance() {
    if (this.done) return;
    this.index++;
    if (this.index >= this.lines.length) {
      this._finish();
    } else {
      this._show();
    }
  }

  _finish() {
    if (this.done) return;
    this.done = true;
    const game = this.scene.get('Game');
    this.scene.stop('Reveal');
    game.onRevealDone();
  }
}
