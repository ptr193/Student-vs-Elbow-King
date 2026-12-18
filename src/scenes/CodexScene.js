import Phaser from 'phaser';
import { W, H, ENEMY_DEFS, BOSS_INFO } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';
import { loadMeta } from '../core/save.js';
import npcs from '../data/npcs.json';
import items from '../config/items.json';

const ENEMY_IDS = ['paperling', 'redmarker', 'inkdrop', 'paperplane', 'bellringer', 'stackpile', 'echo', 'corrector'];
const BOSS_IDS = ['reader', 'timer', 'chalkboard', 'ranking', 'bulletin', 'tribunal', 'zjw'];

export class CodexScene extends Phaser.Scene {
  constructor() { super('Codex'); }

  create() {
    const meta = loadMeta();
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0c14);
    this.add.text(W / 2, 48, '图 鉴', textStyle(40, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);

    // 标签页
    this.tab = 'enemies';
    this.tabs = [];
    const tabDefs = [
      { id: 'enemies', label: '怪物' },
      { id: 'items', label: '道具' },
      { id: 'npcs', label: 'NPC' },
    ];
    tabDefs.forEach((t, i) => {
      const btn = addButton(this, W / 2 - 180 + i * 180, 110, 150, 44, t.label, () => {
        this.tab = t.id;
        this._render(meta);
      }, { fontSize: 18, depth: 20 });
      this.tabs.push(btn);
    });

    this.content = this.add.container(0, 0).setDepth(5);
    this._render(meta);

    addButton(this, 100, H - 46, 140, 44, '返回', () => this.scene.start('Menu'), { fontSize: 18 });
  }

  _render(meta) {
    this.content.removeAll(true);
    if (this.tab === 'enemies') this._renderEnemies(meta);
    else if (this.tab === 'items') this._renderItems();
    else this._renderNpcs(meta);
  }

  _renderEnemies(meta) {
    const cols = 4;
    const entries = [
      ...ENEMY_IDS.map(id => ({ id, name: ENEMY_DEFS[id].name, desc: ENEMY_DEFS[id].desc, unlocked: !!meta.codex.enemies[id], color: ENEMY_DEFS[id].color })),
      ...BOSS_IDS.map(id => ({ id, name: BOSS_INFO[id].name, desc: id === 'zjw' ? '教学楼的绝对统治者，压倒性强大' : '守在一间房里的强敌', unlocked: !!meta.codex.bosses[id], color: BOSS_INFO[id].color })),
    ];
    entries.forEach((e, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 180 + col * 240;
      const y = 190 + row * 150;
      const box = this.add.rectangle(x, y, 210, 120, 0x151a26, 0.9).setStrokeStyle(2, 0x2c3350);
      const name = this.add.text(x, y - 34, e.unlocked ? e.name : '？？？？', textStyle(18, e.unlocked ? e.color : '#5c6370', { fontStyle: 'bold' })).setOrigin(0.5);
      const desc = this.add.text(x, y + 8, e.unlocked ? e.desc : '尚未遭遇', textStyle(13, '#adb5bd', { align: 'center', wordWrap: { width: 190 } })).setOrigin(0.5);
      this.content.add([box, name, desc]);
      const iconKey = e.unlocked ? 'k_icon_unlocked' : 'k_icon_locked';
      if (this.textures.exists(iconKey)) {
        const icon = this.add.image(x + 88, y - 46, iconKey).setDisplaySize(18, 18)
          .setTint(e.unlocked ? 0x69db7c : 0x5c6370);
        this.content.add(icon);
      }
    });
  }

  _renderItems() {
    const cols = 4;
    items.forEach((it, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 180 + col * 240;
      const y = 190 + row * 140;
      const box = this.add.rectangle(x, y, 210, 110, 0x151a26, 0.9).setStrokeStyle(2, 0x2c3350);
      const icon = this.add.image(x - 70, y, it.icon).setDisplaySize(48, 48);
      const name = this.add.text(x - 30, y - 32, `${it.name}（${it.rarity}）`, textStyle(15, '#ffd43b')).setOrigin(0, 0.5);
      const desc = this.add.text(x - 30, y + 10, it.desc, textStyle(12, '#adb5bd', { wordWrap: { width: 150 } })).setOrigin(0, 0.5);
      this.content.add([box, icon, name, desc]);
    });
  }

  _renderNpcs(meta) {
    const cols = 3;
    npcs.forEach((n, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 260 + col * 360;
      const y = 200 + row * 180;
      const unlocked = !!meta.codex.npcs[n.id];
      const box = this.add.rectangle(x, y, 320, 150, 0x151a26, 0.9).setStrokeStyle(2, 0x2c3350);
      const name = this.add.text(x, y - 44, unlocked ? `${n.name}（${n.gender}）` : '？？？？', textStyle(18, unlocked ? '#ffd43b' : '#5c6370', { fontStyle: 'bold' })).setOrigin(0.5);
      const desc = this.add.text(x, y + 10, unlocked ? `${n.trait}\n${n.rescue}` : '尚未相遇', textStyle(13, '#adb5bd', { align: 'center', wordWrap: { width: 290 } })).setOrigin(0.5);
      this.content.add([box, name, desc]);
    });
  }
}
