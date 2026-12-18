import Phaser from 'phaser';
import { W, H, ENEMY_DEFS, BOSS_INFO } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';
import { loadMeta } from '../core/save.js';
import { t } from '../core/i18n.js';
import npcs from '../data/npcs.json';
import items from '../config/items.json';

const ENEMY_IDS = ['paperling', 'redmarker', 'inkdrop', 'paperplane', 'shredder', 'punctuator',
  'bellringer', 'stackpile', 'echo', 'corrector', 'perfect', 'cabinet'];
const BOSS_IDS = ['reader', 'timer', 'chalkboard', 'ranking', 'bulletin', 'tribunal', 'zjw',
  'overseer', 'broadcast', 'divide'];

export class CodexScene extends Phaser.Scene {
  constructor() { super('Codex'); }

  create() {
    const meta = loadMeta();
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0c14);
    this.add.text(W / 2, 44, t('codexTitle'), textStyle(38, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);

    // 标签页
    this.tab = 'enemies';
    const tabDefs = [
      { id: 'enemies', label: t('tabEnemies') },
      { id: 'items', label: t('tabItems') },
      { id: 'npcs', label: t('tabNpcs') },
    ];
    tabDefs.forEach((tb, i) => {
      addButton(this, W / 2 - 180 + i * 180, 92, 150, 40, tb.label, () => {
        this.tab = tb.id;
        this._render(meta);
      }, { fontSize: 17, depth: 20 });
    });

    this.content = this.add.container(0, 0).setDepth(5);
    this._render(meta);

    addButton(this, 92, 48, 130, 42, t('back'), () => this.scene.start('Menu'), { fontSize: 18 });
  }

  _render(meta) {
    this.content.removeAll(true);
    if (this.tab === 'enemies') this._renderEnemies(meta);
    else if (this.tab === 'items') this._renderItems();
    else this._renderNpcs(meta);
  }

  _renderEnemies(meta) {
    const cols = 5;
    const entries = [
      ...ENEMY_IDS.map(id => ({
        id, name: ENEMY_DEFS[id].name, desc: ENEMY_DEFS[id].desc,
        unlocked: !!meta.codex.enemies[id], color: ENEMY_DEFS[id].color,
      })),
      ...BOSS_IDS.map(id => ({
        id, name: BOSS_INFO[id].name,
        desc: id === 'zjw' ? '王座上的绝对统治者，压倒性强大'
          : id === 'divide' ? '巨大的刀形剪影，一刀两断生出你的影子'
            : '守在一间房里的强敌',
        unlocked: !!meta.codex.bosses[id], color: BOSS_INFO[id].color,
      })),
    ];
    entries.forEach((e, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 148 + col * 246;
      const y = 172 + row * 104;
      const box = this.add.rectangle(x, y, 226, 92, 0x151a26, 0.9).setStrokeStyle(2, 0x2c3350);
      const name = this.add.text(x, y - 26, e.unlocked ? e.name : '？？？？', textStyle(16, e.unlocked ? e.color : '#5c6370', { fontStyle: 'bold' })).setOrigin(0.5);
      const desc = this.add.text(x, y + 12, e.unlocked ? e.desc : '尚未遭遇', textStyle(11, '#adb5bd', { align: 'center', wordWrap: { width: 204 } })).setOrigin(0.5);
      this.content.add([box, name, desc]);
      const iconKey = e.unlocked ? 'k_icon_unlocked' : 'k_icon_locked';
      if (this.textures.exists(iconKey)) {
        const icon = this.add.image(x + 96, y - 36, iconKey).setDisplaySize(16, 16)
          .setTint(e.unlocked ? 0x69db7c : 0x5c6370);
        this.content.add(icon);
      }
    });
  }

  _renderItems() {
    const cols = 5;
    items.forEach((it, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 148 + col * 246;
      const y = 168 + row * 98;
      const box = this.add.rectangle(x, y, 226, 86, 0x151a26, 0.9).setStrokeStyle(2, 0x2c3350);
      const icon = this.add.image(x - 82, y, it.icon).setDisplaySize(40, 40);
      const name = this.add.text(x - 50, y - 26, `${it.name}（${it.rarity}）`, textStyle(13, '#ffd43b')).setOrigin(0, 0.5);
      const desc = this.add.text(x - 50, y + 8, it.desc, textStyle(10, '#adb5bd', { wordWrap: { width: 164 } })).setOrigin(0, 0.5);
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
