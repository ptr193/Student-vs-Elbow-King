import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, addOverlay, textStyle } from '../core/ui.js';

export class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }

  create() {
    const game = this.scene.get('Game');
    this.gameScene = game;
    addOverlay(this, 0.75, 0);
    this.add.image(W / 2, H / 2, 'ui_panel').setDisplaySize(600, 440);

    this.add.text(W / 2, H / 2 - 170, '暂 停', textStyle(48, '#ffd43b', { fontStyle: 'bold' }))
      .setOrigin(0.5).setShadow(0, 0, '#ff006e', 14, true, true);

    const elapsed = Math.floor((performance.now() - (game.run?.startTime || performance.now())) / 1000);
    const m = Math.floor(elapsed / 60);
    const s = elapsed % 60;
    const info = [
      `存活时间：${m}:${String(s).padStart(2, '0')}`,
      `第 ${game.cycle || 1} 周目 · 当前区域：${game.run?.area?.sub || ''} ${game.run?.area?.subName || ''}`,
      `第 ${(game.run?.roomIndex || 0) + 1} 间`,
      `已收集道具：${(game.run?.inventory || []).map(i => i.name).join('、') || '无'}`,
    ];
    this.add.text(W / 2, H / 2 - 100, info.join('\n'), textStyle(18, '#dee2e6', { align: 'center', lineSpacing: 8 })).setOrigin(0.5, 0);

    addButton(this, W / 2, H / 2 + 60, 280, 54, '继续游戏', () => this._resume(), { primary: true });
    addButton(this, W / 2, H / 2 + 130, 280, 54, '返回主菜单', () => this._toMenu());

    this.input.keyboard?.on('keydown-ESC', () => this._resume());
  }

  _resume() {
    this.scene.stop('Pause');
    this.scene.resume('Game');
    this.gameScene.audio?.button();
  }

  _toMenu() {
    this.gameScene.audio?.button();
    this.scene.stop('Pause');
    this.scene.stop('Hud');
    this.scene.stop('Game');
    this.scene.start('Menu');
  }
}
