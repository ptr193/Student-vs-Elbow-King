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
    this.fillGfx = this.add.graphics();
    let rowIndex = 0;
    const rowY = () => 160 + (rowIndex++) * 92;

    const addSliderRow = (label, key, format, step, min, max) => {
      const y = rowY();
      this.add.text(240, y, label, textStyle(22, '#dee2e6')).setOrigin(0, 0.5);

      // Kenney 滑块轨道 + 自绘黄色进度（Canvas 渲染器不支持 tint，用 Graphics 保证颜色）
      if (this.textures.exists('k_slider_grey')) {
        this.add.image(640, y, 'k_slider_grey').setDisplaySize(260, 22);
        this.rows.push({ key, y });
      }

      const val = this.add.text(830, y, format(this.settings[key]), textStyle(20, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);
      addButton(this, 900, y, 54, 44, '－', () => this._change(key, -step, min, max, format, val), { fontSize: 20, variant: 'k_btn_grey' });
      addButton(this, 964, y, 54, 44, '＋', () => this._change(key, step, min, max, format, val), { fontSize: 20, variant: 'k_btn_grey' });
    };

    const addToggleRow = (label, key, onText, offText) => {
      const y = rowY();
      this.add.text(240, y, label, textStyle(22, '#dee2e6')).setOrigin(0, 0.5);
      const val = this.add.text(830, y, this.settings[key] ? onText : offText, textStyle(20, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);
      const iconKey = this.settings[key] ? 'k_icon_check' : 'k_icon_cross';
      const icon = this.textures.exists(iconKey)
        ? this.add.image(885, y, iconKey).setDisplaySize(28, 28)
        : null;
      addButton(this, 960, y, 120, 44, '切换', () => {
        this.settings[key] = !this.settings[key];
        val.setText(this.settings[key] ? onText : offText);
        if (icon) icon.setTexture(this.settings[key] ? 'k_icon_check' : 'k_icon_cross');
        saveSettings(this.settings);
      }, { fontSize: 18, variant: 'k_btn_grey' });
    };

    addSliderRow('BGM 音量', 'bgmVolume', v => Math.round(v * 100) + '%', 0.1, 0, 1);
    addSliderRow('音效音量', 'sfxVolume', v => Math.round(v * 100) + '%', 0.1, 0, 1);
    addToggleRow('屏幕震动', 'shake', '开', '关');
    addToggleRow('粒子效果', 'particles', '全部', '简化');
    addSliderRow('摇杆大小', 'joystickSize', v => Math.round(v * 100) + '%', 0.1, 0.8, 1.2);

    // 语言切换（中文 / English）
    {
      const y = rowY();
      this.add.text(240, y, '语言 / Language', textStyle(22, '#dee2e6')).setOrigin(0, 0.5);
      const langVal = this.add.text(830, y, this.settings.lang === 'en' ? 'English' : '中文', textStyle(20, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);
      addButton(this, 960, y, 120, 44, '切换', () => {
        this.settings.lang = this.settings.lang === 'en' ? 'zh' : 'en';
        langVal.setText(this.settings.lang === 'en' ? 'English' : '中文');
        saveSettings(this.settings);
      }, { fontSize: 18, variant: 'k_btn_grey' });
    }

    this._refreshSliders();

    addButton(this, 100, H - 46, 140, 44, '返回', () => this.scene.start('Menu'), { fontSize: 18 });
    addButton(this, W - 110, H - 46, 160, 44, '恢复默认', () => {
      this.settings = defaultSettings();
      saveSettings(this.settings);
      this.scene.restart();
    }, { fontSize: 18, variant: 'k_btn_grey' });
  }

  _refreshSliders() {
    if (!this.fillGfx) return;
    this.fillGfx.clear();
    this.rows.forEach(r => {
      const v = this.settings[r.key];
      const pct = Math.max(0, Math.min(1, (v - 0) / 1));
      const w = Math.max(2, 260 * pct);
      this.fillGfx.fillStyle(0xffd43b, 0.95);
      this.fillGfx.fillRoundedRect(510, r.y - 9, w, 18, 9);
    });
  }

  _change(key, delta, min, max, format, valText) {
    let v = this.settings[key];
    if (typeof v === 'boolean') v = !v;
    else v = Math.min(max, Math.max(min, Math.round((v + delta) * 10) / 10));
    this.settings[key] = v;
    valText.setText(format(v));
    saveSettings(this.settings);
    this._refreshSliders();
    const audio = this.game.registry.get('audio');
    audio?.applySettings();
  }
}
