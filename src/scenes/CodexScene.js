import Phaser from 'phaser';
import { W, H, ENEMY_DEFS, BOSS_INFO } from '../core/constants.js';
import { addButton, textStyle } from '../core/ui.js';
import { loadMeta } from '../core/save.js';
import { t } from '../core/i18n.js';
import npcs from '../data/npcs.json';
import items from '../config/items.json';

const ENEMY_IDS = ['paperling', 'redmarker', 'inkdrop', 'paperplane', 'shredder', 'punctuator',
  'bellringer', 'stackpile', 'echo', 'corrector', 'perfect', 'cabinet'];
const MINI_BOSS_IDS = ['reader', 'timer', 'chalkboard', 'ranking', 'overseer', 'broadcast'];
const STAGE_BOSS_IDS = ['bulletin', 'tribunal', 'divide'];
const FINAL_BOSS_IDS = ['zjw'];
const BOSS_IDS = [...MINI_BOSS_IDS, ...STAGE_BOSS_IDS, ...FINAL_BOSS_IDS];

export class CodexScene extends Phaser.Scene {
  constructor() { super('Codex'); }

  create() {
    const meta = loadMeta();
    this.meta = meta;
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0c14);
    this.add.text(W / 2, 42, t('codexTitle'), textStyle(36, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);

    // 主标签页
    this.tab = 'enemies';
    this.enemyFilter = 'all';
    const tabDefs = [
      { id: 'enemies', label: t('tabEnemies') },
      { id: 'items', label: t('tabItems') },
      { id: 'npcs', label: t('tabNpcs') },
    ];
    tabDefs.forEach((tb, i) => {
      addButton(this, W / 2 - 180 + i * 180, 86, 150, 38, tb.label, () => {
        this.tab = tb.id;
        this._render(meta);
      }, { fontSize: 16, depth: 20 });
    });

    // 怪物分类子标签
    this.filterDefs = [
      { id: 'all', label: '全部' },
      { id: 'trash', label: '杂兵' },
      { id: 'elite', label: '精英怪' },
      { id: 'mini', label: '小 BOSS' },
      { id: 'stage', label: '关卡 BOSS' },
      { id: 'final', label: '最终 BOSS' },
    ];
    this.filterBtns = [];
    this.filterDefs.forEach((f, i) => {
      const btn = addButton(this, 170 + i * 128, 130, 118, 30, f.label, () => {
        this.enemyFilter = f.id;
        this._render(meta);
      }, { fontSize: 13, depth: 20 });
      this.filterBtns.push(btn);
    });

    this.artHint = this.add.text(1040, 130, '点击卡片查看高清立绘（透明通道）', textStyle(13, '#868e96')).setOrigin(0.5);
    this.artModal = null;
    this.content = this.add.container(0, 0).setDepth(5);
    this._render(meta);

    addButton(this, 92, 46, 130, 42, t('back'), () => this.scene.start('Menu'), { fontSize: 18 });
  }

  _render(meta) {
    this.content.removeAll(true);
    this.filterBtns.forEach(b => { b.img?.setVisible?.(this.tab === 'enemies'); b.txt?.setVisible?.(this.tab === 'enemies'); });
    this.artHint?.setVisible(this.tab === 'enemies');
    if (this.artModal) { this.artModal.destroy(true); this.artModal = null; }
    if (this.tab === 'enemies') this._renderEnemies(meta);
    else if (this.tab === 'items') this._renderItems(meta);
    else this._renderNpcs(meta);
  }

  _renderEnemies(meta) {
    const cols = 5;
    const f = this.enemyFilter;
    const list = [];
    if (f === 'all' || f === 'trash' || f === 'elite') {
      ENEMY_IDS.filter(id => f === 'all' || ENEMY_DEFS[id].kind === f).forEach(id => {
        list.push({
          id, name: ENEMY_DEFS[id].name, desc: ENEMY_DEFS[id].desc,
          unlocked: !!meta.codex.enemies[id], color: ENEMY_DEFS[id].color,
          enc: meta.codex.enemies[id] || 0, defeated: meta.codex.defeated?.[id] || 0,
          isBoss: false,
        });
      });
    }
    const addBosses = (ids) => ids.forEach(id => {
      const info = BOSS_INFO[id];
      list.push({
        id, name: info.name,
        desc: id === 'zjw' ? '王座上的绝对统治者，压倒性强大'
          : id === 'divide' ? '巨大的刀形剪影，一刀两断生出你的影子'
            : id === 'overseer' ? '悬在头顶的监控之眼，光柱如影随形'
              : id === 'broadcast' ? '喇叭口发出的声波覆盖全场，唯有死角可躲'
                : '守在一间房里的强敌',
        unlocked: !!meta.codex.bosses[id], color: info.color,
        enc: meta.codex.bosses[id] || 0, defeated: meta.codex.bosses[id + '_defeated'] ? 1 : 0,
        isBoss: true,
      });
    });
    if (f === 'all' || f === 'mini') addBosses(MINI_BOSS_IDS);
    if (f === 'all' || f === 'stage') addBosses(STAGE_BOSS_IDS);
    if (f === 'all' || f === 'final') addBosses(FINAL_BOSS_IDS);

    list.forEach((e, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 148 + col * 246;
      const y = 200 + row * 104;
      const box = this.add.rectangle(x, y, 226, 92, 0x151a26, 0.9).setStrokeStyle(2, 0x2c3350);
      // 有立绘缩略图时文字右移，避免与缩略图重叠
      const artKey = e.isBoss ? 'art_boss_' + e.id : 'art_mon_' + e.id;
      const hasArt = this.textures.exists(artKey);
      const tx = hasArt ? x + 27 : x;
      const name = this.add.text(tx, y - 30, e.unlocked ? e.name : '？？？？', textStyle(15, e.unlocked ? e.color : '#5c6370', { fontStyle: 'bold' })).setOrigin(0.5);
      const desc = this.add.text(tx, y + 4, e.unlocked ? e.desc : '尚未遭遇', textStyle(10, '#adb5bd', { align: 'center', wordWrap: { width: hasArt ? 152 : 204, useAdvancedWrap: true } })).setOrigin(0.5);
      this.content.add([box, name, desc]);
      if (e.unlocked) {
        const stat = e.isBoss
          ? (e.defeated ? '已击败' : '未击败')
          : `遭遇 ${e.enc} 次 · 击败 ${e.defeated} 次`;
        const st = this.add.text(tx, y + 34, stat, textStyle(10, e.defeated ? '#69db7c' : '#868e96')).setOrigin(0.5);
        this.content.add(st);
      }
      const iconKey = e.unlocked ? 'k_icon_unlocked' : 'k_icon_locked';
      if (this.textures.exists(iconKey)) {
        const icon = this.add.image(x + 96, y - 38, iconKey).setDisplaySize(15, 15)
          .setTint(e.unlocked ? 0x69db7c : 0x5c6370);
        this.content.add(icon);
      }
      // 高清立绘缩略图 + 点击查看大图（BOSS 用 JPG 立绘，怪物用透明 PNG）
      if (hasArt) {
        const thumb = this.add.image(x - 84, y - 2, artKey).setDisplaySize(52, 52).setAlpha(e.unlocked ? 0.96 : 0.3);
        this.content.add(thumb);
        if (e.unlocked) {
          box.setInteractive({ useHandCursor: true });
          box.on('pointerdown', () => this._showBossArt(e, artKey));
          const badge = this.add.text(x - 84, y + 31, '立绘', textStyle(9, '#74c0fc')).setOrigin(0.5);
          this.content.add(badge);
        }
      }
    });
  }

  // 高清 BOSS 立绘弹窗
  _showBossArt(e, artKey) {
    if (this.artModal) { this.artModal.destroy(true); this.artModal = null; }
    const group = this.add.container(0, 0).setDepth(90);
    const overlay = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.82).setInteractive({ useHandCursor: true });
    const panel = this.add.image(W / 2, H / 2, 'ui_panel').setDisplaySize(640, 660);
    const isAlpha = artKey.startsWith('art_mon_') || artKey.endsWith('_alpha');
    // 透明 PNG 放在深色衬底上展示，JPG 立绘直接铺满
    const stage = this.add.rectangle(W / 2, H / 2 - 6, 432, 432, isAlpha ? 0x0d1020 : 0x000000, isAlpha ? 0.85 : 0);
    const art = this.add.image(W / 2, H / 2 - 6, artKey).setDisplaySize(424, 424);
    const frame = this.add.rectangle(W / 2, H / 2 - 6, 432, 432).setStrokeStyle(3, 0xffd43b);
    const name = this.add.text(W / 2, 84, e.name, textStyle(28, e.color || '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);
    const desc = this.add.text(W / 2, H / 2 + 240, e.desc, textStyle(16, '#dee2e6', { align: 'center', wordWrap: { width: 540, useAdvancedWrap: true } })).setOrigin(0.5);
    const hint = this.add.text(W / 2, H - 42, '点击任意处关闭', textStyle(14, '#868e96')).setOrigin(0.5);
    const close = () => { if (this.artModal) { this.artModal.destroy(true); this.artModal = null; } };
    overlay.on('pointerdown', close);
    group.add([overlay, panel, stage, art, frame, name, desc, hint]);
    this.artModal = group;
  }

  _renderItems(meta) {
    const cols = 5;
    const seen = meta.seen?.items || [];
    items.forEach((it, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 148 + col * 246;
      const y = 176 + row * 98;
      const box = this.add.rectangle(x, y, 226, 86, 0x151a26, 0.9).setStrokeStyle(2, 0x2c3350);
      const icon = this.add.image(x - 82, y, it.icon).setDisplaySize(40, 40);
      const name = this.add.text(x - 50, y - 26, `${it.name}（${it.rarity}）`, textStyle(13, '#ffd43b')).setOrigin(0, 0.5);
      const desc = this.add.text(x - 50, y + 4, it.desc, textStyle(10, '#adb5bd', { wordWrap: { width: 164 } })).setOrigin(0, 0.5);
      this.content.add([box, icon, name, desc]);
      const got = it.id === 'faith' ? !!meta.faith : seen.includes(it.id);
      const mark = this.add.text(x - 50, y + 28, got ? '已获得' : '未获得', textStyle(10, got ? '#69db7c' : '#5c6370')).setOrigin(0, 0.5);
      this.content.add(mark);
    });
  }

  _renderNpcs(meta) {
    const cols = 3;
    npcs.forEach((n, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 260 + col * 360;
      const y = 210 + row * 180;
      const unlocked = !!meta.codex.npcs[n.id];
      const rescued = (meta.companionBuffs?.[n.id] || 0) >= 1;
      const box = this.add.rectangle(x, y, 320, 156, 0x151a26, 0.9).setStrokeStyle(2, 0x2c3350);
      const artKey = 'art_npc_' + n.id;
      const hasArt = this.textures.exists(artKey);
      const tx = hasArt ? x + 50 : x;
      const name = this.add.text(tx, y - 54, unlocked ? `${n.name}（${n.gender}）` : '？？？？', textStyle(18, unlocked ? '#ffd43b' : '#5c6370', { fontStyle: 'bold' })).setOrigin(0.5);
      const desc = this.add.text(tx, y + 2, unlocked ? `${n.trait}\n${n.rescue}` : '尚未相遇', textStyle(12, '#adb5bd', { align: 'center', wordWrap: { width: hasArt ? 196 : 290, useAdvancedWrap: true } })).setOrigin(0.5);
      this.content.add([box, name, desc]);
      if (hasArt) {
        const thumb = this.add.image(x - 104, y + 4, artKey).setDisplaySize(92, 92).setAlpha(unlocked ? 0.96 : 0.25);
        this.content.add(thumb);
        if (unlocked) {
          box.setInteractive({ useHandCursor: true });
          box.on('pointerdown', () => this._showBossArt(
            { name: `${n.name}（${n.gender}）`, color: '#ffd43b', desc: `${n.trait}\n${n.rescue}` }, artKey));
        }
      }
      if (unlocked) {
        let mark = rescued ? '已解救' : '已相遇';
        let color = rescued ? '#69db7c' : '#868e96';
        if (n.betray && rescued) { mark = '已解救 · 背刺 ✗'; color = '#ff6b6b'; }
        const mk = this.add.text(tx, y + 62, mark, textStyle(12, color, { fontStyle: 'bold' })).setOrigin(0.5);
        this.content.add(mk);
      }
    });
  }
}
