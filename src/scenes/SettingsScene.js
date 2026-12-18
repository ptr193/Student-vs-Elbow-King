import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';
import { loadSettings, saveSettings, defaultSettings } from '../core/save.js';

export class SettingsScene extends Phaser.Scene {
  constructor() { super('Settings'); }

  create() {
    this.settings = loadSettings();
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0c14);
    this.add.text(W / 2, 60, '设 置', textStyle(40, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);
    this.rows = [];

    const addRow = (label, key, format, step, min, max) => {
      const y = 160 + this.rows.length * 84;
      this.add.text(280, y, label, textStyle(22, '#dee2e6')).setOrigin(0, 0.5);
      const val = this.add.text(700, y, format(this.settings[key]), textStyle(22, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);
      addButton(this, 800, y, 56, 46, '－', () => this._change(key, -step, min, max, format, val), { fontSize: 22 });
      addButton(this, 870, y, 56, 46, '＋', () => this._change(key, step, min, max, format, val), { fontSize: 22 });
      this.rows.push({ key, val, format });
    };

    addRow('BGM 音量', 'bgmVolume', v => Math.round(v * 100) + '%', 0.1, 0, 1);
    addRow('音效音量', 'sfxVolume', v => Math.round(v * 100) + '%', 0.1, 0, 1);
    addRow('屏幕震动', 'shake', v => (v ? '开' : '关'), 1, 0, 1);
    addRow('粒子效果', 'particles', v => (v === 'full' ? '全部' : '简化'), 1, 0, 1);
    addRow('摇杆大小', 'joystickSize', v => Math.round(v * 100) + '%', 0.1, 0.8, 1.2);

    addButton(this, 100, H - 46, 140, 44, '返回', () => this.scene.start('Menu'), { fontSize: 18 });
    addButton(this, W - 100, H - 46, 140, 44, '恢复默认', () => {
      this.settings = defaultSettings();
      saveSettings(this.settings);
      this.scene.restart();
    }, { fontSize: 18 });
  }

  _change(key, delta, min, max, format, valText) {
    let v = this.settings[key];
    if (typeof v === 'boolean') v = !v;
    else v = Math.min(max, Math.max(min, Math.round((v + delta) * 10) / 10));
    this.settings[key] = v;
    valText.setText(format(v));
    saveSettings(this.settings);
    const audio = this.game.registry.get('audio');
    audio?.applySettings();
  }
}
