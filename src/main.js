import Phaser from 'phaser';
import { W, H } from './core/constants.js';
import { AudioSystem } from './core/audio.js';
import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { IntroScene } from './scenes/IntroScene.js';
import { GameScene } from './scenes/GameScene.js';
import { HudScene } from './scenes/HudScene.js';
import { PauseScene } from './scenes/PauseScene.js';
import { EndScene } from './scenes/EndScene.js';
import { InheritScene } from './scenes/InheritScene.js';
import { RevealScene } from './scenes/RevealScene.js';
import { EndingScene } from './scenes/EndingScene.js';
import { CodexScene } from './scenes/CodexScene.js';
import { CollectionScene } from './scenes/CollectionScene.js';
import { SettingsScene } from './scenes/SettingsScene.js';
import { AboutScene } from './scenes/AboutScene.js';

const audio = new AudioSystem();
audio.init();
window.addEventListener('pointerdown', () => audio.resume(), { passive: true });

const config = {
  type: Phaser.AUTO,
  parent: 'app',
  width: W,
  height: H,
  // 透明画布：体素场景由底层 Three.js 渲染，Phaser 只绘制 UI / HUD / 预警层
  transparent: true,
  scale: {
    // 横屏 16:9：任意屏幕上等比缩放居中，不拉伸、不裁切
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    expandParent: false,
    orientation: Phaser.Scale.Orientation.LANDSCAPE,
  },
  input: {
    activePointers: 4, // 支持多点触控：左摇杆移动 + 右摇杆瞄准射击
  },
  render: {
    antialias: false,
    pixelArt: true,
    roundPixels: true,
    powerPreference: 'high-performance',
  },
  scene: [
    BootScene, MenuScene, IntroScene, GameScene, HudScene, PauseScene,
    EndScene, InheritScene, RevealScene, EndingScene, CodexScene, CollectionScene,
    SettingsScene, AboutScene,
  ],
};

const game = new Phaser.Game(config);
game.registry.set('audio', audio);
window.game = game;

// 沉浸式全屏 / 旋转屏幕后刷新缩放
const refresh = () => { try { game.scale.refresh(); } catch (e) {} };
setTimeout(refresh, 300);
setTimeout(refresh, 1000);
window.addEventListener('resize', refresh);
window.addEventListener('orientationchange', () => setTimeout(refresh, 300));

export { game, audio };
