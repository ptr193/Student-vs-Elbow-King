import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { addButton, addOverlay, textStyle } from '../core/ui.js';
import { loadMeta, saveMeta, rebelDisplay } from '../core/save.js';

const CLOSING_LINES = [
  '她们倒下了，但她们的勇气没有倒下。',
  '下一任，会带着你的装备继续走下去。',
  '你走过的每一间房，都为后来者点亮了路。',
  '钟声仍在催促，而脚步从未停下。',
  '排名表上的数字会消失，但你的名字不会。',
];

export class EndScene extends Phaser.Scene {
  constructor() { super('End'); }

  create(data) {
    this.stats = data || {};
    const meta = loadMeta();
    addOverlay(this, 0.88, 0);
    this.add.image(W / 2, H / 2, 'ui_panel').setDisplaySize(780, 610);

    const s = this.stats;
    this.add.text(W / 2, 120, `第 ${s.gen} 任起义军 倒下了`, textStyle(38, '#fa5252', { fontStyle: 'bold' }))
      .setOrigin(0.5).setShadow(0, 0, '#ff006e', 12, true, true);

    const bossText = (s.bosses && s.bosses.length) ? s.bosses.join('、') : '无';
    const lines = [
      `倒在：${s.roomName || '未知'}（${s.areaName || ''}）· 第 ${(s.roomIndex || 0) + 1} 间`,
      `死于：${s.killedBy || '敌人'}　已击败 BOSS：${bossText}`,
      `命中率：${s.hitRate ?? 0}%（${s.shotsHit ?? 0} / ${s.shotsFired ?? 0} 发）`,
      `携带金币：${s.gold || 0}　被动技能：${s.skill || '—'}`,
      `道具：${(s.items && s.items.length) ? s.items.join('、') : '无'}`,
      `背诵诗句：${s.poems || 0} 首　存活时间：${Math.floor((s.timeMs || 0) / 1000)} 秒`,
    ];
    this.add.text(W / 2, 162, lines.join('\n'), textStyle(17, '#dee2e6', { align: 'center', lineSpacing: 9 })).setOrigin(0.5, 0);

    // 叙事收尾文字
    const closing = CLOSING_LINES[Math.floor(Math.random() * CLOSING_LINES.length)];
    this.add.text(W / 2, 372, `「${closing}」`, textStyle(18, '#ffd43b', { fontStyle: 'italic' })).setOrigin(0.5);

    // Meta 进度
    const codexTotal = 8 + 7 + 5;
    const codexGot = Object.keys(meta.codex.enemies || {}).length
      + Object.keys(meta.codex.bosses || {}).length
      + Object.keys(meta.codex.npcs || {}).length;
    const progress = `图鉴完成度：${codexGot} / ${codexTotal}　诗句收藏：${meta.totalPoems || 0} 首　通关次数：${meta.clearedRuns || 0}`;
    this.add.text(W / 2, 406, progress, textStyle(14, '#868e96')).setOrigin(0.5);

    if (s.threeDefeat) {
      this._threeDefeat(meta);
      return;
    }

    // 下一位起义军
    const nextText = `下一任：${rebelDisplay(meta)}`;
    this.add.text(W / 2, 446, nextText, textStyle(18, '#cc5de8')).setOrigin(0.5);
    this.add.text(W / 2, 474, '前人的装备与金币，会在你走到他倒下的地方时传承给你。', textStyle(15, '#868e96')).setOrigin(0.5);

    addButton(this, W / 2 - 150, 556, 260, 56, '传承接力', () => {
      this.scene.start('Game');
    }, { primary: true, fontSize: 24 });
    addButton(this, W / 2 + 150, 556, 260, 56, '返回主菜单', () => {
      this.scene.start('Menu');
    }, { fontSize: 22 });
  }

  _threeDefeat(meta) {
    this.add.text(W / 2, 452, '你跪倒在地。肘击王的影子笼罩下来。', textStyle(19, '#f8f9fa')).setOrigin(0.5);
    this.add.text(W / 2, 484, '「我真的……失败了吗？」', textStyle(19, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);

    addButton(this, W / 2 - 170, 566, 280, 56, '放 弃', () => {
      this.scene.start('Ending', { abandoned: true, gen: meta.gen, deaths: meta.deaths });
    }, { fontSize: 22 });

    addButton(this, W / 2 + 170, 566, 280, 56, '不放弃', () => {
      const m = loadMeta();
      m.faith = true;
      m.threeDefeat = 0;
      saveMeta(m);
      this.scene.start('Game', { retryRoom: this.stats.roomIndex, grantFaith: true });
    }, { primary: true, fontSize: 22 });
  }
}
