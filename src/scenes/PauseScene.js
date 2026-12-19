import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, addOverlay, textStyle } from '../core/ui.js';
import { getWeaponById } from '../systems/RunManager.js';
import { t } from '../core/i18n.js';

export class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }

  create() {
    const game = this.scene.get('Game');
    this.gameScene = game;
    this.resuming = false;
    this.audio = this.game.registry.get('audio');
    this.audio?.duckBgm?.(true);

    addOverlay(this, 0.75, 0);
    this.add.image(W / 2, H / 2, 'ui_panel').setDisplaySize(640, 500);

    this.add.text(W / 2, H / 2 - 196, t('pause'), textStyle(44, '#ffd43b', { fontStyle: 'bold' }))
      .setOrigin(0.5).setShadow(0, 0, '#ff006e', 14, true, true);

    const elapsed = Math.floor((performance.now() - (game.run?.startTime || performance.now())) / 1000);
    const m = Math.floor(elapsed / 60);
    const s = elapsed % 60;
    const skills = (game.run?.skills || []).map(sk => sk.name).join(' / ') || '—';
    const weapon = getWeaponById(game.run?.weapon || 'pistol').name;
    const info = [
      `存活时间：${m}:${String(s).padStart(2, '0')}　　第 ${game.cycle || 1} 周目`,
      `当前区域：${game.run?.area?.sub || ''} ${game.run?.area?.subName || ''} · 第 ${(game.run?.roomIndex || 0) + 1} 间`,
      `武器：${weapon}　　被动技能：${skills}`,
      `已收集道具：${(game.run?.inventory || []).map(i => i.name).join('、') || '无'}`,
    ];
    this.add.text(W / 2, H / 2 - 118, info.join('\n'), textStyle(16, '#dee2e6', { align: 'center', lineSpacing: 8 })).setOrigin(0.5, 0);

    addButton(this, W / 2, H / 2 + 34, 300, 52, t('resume'), () => this._resume(), { primary: true, fontSize: 22 });
    addButton(this, W / 2, H / 2 + 100, 300, 52, t('restart'), () => this._restart(), { fontSize: 20 });
    addButton(this, W / 2, H / 2 + 166, 300, 52, t('toMenu'), () => this._toMenu(), { fontSize: 20 });

    this.countdownText = this.add.text(W / 2, H / 2 + 34, '', textStyle(30, '#ffd43b', { fontStyle: 'bold' }))
      .setOrigin(0.5).setDepth(120).setVisible(false);

    this.input.keyboard?.on('keydown-ESC', () => this._resume());
  }

  // 恢复：1 秒倒计时缓冲
  _resume() {
    if (this.resuming) return;
    this.resuming = true;
    this.audio?.button();
    this.countdownText.setVisible(true).setText(t('ready'));
    setTimeout(() => {
      this.countdownText?.setText(t('go'));
      setTimeout(() => {
        try {
          this.audio?.duckBgm?.(false);
          this.scene.stop('Pause');
          this.scene.resume('Game');
          this.gameScene.audio?.button();
        } catch (e) {}
      }, 350);
    }, 650);
  }

  _restart() {
    this.audio?.button();
    this.audio?.duckBgm?.(false);
    const cycle = this.gameScene.cycle || 1;
    const weapon = this.gameScene.run?.weapon;
    this.scene.stop('Pause');
    this.scene.stop('Hud');
    this.scene.stop('Game');
    this.scene.start('Game', { cycle, weapon });
  }

  _toMenu() {
    this.audio?.button();
    this.audio?.duckBgm?.(false);
    this.scene.stop('Pause');
    this.scene.stop('Hud');
    this.scene.stop('Game');
    this.scene.start('Menu');
  }
}
