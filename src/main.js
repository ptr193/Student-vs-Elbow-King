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
import { WeaponSelectScene } from './scenes/WeaponSelectScene.js';
import { CycleTransitionScene } from './scenes/CycleTransitionScene.js';
import { GameCompleteScene } from './scenes/GameCompleteScene.js';
import { AchievementsScene } from './scenes/AchievementsScene.js';
import { LeaderboardScene } from './scenes/LeaderboardScene.js';
import { CycleSelectScene } from './scenes/CycleSelectScene.js';

const audio = new AudioSystem();
audio.init();
window.addEventListener('pointerdown', () => audio.resume(), { passive: true });

const config = {
  type: Phaser.AUTO,
  parent: 'app',
  width: W,
  height: H,
  backgroundColor: '#05060c',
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
    WeaponSelectScene, CycleTransitionScene, GameCompleteScene,
    AchievementsScene, LeaderboardScene, CycleSelectScene,
  ],
};

const game = new Phaser.Game(config);
game.registry.set('audio', audio);
window.game = game;

// 安卓返回键：游戏中暂停 / 暂停中继续 / 其他界面回主菜单
window.addEventListener('nativeBack', () => {
  try {
    const mgr = game.scene;
    if (mgr.isActive('Pause')) {
      mgr.getScene('Pause')?._resume?.();
      return;
    }
    const gs = mgr.getScene('Game');
    if (mgr.isActive('Game') && gs && !gs.gameOver && !gs.won) {
      gs.pauseGame();
      return;
    }
    if (mgr.isActive('Menu')) return;
    mgr.getScenes(true).forEach(sc => { try { sc.scene.stop(); } catch (e) {} });
    mgr.start('Menu');
  } catch (e) {}
});

// 沉浸式全屏 / 旋转屏幕后刷新缩放
const refresh = () => { try { game.scale.refresh(); } catch (e) {} };
setTimeout(refresh, 300);
setTimeout(refresh, 1000);
window.addEventListener('resize', refresh);
window.addEventListener('orientationchange', () => setTimeout(refresh, 300));

export { game, audio };
