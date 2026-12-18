import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';

export class AboutScene extends Phaser.Scene {
  constructor() { super('About'); }

  create() {
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0c14);
    this.add.text(W / 2, 60, '关 于', textStyle(40, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);

    const lines = [
      '大战肘击王 · 起义军的最后一战',
      '',
      '俯视角双摇杆射击肉鸽。玩家扮演被推上战场的起义军，',
      '在几乎不可能获胜的战争中一路向前，挑战肘击王。',
      '',
      '操作：',
      '  移动：WASD / 方向键 / 左半屏虚拟摇杆',
      '  射击：鼠标左键 / 空格 / J / 右半屏虚拟摇杆（自动瞄准）',
      '  道具：1 / 2 / 3 或点击右下角道具栏',
      '  切换特殊弹：Q',
      '  暂停：ESC / 右上角暂停按钮',
      '',
      '死亡不是终点——下一任起义军会接过你的装备继续前进。',
      '',
      '素材：Kenney (CC0) UI 套件 / 图标 / 界面音效；角色与场景为程序化生成。',
    ];
    this.add.text(220, 130, lines.join('\n'), textStyle(18, '#dee2e6', { lineSpacing: 8 })).setOrigin(0, 0);

    addButton(this, 100, H - 46, 140, 44, '返回', () => this.scene.start('Menu'), { fontSize: 18 });
  }
}
