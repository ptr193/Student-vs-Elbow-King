import Phaser from 'phaser';
import { generateAllTextures } from '../core/textures.js';
import { W, H } from '../core/constants.js';
import { textStyle } from '../core/ui.js';
import { ART_IMAGES, VIDEO_ASSETS } from '../core/artAssets.js';

// Kenney CC0 素材（UI 套件 / 图标 / 界面音效）
import btnYellow from '../assets/kenney/ui/btn_yellow.png';
import btnBlue from '../assets/kenney/ui/btn_blue.png';
import btnGrey from '../assets/kenney/ui/btn_grey.png';
import sliderGrey from '../assets/kenney/ui/slider_grey.png';
import sliderColor from '../assets/kenney/ui/slider_color.png';
import iconPause from '../assets/kenney/icons/pause.png';
import iconMusicOn from '../assets/kenney/icons/musicOn.png';
import iconMusicOff from '../assets/kenney/icons/musicOff.png';
import iconInfo from '../assets/kenney/icons/information.png';
import iconTrophy from '../assets/kenney/icons/trophy.png';
import iconMedal from '../assets/kenney/icons/medal1.png';
import iconLocked from '../assets/kenney/icons/locked.png';
import iconUnlocked from '../assets/kenney/icons/unlocked.png';
import iconStar from '../assets/kenney/icons/star.png';
import iconTarget from '../assets/kenney/icons/target.png';
import iconGear from '../assets/kenney/icons/gear.png';
import iconHome from '../assets/kenney/icons/home.png';
import iconCheck from '../assets/kenney/icons/checkmark.png';
import iconCross from '../assets/kenney/icons/cross.png';
import iconArrowRight from '../assets/kenney/icons/arrowRight.png';
import iconArrowLeft from '../assets/kenney/icons/arrowLeft.png';

export const KENNEY_IMAGES = {
  k_btn_yellow: btnYellow,
  k_btn_blue: btnBlue,
  k_btn_grey: btnGrey,
  k_slider_grey: sliderGrey,
  k_slider_color: sliderColor,
  k_icon_pause: iconPause,
  k_icon_music_on: iconMusicOn,
  k_icon_music_off: iconMusicOff,
  k_icon_info: iconInfo,
  k_icon_trophy: iconTrophy,
  k_icon_medal: iconMedal,
  k_icon_locked: iconLocked,
  k_icon_unlocked: iconUnlocked,
  k_icon_star: iconStar,
  k_icon_target: iconTarget,
  k_icon_gear: iconGear,
  k_icon_home: iconHome,
  k_icon_check: iconCheck,
  k_icon_cross: iconCross,
  k_icon_arrow_right: iconArrowRight,
  k_icon_arrow_left: iconArrowLeft,
};

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    // 加载 Kenney CC0 素材
    Object.entries(KENNEY_IMAGES).forEach(([key, url]) => {
      this.load.image(key, url);
    });
    // 加载高清像素画立绘 / CG（AI 生成）
    Object.entries(ART_IMAGES).forEach(([key, url]) => {
      this.load.image(key, url);
    });
    // 加载开场动画视频
    Object.entries(VIDEO_ASSETS).forEach(([key, url]) => {
      this.load.video(key, url);
    });
  }

  create() {
    this.add.rectangle(W / 2, H / 2, W, H, 0x05060c);
    this.add.text(W / 2, H / 2 - 40, '大战肘击王', textStyle(64, '#ffd43b', { fontStyle: 'bold' }))
      .setOrigin(0.5).setShadow(0, 0, '#ff006e', 20, true, true);
    const tip = this.add.text(W / 2, H / 2 + 40, '正在生成战场……', textStyle(20, '#adb5bd')).setOrigin(0.5);

    // 生成全部程序化纹理（角色 / 怪物 / BOSS / 道具图标 / 背景）
    generateAllTextures(this);

    this.time.delayedCall(200, () => {
      tip.destroy();
      this.scene.start('Menu');
    });
  }
}
