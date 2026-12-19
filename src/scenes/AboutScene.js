import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';

export class AboutScene extends Phaser.Scene {
  constructor() { super('About'); }

  create() {
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0c14);
    this.add.text(W / 2, 60, '关 于', textStyle(40, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);

    const lines = [
      '大战肘击王 · 起义军的最后一战（v2.0 周目剧情完整版）',
      '',
      '俯视角双摇杆射击肉鸽。玩家扮演被推上战场的起义军，',
      '在几乎不可能获胜的战争中一路向前，挑战肘击王。',
      '',
      '操作：',
      '  移动：WASD / 方向键 / 左半屏虚拟摇杆',
      '  射击：鼠标左键 / 空格 / J / 右半屏虚拟摇杆（自动瞄准）',
      '  道具：1 / 2 / 3 或点击右下角道具栏',
      '  切换特殊弹：Q　　暂停：ESC / 右上角暂停按钮',
      '',
      '内容：3 大章 5 区域 · 6 杂兵 + 6 精英怪 · 6 小 BOSS + 3 关卡 BOSS + 肘击王',
      '      4 种武器 · 18 种道具 · 8 种特殊子弹 · 15 种被动技能 · 20 个成就',
      '      黑暗层 / 挑战层 / 宝箱层 / 分岔路 · 死亡传承 · 三败结局',
      '      八周目剧情：虚影引路 · 同学追击 · 未来妻子 · 一生分水岭 · 回忆重放 · 完结',
      '',
      '素材：Kenney (CC0) UI 套件 / 图标 / 界面音效；主视觉、过场 CG、10 位 BOSS 立绘与 20 张透明通道（Alpha）角色贴纸由 AI 生成；',
      '      开场动画由 AI 生成（Seedance）；游戏内像素角色与场景为程序化绘制；7 首 OGG 背景音乐为离线合成；音效为程序化生成。',
    ];
    this.add.text(150, 120, lines.join('\n'), textStyle(16, '#dee2e6', { lineSpacing: 7 })).setOrigin(0, 0);

    addButton(this, 100, H - 46, 140, 44, '返回', () => this.scene.start('Menu'), { fontSize: 18 });
  }
}
