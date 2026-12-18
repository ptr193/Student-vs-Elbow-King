import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, addOverlay, textStyle } from '../core/ui.js';
import { loadMeta, saveMeta, rebelDisplay } from '../core/save.js';

export class EndScene extends Phaser.Scene {
  constructor() { super('End'); }

  create(data) {
    this.stats = data || {};
    const meta = loadMeta();
    addOverlay(this, 0.88, 0);
    this.add.image(W / 2, H / 2, 'ui_panel').setDisplaySize(760, 560);

    const s = this.stats;
    this.add.text(W / 2, 150, `第 ${s.gen} 任起义军 倒下了`, textStyle(40, '#fa5252', { fontStyle: 'bold' }))
      .setOrigin(0.5).setShadow(0, 0, '#ff006e', 12, true, true);

    const lines = [
      `倒在：${s.roomName || '未知'} · 第 ${(s.roomIndex || 0) + 1} 间`,
      `死于：${s.killedBy || '敌人'}`,
      `携带金币：${s.gold || 0}`,
      `被动技能：${s.skill || '—'}`,
      `道具：${(s.items && s.items.length) ? s.items.join('、') : '无'}`,
      `背诵诗句：${s.poems || 0} 首`,
      `存活时间：${Math.floor((s.timeMs || 0) / 1000)} 秒`,
    ];
    this.add.text(W / 2, 210, lines.join('\n'), textStyle(18, '#dee2e6', { align: 'center', lineSpacing: 10 })).setOrigin(0.5, 0);

    if (s.threeDefeat) {
      this._threeDefeat(meta);
      return;
    }

    // 下一位起义军
    const nextText = `下一任：${rebelDisplay(meta)}`;
    this.add.text(W / 2, 470, nextText, textStyle(18, '#cc5de8')).setOrigin(0.5);
    this.add.text(W / 2, 500, '前人的装备与金币，会在你走到他倒下的地方时传承给你。', textStyle(15, '#868e96')).setOrigin(0.5);

    addButton(this, W / 2, 570, 300, 58, '传承接力', () => {
      this.scene.start('Game');
    }, { primary: true, fontSize: 24 });
  }

  _threeDefeat(meta) {
    this.add.text(W / 2, 470, '你跪倒在地。肘击王的影子笼罩下来。', textStyle(20, '#f8f9fa')).setOrigin(0.5);
    this.add.text(W / 2, 506, '「我真的……失败了吗？」', textStyle(20, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);

    addButton(this, W / 2 - 170, 580, 280, 58, '放 弃', () => {
      this.scene.start('Ending', { abandoned: true, gen: meta.gen, deaths: meta.deaths });
    }, { fontSize: 22 });

    addButton(this, W / 2 + 170, 580, 280, 58, '不放弃', () => {
      const m = loadMeta();
      m.faith = true;
      m.threeDefeat = 0;
      saveMeta(m);
      this.scene.start('Game', { retryRoom: this.stats.roomIndex, grantFaith: true });
    }, { primary: true, fontSize: 22 });
  }
}
