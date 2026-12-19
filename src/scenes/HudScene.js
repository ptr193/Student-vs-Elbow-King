import Phaser from 'phaser';
import { W, H } from '../core/constants.js';
import { FONT, textStyle } from '../core/ui.js';
import { rebelDisplay } from '../core/save.js';
import { loadMeta } from '../core/save.js';
import { getBulletById, getWeaponById } from '../systems/RunManager.js';

// HUD 覆盖层：血量 / 起义军 / 金币 / 章节 / 道具栏 / BOSS 血条 / 对话 / 抽查
export class HudScene extends Phaser.Scene {
  constructor() { super('Hud'); }

  create() {
    const game = this.scene.get('Game');
    this.gameScene = game;

    // 左上信息面板
    this.add.image(16, 16, 'hud_panel').setOrigin(0, 0).setDisplaySize(320, 118).setDepth(10);
    this.heartIcon = this.add.image(40, 42, 'heart').setDisplaySize(26, 26).setDepth(11);
    this.hpText = this.add.text(60, 28, '', textStyle(24, '#69db7c', { fontStyle: 'bold' })).setDepth(11);
    this.rebelText = this.add.text(32, 66, '', textStyle(15, '#cc5de8')).setDepth(11);
    this.coinIcon = this.add.image(40, 100, 'coin').setDisplaySize(22, 22).setDepth(11);
    this.goldText = this.add.text(58, 89, '', textStyle(16, '#ffd43b')).setDepth(11);

    // 右上房间面板
    this.add.image(W - 16 - 200, 16, 'hud_panel_r').setOrigin(0, 0).setDisplaySize(200, 86).setDepth(10);
    this.chapterText = this.add.text(W - 16 - 184, 28, '', textStyle(16, '#f8f9fa', { fontStyle: 'bold' })).setDepth(11);
    this.subText = this.add.text(W - 16 - 184, 52, '', textStyle(13, '#adb5bd')).setDepth(11);
    this.roomText = this.add.text(W - 16 - 184, 72, '', textStyle(13, '#868e96')).setDepth(11);

    // 暂停按钮
    const pauseBg = this.add.image(W - 40, 56, 'slot').setDisplaySize(48, 48).setDepth(11).setInteractive({ useHandCursor: true });
    if (this.textures.exists('k_icon_pause')) {
      this.add.image(W - 40, 56, 'k_icon_pause').setDisplaySize(24, 24).setTint(0xf8f9fa).setDepth(12);
    } else {
      this.add.text(W - 40, 56, 'II', textStyle(20, '#f8f9fa', { fontStyle: 'bold' })).setOrigin(0.5).setDepth(12);
    }
    pauseBg.on('pointerdown', () => { this.gameScene.pauseGame(); });

    // 左下：技能 + 特殊弹
    this.skillText = this.add.text(20, H - 30, '', textStyle(15, '#74c0fc')).setDepth(11);
    this.bulletText = this.add.text(20, H - 54, '', textStyle(15, '#ff8787', { fontStyle: 'bold' })).setDepth(11);

    // 右下：3 个道具栏
    this.slots = [];
    const slotSize = 64, gap = 10;
    const startX = W - 20 - (slotSize * 3 + gap * 2);
    for (let i = 0; i < 3; i++) {
      const x = startX + i * (slotSize + gap);
      const y = H - 20 - slotSize;
      const bg = this.add.image(x, y, 'slot').setOrigin(0, 0).setDisplaySize(slotSize, slotSize).setDepth(11);
      bg.setInteractive({ useHandCursor: true });
      bg.on('pointerdown', () => this.gameScene.useItem(i));
      const icon = this.add.image(x + slotSize / 2, y + slotSize / 2, 'item_ink_bottle').setDisplaySize(48, 48).setDepth(12).setVisible(false);
      const key = this.add.text(x + 6, y + 4, String(i + 1), textStyle(12, '#868e96')).setDepth(12);
      this.slots.push({ bg, icon, key, x, y, size: slotSize });
    }

    // BOSS 血条
    this.bossGroup = [];
    this.bossBg = this.add.rectangle(W / 2, 40, 540, 20, 0x000000, 0.65).setDepth(11).setVisible(false);
    this.bossBar = this.add.rectangle(W / 2 - 268, 40, 536, 14, 0xff6b6b, 1).setOrigin(0, 0.5).setDepth(12).setVisible(false);
    this.bossName = this.add.text(W / 2, 14, '', textStyle(18, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5).setDepth(12).setVisible(false);
    this.bossGroup.push(this.bossBg, this.bossBar, this.bossName);

    // 横幅
    this.bannerText = this.add.text(W / 2, 130, '', textStyle(26, '#ffd43b', { fontStyle: 'bold', align: 'center' }))
      .setOrigin(0.5).setDepth(20).setVisible(false);
    this.bannerText.setShadow(0, 0, '#000', 8, true, true);

    // 对话
    this.dialogueBox = this.add.container(0, 0).setDepth(30).setVisible(false);
    const dlgBg = this.add.image(W / 2, H - 100, 'hud_panel').setDisplaySize(820, 150);
    this.dlgName = this.add.text(W / 2 - 356, H - 164, '', textStyle(18, '#ffd43b', { fontStyle: 'bold' }));
    this.dlgText = this.add.text(W / 2 - 356, H - 136, '', textStyle(20, '#f8f9fa', { wordWrap: { width: 730 } }));
    const dlgHint = this.add.text(W / 2 + 380, H - 40, '点击继续', textStyle(14, '#868e96')).setOrigin(1, 0.5);
    // 对话立绘（高清像素画头像）
    this.dlgFrame = this.add.rectangle(W / 2 - 452, H - 100, 136, 136, 0x0a0c14, 0.96).setStrokeStyle(3, 0xffd43b).setVisible(false);
    this.dlgPortrait = this.add.image(W / 2 - 452, H - 100, 'art_hero').setDisplaySize(124, 124).setVisible(false);
    this.dialogueBox.add([dlgBg, this.dlgFrame, this.dlgPortrait, this.dlgName, this.dlgText, dlgHint]);

    // 噪音/受击遮罩
    this.noiseOverlay = this.add.rectangle(W / 2, H / 2, W, H, 0x8866cc, 0).setDepth(25);
    this.hurtOverlay = this.add.rectangle(W / 2, H / 2, W, H, 0xff2b2b, 0).setDepth(26);
    // 周目色调 / 黑暗层 / 追击抓捕遮罩
    this.tintOverlay = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0).setDepth(2);
    this.darkOverlay = this.add.image(W / 2, H / 2, 'fx_darkness').setDisplaySize(W, H).setDepth(3).setVisible(false);
    this.catchBg = this.add.rectangle(W / 2, H / 2, W, H, 0x3a0000, 0).setDepth(40);
    this.catchText = this.add.text(W / 2, H / 2, '', textStyle(42, '#ff8787', { fontStyle: 'bold', align: 'center', wordWrap: { width: 1000 } }))
      .setOrigin(0.5).setDepth(41).setVisible(false);

    // 抽查答题
    this.quizGroup = null;
    this.quizTimer = 0;

    // 交易员商店
    this.shopGroup = null;
    this.shopRef = null;
    // 小 BOSS 三选一技能
    this.skillChoiceGroup = null;
    this.skillChoiceRef = null;

    this.events.once('shutdown', () => {
      this.quizGroup = null;
    });
  }

  update() {
    const g = this.gameScene;
    if (!g || !g.player) return;
    const now = performance.now();

    // 血量
    this.hpText.setText(`${g.player.hp} / ${g.player.maxHp}`);
    this.heartIcon.setVisible(g.player.hp > 0);

    // 起义军（每 30 帧刷新一次存档，避免每帧解析 localStorage；周目立即生效）
    this._frame = (this._frame || 0) + 1;
    if (!this._metaCache || this._frame % 30 === 0) this._metaCache = loadMeta();
    this.rebelText.setText(rebelDisplay({ ...this._metaCache, cycle: g.cycle || 1 }));

    // 金币
    this.goldText.setText(`${g.run.gold}`);

    // 章节 / 房间
    const area = g.run.area;
    if (area) {
      this.chapterText.setText(`${area.id} · ${area.name}`);
      this.subText.setText(`${area.sub} ${area.subName}`);
    }
    this.roomText.setText(`第 ${g.run.roomIndex + 1} 间`);

    // 武器 / 技能 / 子弹
    const wdef = getWeaponById(g.run.weapon);
    const skillNames = (g.run.skills || []).map(sk => sk.name).join(' / ') || '—';
    this.skillText.setText(`武器：${wdef.name} · 被动：${skillNames}`);
    const bdef = getBulletById(g.run.specialBullet);
    if (g.run.specialBullet === 'normal') {
      this.bulletText.setText('特殊弹：—');
    } else {
      this.bulletText.setText(`${bdef.name} × ${g.run.specialAmmo}  [Q]`);
    }

    // 道具栏
    this.slots.forEach((s, i) => {
      const item = g.run.inventory[i];
      if (item) {
        s.bg.setTexture('slot_filled');
        s.icon.setTexture(item.icon).setVisible(true);
      } else {
        s.bg.setTexture('slot');
        s.icon.setVisible(false);
      }
    });

    // BOSS 血条
    if (g.boss && !g.boss.defeated) {
      const b = g.boss;
      this.bossBg.setVisible(true);
      this.bossBar.setVisible(true);
      this.bossName.setVisible(true);
      this.bossName.setText(`${b.name} · 第 ${b.phase} 阶段`);
      const pct = Math.max(0, b.hp / b.hpMax);
      this.bossBar.setDisplaySize(Math.max(2, 536 * pct), 14);
      this.bossBar.setFillStyle(Phaser.Display.Color.HexStringToColor(b.color).color, 1);
    } else {
      this.bossBg.setVisible(false);
      this.bossBar.setVisible(false);
      this.bossName.setVisible(false);
    }

    // 横幅
    if (g.banner && now < g.banner.until) {
      this.bannerText.setVisible(true).setText(g.banner.text).setColor(g.banner.color);
      this.bannerText.setAlpha(Math.min(1, (g.banner.until - now) / 400));
    } else {
      this.bannerText.setVisible(false);
    }

    // 对话
    if (g.dialogueActive && g.dialogue) {
      this.dialogueBox.setVisible(true);
      this.dlgName.setText(g.dialogue.name).setColor(g.dialogue.color || '#ffd43b');
      this.dlgText.setText(g.dialogue.text);
      // 对话立绘映射（优先使用带 Alpha 通道的透明贴纸）
      const dn = g.dialogue.name;
      const ALPHA_MAP = {
        '肘击王': 'art_zjw_alpha',
        '起义军': 'art_hero_alpha', '出发': 'art_hero_alpha', '内心': 'art_hero_alpha',
        '回忆': 'art_hero_alpha', '虚影': 'art_hero_alpha',
        '沉默者': 'art_npc_silent', '交易员': 'art_npc_trader', '尖子生': 'art_npc_top_student',
        '旁观者': 'art_npc_bystander', '守望者': 'art_npc_watchman',
      };
      let pKey = ALPHA_MAP[dn] || null;
      if (!pKey || !this.textures.exists(pKey)) {
        // 回退到方形立绘 JPG
        pKey = dn === '肘击王' ? 'art_zjw' : (['起义军', '出发', '内心', '回忆', '虚影'].includes(dn) ? 'art_hero' : null);
      }
      if (pKey && this.textures.exists(pKey)) {
        this.dlgFrame.setVisible(true);
        this.dlgPortrait.setVisible(true).setTexture(pKey).clearTint();
        if (dn === '虚影') this.dlgPortrait.setTint(0x74c0fc);
      } else {
        this.dlgFrame.setVisible(false);
        this.dlgPortrait.setVisible(false);
      }
    } else {
      this.dialogueBox.setVisible(false);
    }

    // 噪音遮罩
    if (g.noiseUntil > now) {
      this.noiseOverlay.setFillStyle(0x8866cc, 0.08 + 0.05 * Math.sin(now / 90));
    } else {
      this.noiseOverlay.setFillStyle(0x8866cc, 0);
    }

    // 受击红屏闪烁
    if (g.player.flashUntil > now) {
      const k = Math.max(0, (g.player.flashUntil - now) / 900);
      this.hurtOverlay.setFillStyle(0xff2b2b, 0.22 * k);
    } else {
      this.hurtOverlay.setFillStyle(0xff2b2b, 0);
    }

    // 周目画面色调
    const tint = g.cfg?.tint;
    if (tint) this.tintOverlay.setFillStyle(tint, g.cycle === 8 ? 0.22 : 0.16);
    else this.tintOverlay.setFillStyle(0x000000, 0);

    // 黑暗层
    this.darkOverlay.setVisible(g.run?.room?.variant === 'dark');

    // 追击同学抓捕动画
    if (g.catchAnim && now < g.catchAnim.until) {
      this.catchBg.setFillStyle(0x3a0000, 0.32 + 0.08 * Math.sin(now / 90));
      this.catchText.setVisible(true).setText(g.catchAnim.text);
      this.catchText.setPosition(W / 2 + (Math.random() - 0.5) * 8, H / 2 + (Math.random() - 0.5) * 8);
    } else {
      this.catchBg.setFillStyle(0x3a0000, 0);
      this.catchText.setVisible(false);
    }

    // 抽查答题
    this._updateQuiz(g, now);

    // 交易员商店
    this._updateShop(g);

    // 三选一被动技能
    this._updateSkillChoice(g);
  }

  _updateSkillChoice(g) {
    const sc = g.skillChoice;
    if (!sc) {
      if (this.skillChoiceGroup) {
        this.skillChoiceGroup.destroy(true);
        this.skillChoiceGroup = null;
        this.skillChoiceRef = null;
      }
      return;
    }
    if (this.skillChoiceGroup && this.skillChoiceRef === sc) return;
    if (this.skillChoiceGroup) this.skillChoiceGroup.destroy(true);
    this.skillChoiceRef = sc;
    const group = this.add.container(0, 0).setDepth(75);
    const overlay = this.add.rectangle(W / 2, H / 2, W, H, 0x05060c, 0.8);
    const panel = this.add.image(W / 2, H / 2, 'ui_panel').setDisplaySize(840, 460);
    const title = this.add.text(W / 2, H / 2 - 176, '选择被动技能（三选一）', textStyle(30, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);
    const hint = this.add.text(W / 2, H / 2 - 134, '击败小 BOSS 的奖励：选择一项永久生效（本局有效，死亡后可传承）', textStyle(15, '#adb5bd')).setOrigin(0.5);
    group.add([overlay, panel, title, hint]);
    sc.options.forEach((sk, i) => {
      const x = W / 2 - 250 + i * 250;
      const y = H / 2 + 10;
      const box = this.add.image(x, y, 'slot').setDisplaySize(220, 230).setInteractive({ useHandCursor: true });
      const name = this.add.text(x, y - 62, sk.name, textStyle(24, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);
      const desc = this.add.text(x, y + 16, sk.desc, textStyle(16, '#dee2e6', { align: 'center', wordWrap: { width: 180 } })).setOrigin(0.5);
      const pick = this.add.text(x, y + 84, '选择', textStyle(18, '#74c0fc', { fontStyle: 'bold' })).setOrigin(0.5);
      box.on('pointerdown', () => g.chooseSkill(i));
      box.on('pointerover', () => box.setAlpha(0.85));
      box.on('pointerout', () => box.setAlpha(1));
      group.add([box, name, desc, pick]);
    });
    this.skillChoiceGroup = group;
  }

  _updateShop(g) {
    const shop = g.shop;
    if (!shop) {
      if (this.shopGroup) {
        this.shopGroup.destroy(true);
        this.shopGroup = null;
        this.shopRef = null;
      }
      return;
    }
    if (!this.shopGroup || this.shopRef !== shop) {
      if (this.shopGroup) this.shopGroup.destroy(true);
      this.shopRef = shop;
      const group = this.add.container(0, 0).setDepth(70);
      const overlay = this.add.rectangle(W / 2, H / 2, W, H, 0x05060c, 0.78);
      const panel = this.add.image(W / 2, H / 2, 'ui_panel').setDisplaySize(780, 440);
      const title = this.add.text(W / 2, H / 2 - 170, `${shop.npcName} 的摊位`, textStyle(30, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);
      const hint = this.add.text(W / 2, H / 2 - 128, `当前金币：${g.run.gold}（点击道具购买，最多携带 3 件）`, textStyle(16, '#adb5bd')).setOrigin(0.5);
      group.add([overlay, panel, title, hint]);
      this.shopHint = hint;
      this.shopItems = [];
      shop.items.forEach((entry, i) => {
        const x = W / 2 - 240 + i * 240;
        const y = H / 2 + 10;
        const box = this.add.image(x, y, 'slot').setDisplaySize(200, 190).setInteractive({ useHandCursor: true });
        box.on('pointerdown', () => g.buyShopItem(i));
        const icon = this.add.image(x, y - 44, entry.def.icon).setDisplaySize(48, 48);
        const name = this.add.text(x, y + 12, entry.def.name, textStyle(18, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);
        const desc = this.add.text(x, y + 40, entry.def.desc, textStyle(12, '#adb5bd', { align: 'center', wordWrap: { width: 176 } })).setOrigin(0.5);
        const price = this.add.text(x, y + 76, `${entry.price} 金币`, textStyle(16, '#f8f9fa')).setOrigin(0.5);
        group.add([box, icon, name, desc, price]);
        this.shopItems.push({ box, icon, name, desc, price, entry });
      });
      const closeBtn = this.add.image(W / 2, H / 2 + 170, 'slot').setDisplaySize(150, 46).setInteractive({ useHandCursor: true });
      const closeTxt = this.add.text(W / 2, H / 2 + 170, '离开', textStyle(18, '#f8f9fa')).setOrigin(0.5);
      closeBtn.on('pointerdown', () => g.closeShop());
      group.add([closeBtn, closeTxt]);
      this.shopGroup = group;
    }
    // 更新已售出状态
    if (this.shopHint) {
      this.shopHint.setText(`当前金币：${g.run.gold}（点击道具购买，最多携带 3 件）`);
    }
    if (this.shopItems) {
      this.shopItems.forEach(s => {
        if (s.entry.sold) {
          s.price.setText('已售出').setColor('#69db7c');
          s.box.setAlpha(0.45);
          s.icon.setAlpha(0.35);
        }
      });
    }
  }

  _updateQuiz(g, now) {
    const quiz = g.quiz;
    if (!quiz) {
      if (this.quizGroup) {
        this.quizGroup.destroy(true);
        this.quizGroup = null;
      }
      return;
    }
    if (!this.quizGroup) {
      this.quizGroup = this.add.container(0, 0).setDepth(60);
      const overlay = this.add.rectangle(W / 2, H / 2, W, H, 0x05060c, 0.82);
      const panel = this.add.image(W / 2, H / 2, 'ui_panel').setDisplaySize(700, 440);
      const title = this.add.text(W / 2, H / 2 - 176, '抽查时间！', textStyle(34, '#ffd43b', { fontStyle: 'bold' })).setOrigin(0.5);
      const upper = this.add.text(W / 2, H / 2 - 110, quiz.upper, textStyle(30, '#f8f9fa', { fontStyle: 'bold' })).setOrigin(0.5);
      const hint = this.add.text(W / 2, H / 2 - 62, '请选择下一句', textStyle(18, '#adb5bd')).setOrigin(0.5);
      const timer = this.add.text(W / 2, H / 2 - 20, '', textStyle(28, '#51cf66', { fontStyle: 'bold' })).setOrigin(0.5);
      this.quizGroup.add([overlay, panel, title, upper, hint, timer]);
      this.quizTimer = timer;
      this.quizOptions = [];
      quiz.options.forEach((opt, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x = W / 2 + (col === 0 ? -160 : 160);
        const y = H / 2 + 50 + row * 66;
        const btn = this.add.image(x, y, 'ui_btn').setDisplaySize(290, 52).setInteractive({ useHandCursor: true });
        const txt = this.add.text(x, y, opt, textStyle(20, '#eef1ff')).setOrigin(0.5);
        btn.on('pointerdown', () => g.answerQuiz(i));
        this.quizGroup.add([btn, txt]);
        this.quizOptions.push({ btn, txt, x, y });
      });
    }
    // 倒计时
    if (!quiz.result) {
      const remain = Math.max(0, (quiz.deadline - now) / 1000);
      this.quizTimer.setText(remain.toFixed(1) + 's').setColor(remain < 3 ? '#fa5252' : '#51cf66');
    } else {
      this.quizTimer.setText(quiz.result === 'correct' ? '✓ 答对了！' : '✗ 答错了！')
        .setColor(quiz.result === 'correct' ? '#51cf66' : '#fa5252');
    }
  }
}
