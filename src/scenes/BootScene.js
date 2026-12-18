import Phaser from 'phaser';
import { generateAllTextures } from '../core/textures.js';
import { W, H } from '../core/constants.js';
import { textStyle } from '../core/ui.js';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  create() {
    const bg = this.add.rectangle(W / 2, H / 2, W, H, 0x05060c);
    this.add.text(W / 2, H / 2 - 40, '大战肘击王', textStyle(64, '#ffd43b', { fontStyle: 'bold' }))
      .setOrigin(0.5).setShadow(0, 0, '#ff006e', 20, true, true);
    const tip = this.add.text(W / 2, H / 2 + 40, '正在生成战场……', textStyle(20, '#adb5bd')).setOrigin(0.5);

    // 生成全部程序化纹理
    generateAllTextures(this);

    this.time.delayedCall(200, () => {
      tip.destroy();
      this.scene.start('Menu');
    });
  }
}
