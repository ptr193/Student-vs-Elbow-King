import Phaser from 'phaser';
import { W, H, PLAY, DOOR, BOSS_INFO, AREAS } from '../core/constants.js';
import { InputController } from '../core/input.js';
import { Player } from '../entities/Player.js';
import { Enemy } from '../entities/Enemy.js';
import { Bullet } from '../entities/Bullet.js';
import { BossReader } from '../entities/BossReader.js';
import { BossTimer } from '../entities/BossTimer.js';
import { BossChalkboard } from '../entities/BossChalkboard.js';
import { BossRanking } from '../entities/BossRanking.js';
import { BossBulletin } from '../entities/BossBulletin.js';
import { BossTribunal } from '../entities/BossTribunal.js';
import { BossZJW } from '../entities/BossZJW.js';
import { BossOverseer } from '../entities/BossOverseer.js';
import { BossBroadcast } from '../entities/BossBroadcast.js';
import { BossDivide } from '../entities/BossDivide.js';
import { RunManager, getItemById, getBulletById, getWeaponById } from '../systems/RunManager.js';
import { NpcManager } from '../systems/NpcManager.js';
import { CycleEvents } from '../systems/CycleEvents.js';
import { getCycleConfig, onCycleVictory } from '../systems/CycleSystem.js';
import { checkAchievements } from '../systems/AchievementsSystem.js';
import { loadMeta, saveMeta, rollNextRebel, loadSettings } from '../core/save.js';
import departureLines from '../data/departure_lines.json';
import cycleStory from '../data/cycle_story.json';
import itemsCfg from '../config/items.json';
import skillsCfg from '../config/skills.json';

const BOSS_CLASSES = {
  reader: BossReader,
  timer: BossTimer,
  chalkboard: BossChalkboard,
  ranking: BossRanking,
  bulletin: BossBulletin,
  tribunal: BossTribunal,
  zjw: BossZJW,
  overseer: BossOverseer,
  broadcast: BossBroadcast,
  divide: BossDivide,
};

const BOSS_REWARD_BULLET = {
  reader: 'staple',
  timer: 'ink',
  chalkboard: 'red_cross',
  ranking: 'homing',
  overseer: 'heavy',
  broadcast: 'spread',
  bulletin: 'bomb',
};

export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  init(data) {
    this._initData = data || {};
    this.fromSuccession = !!data?.fromSuccession;
    this.retryRoom = data?.retryRoom ?? null;
    this.grantFaith = !!data?.grantFaith;
  }

  create() {
    this.audio = this.game.registry.get('audio');
    this.meta = loadMeta();
    // v2.0 周目
    this.cycle = Math.max(1, Math.min(8, this._initData.cycle || this.meta.cycle || 1));
    this.cfg = getCycleConfig(this.cycle);
    this.run = new RunManager({
      cycle: this.cycle,
      // 一周目使用玩家选择的武器；周目 2-8 使用周目初始装备武器
      weapon: this._initData.weapon || (this.cycle === 1 ? (this.meta.weapon || 'pistol') : (this.cfg.weapon || 'pistol')),
      restore: this._initData.restore || null,
    });
    if (this.retryRoom !== null && !this._initData.restore) {
      this.run.roomIndex = Math.min(this.retryRoom, this.run.rooms.length - 1);
      for (let i = 0; i < this.run.roomIndex; i++) this.run.rooms[i].cleared = true;
    }

    // 高精度像素画渲染（Phaser 2D）
    this.stats = { shotsFired: 0, shotsHit: 0, bosses: [] };
    this.bgImage = this.add.image(0, 0, 'bg_C1A').setOrigin(0, 0).setDepth(0);
    this.door = this.add.image(DOOR.x + DOOR.w / 2, DOOR.y + DOOR.h / 2, 'door_closed')
      .setDisplaySize(48, 116).setDepth(5);

    // 玩家
    this.player = new Player(this, PLAY.x + 90, H / 2);
    this.player.invincibleUntil = performance.now() + 2500;

    // 周目初始道具（死亡复活时不重复发放）
    if (!this._initData.restore) {
      (this.cfg.items || []).forEach(id => {
        const def = getItemById(id);
        if (def && this.run.inventory.length < 3) this.run.inventory.push(def);
      });
    }
    // 周目血条封锁：主角基础 4 格血量，封锁 50% 后上限为 2 格（技能/道具均无法突破）
    if (this.cfg.hpLock) {
      this.player.hpLocked = true;
      this.player.maxHp = 4;
      this.player.hp = 4;
    }

    // 应用全部被动技能（首抽 + 小 BOSS 三选一获得的技能）
    this._appliedSkills = new Set();
    this.run.skills.forEach(sk => this._applySkill(sk));

    // 应用血条封锁（在技能加成之后再折半，保证无法通过任何方式提升上限）
    if (this.cfg.hpLock) {
      this.player.maxHp = Math.max(1, Math.floor(this.player.maxHp / 2));
      this.player.hp = this.player.maxHp;
    }

    // v2.0 同伴系统：被救同伴的永久增益跨周目累积
    this._applyCompanionBuffs();
    // 三败结局选择"不放弃"：获得信念，攻击翻倍
    if (this.grantFaith || this.meta.faith) {
      this.player.damageMult = 2;
    }
    if (this.cycle > 1 && !this._initData.restore) {
      // 周目 2-8：固定主角（男，无名字，仅显示"起义军"）
      this.meta.rebel = { name: '起义军', gender: '男' };
      this.meta.cycle = this.cycle;
      saveMeta(this.meta);
    }

    // 如果上一任留下了传承，继承后在到达死亡房间时触发（仅一周目）
    this.successionPending = (this.cycle === 1 && this.meta.succession) ? { ...this.meta.succession } : null;
    this.inherited = false;

    // 状态容器
    this.enemies = [];
    this.pBullets = [];
    this.eBullets = [];
    this.zones = [];
    this.rings = [];
    this.drops = [];
    this.slowZones = [];
    this.cage = null;
    this.quiz = null;
    this.tilt = null;
    this.noiseUntil = 0;
    this.enemySlowUntil = 0;
    this.boss = null;
    this.roomCleared = false;
    this.dialogue = null;
    this.dialogueActive = false;
    this.banner = null;
    this.gameOver = false;
    this.won = false;
    this.paused = false;
    this.hitStopUntil = 0;
    this.lastMoveDir = { x: 1, y: 0 };
    this.roomEnterLock = false;
    this.branch = null;
    this.catchAnim = null;
    this.skillChoice = null;
    this.cycleEvents = new CycleEvents(this, this.cycle);

    // 渲染辅助
    this.zoneGfx = this.add.graphics().setDepth(30);
    this.cageGfx = this.add.graphics().setDepth(32);

    // 输入
    this.npcMgr = new NpcManager(this);
    this.shop = null;
    this.pendingShop = null;
    this.inputCtrl = new InputController(this);
    this.input.keyboard?.on('keydown-ESC', () => this.pauseGame());
    this.input.keyboard?.on('keydown-ONE', () => this.useItem(0));
    this.input.keyboard?.on('keydown-TWO', () => this.useItem(1));
    this.input.keyboard?.on('keydown-THREE', () => this.useItem(2));
    this.input.keyboard?.on('keydown-Q', () => this.switchBullet());
    this.input.on('pointerdown', () => {
      if (this.dialogueActive) this.closeDialogue();
    });

    // 启动 HUD
    this.scene.launch('Hud');

    // 载入第一间
    this._loadRoom();

    // 出发台词（仅一周目；周目 2-8 由剧情独白/回忆接管）
    if (!this.inherited && this.cycle === 1) {
      const line = departureLines[Math.floor(Math.random() * departureLines.length)];
      this.showDialogue('出发', line, '#ffd43b');
    }

    this.events.once('shutdown', () => {
      this.inputCtrl?.destroy();
      this.scene.stop('Hud');
    });
  }

  // 延时执行（真实时间，不随 Phaser 时间缩放/暂停漂移）
  _delay(ms, fn) {
    setTimeout(() => {
      try {
        if (!this.scene || !this.scene.isActive()) return;
        fn();
      } catch (e) {}
    }, ms);
  }

  // 出口门状态
  _setDoor(open) {
    this.door?.setTexture(open ? 'door_open' : 'door_closed');
  }

  _removeDropObj(d) {
    this.scene?.tweens?.killTweensOf(d.sprite);
    d.sprite?.destroy();
  }

  // ================= 技能 / 道具 =================
  _applyCompanionBuffs() {
    const buffs = this.meta.companionBuffs || {};
    // 沉默者：暴击率永久 +5%（救助 3 次以上 +10%）
    if (buffs.silent) {
      this.player.critChance = (this.player.critChance || 0) + (buffs.silent >= 3 ? 0.1 : 0.05);
    }
    // 守望者：开局额外 1 层护盾
    if (buffs.watchman) this.player.shield += 1;
    // 交易员：商店折扣（在 _openShop 中生效）
    this._traderDiscount = buffs.trader ? 0.9 : 1;
  }

  // 小 BOSS 击败后：三选一被动技能
  _offerSkillChoice() {
    if (this.skillChoice || this.gameOver || this.won) return;
    const owned = new Set(this.run.skills.map(s => s.id));
    const pool = skillsCfg.passive.filter(s => !owned.has(s.id));
    if (pool.length === 0) return;
    // 洗牌取 3 个
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    this.skillChoice = { options: pool.slice(0, Math.min(3, pool.length)) };
    this.audio?.skillActivate();
  }

  chooseSkill(index) {
    if (!this.skillChoice) return;
    const sk = this.skillChoice.options[index];
    this.skillChoice = null;
    if (!sk) return;
    if (this.run.addSkill(sk)) {
      this._applySkill(sk);
      this.showBanner(`获得被动技能：${sk.name}`, '#74c0fc', 2000);
      this.audio?.skillActivate();
    }
  }

  _applySkill(skill) {
    if (!skill) return;
    if (!this._appliedSkills) this._appliedSkills = new Set();
    if (this._appliedSkills.has(skill.id)) return;
    this._appliedSkills.add(skill.id);
    switch (skill.effect) {
      case 'moveSpeed': this.player.moveSpeedMult = skill.value; break;
      case 'fireRate': this.player.fireRateMult = skill.value; break;
      case 'bulletSpeed': this.player.bulletSpeedMult = skill.value; break;
      case 'maxHp':
        if (this.player.hpLocked) {
          this.showBanner('血条已被周目封锁，无法提升上限', '#868e96', 1600);
        } else {
          this.player.maxHp += skill.value; this.player.hp += skill.value;
        }
        break;
      case 'invincibleBonus': this.player.invincibleBonus = skill.value; break;
      case 'critChance': this.player.critChance = skill.value; break;
      // v1.5 新增被动
      case 'damageUp': this.player.damageMult *= skill.value; break;
      case 'critDamage': this.player.critMult = skill.value; break;
      case 'shieldStart': this.player.shield += skill.value; break;
      case 'goldBonus': this.run.goldMult = skill.value; break;
      case 'ammoSaver': this.run.ammoSaver = skill.value; break;
      case 'dodgeChance': this.player.dodgeChance = skill.value; break;
      case 'slowAura': this.player.slowAura = skill.value; break;
      case 'agile': this.player.moveSpeedMult *= skill.value; this.player.fireRateMult *= 0.9; break;
      case 'pierceStart': this.player.pierceStart = skill.value; break;
    }
    this._recordSeen('skills', skill.id);
  }

  // 记录 Meta 中"已发现"的道具 / 技能 / 子弹（用于成就与收藏）
  _recordSeen(kind, id) {
    if (!id) return;
    const meta = loadMeta();
    if (!meta.seen) meta.seen = { items: [], skills: [], bullets: [] };
    if (!meta.seen[kind]) meta.seen[kind] = [];
    if (!meta.seen[kind].includes(id)) {
      meta.seen[kind].push(id);
      saveMeta(meta);
      this.meta = meta;
    }
  }

  useItem(index) {
    const item = this.run.inventory[index];
    if (!item) return;
    const now = performance.now();
    let used = true;
    switch (item.effect) {
      case 'next3BonusDamage': this.player.nextBonus = 3; break;
      case 'next5Crit': this.player.nextCrit = 5; break;
      case 'reviveOnce': this.player.hasRevive = true; break;
      case 'clearDebuff': this.player.slowUntil = 0; this.player.stunUntil = 0; break;
      case 'invincible': this.player.invincibleUntil = now + 3000; break;
      case 'slowZone': this.slowZones.push({ x: this.player.x, y: this.player.y, r: 130, until: now + 6000 }); break;
      case 'heal1': this.player.heal(1); break;
      case 'shield1': this.player.shield++; break;
      case 'attackDouble': this.player.damageMult = 2; break;
      // v1.5 新增道具
      case 'next4Pierce': this.player.nextPierce = item.value || 4; break;
      case 'next3Spread': this.player.nextSpread = item.value || 3; break;
      case 'globalSlow': this.enemySlowUntil = now + (item.value || 4000); break;
      case 'clearBullets':
        this.eBullets.forEach(b => { this.spawnParticles(b.x, b.y, '#dee2e6', 2); b.destroy(); });
        this.eBullets = [];
        break;
      case 'freezeAll':
        this.enemies.forEach(e => { if (!e.dead) e.stunUntil = now + (item.value || 2000); });
        break;
      case 'next5BonusDamage': this.player.nextBonus = 5; this.player.bonusMult = 2; break;
      case 'critChance': this.player.critChance = (this.player.critChance || 0) + (item.value || 0.15); break;
      case 'maxHpUp':
        if (this.player.hpLocked) {
          this.showBanner('血条已被周目封锁，无法提升上限', '#868e96', 1600);
          used = false;
        } else {
          this.player.maxHp += (item.value || 1);
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + (item.value || 1));
        }
        break;
      case 'ammoRefill':
        this.run.specialAmmo += (item.value || 10);
        if (this.run.specialBullet === 'normal' && this.run.unlockedBullets.length > 1) {
          this.run.specialBullet = this.run.unlockedBullets[this.run.unlockedBullets.length - 1];
        }
        break;
      default: used = false;
    }
    if (used) {
      this.run.inventory.splice(index, 1);
      this.audio?.pickup();
      this.spawnParticles(this.player.x, this.player.y, '#ffd43b', 10);
      this._impactFx(this.player.x, this.player.y, '#ffd43b', false);
      this.addRing({
        x: this.player.x, y: this.player.y, startAt: now, duration: 320, radius: 74,
        color: 0xffd43b, damage: 0,
      });
    }
  }

  switchBullet() {
    const list = this.run.unlockedBullets;
    if (list.length <= 1) return;
    const i = list.indexOf(this.run.specialBullet);
    this.run.specialBullet = list[(i + 1) % list.length];
    if (this.run.specialAmmo <= 0 && this.run.specialBullet !== 'normal') {
      this.run.specialAmmo = 10;
    }
    this.audio?.button();
  }

  // ================= 房间 =================
  _loadRoom() {
    const room = this.run.room;
    if (!room) { this._victory(); return; }
    const area = this.run.area;

    // 清理上一间
    this.enemies.forEach(e => e.destroy());
    this.enemies = [];
    this.pBullets.forEach(b => b.destroy());
    this.pBullets = [];
    this.eBullets.forEach(b => b.destroy());
    this.eBullets = [];
    this.zones.forEach(z => this._destroyZone(z));
    this.zones = [];
    this.rings = [];
    this.drops.forEach(d => this._removeDropObj(d));
    this.drops = [];
    this.slowZones = [];
    this.cage = null;
    this.quiz = null;
    this.tilt = null;
    if (this.boss) { this.boss.destroy(); this.boss = null; }
    this.npcMgr.clear();
    this.shop = null;
    this.pendingShop = null;
    if (this.chest) {
      this.tweens.killTweensOf(this.chest.sprite);
      this.chest.sprite?.destroy();
      this.chest = null;
    }
    if (this.branch) {
      this.branch.objs?.forEach(o => o.destroy());
      this.branch = null;
    }
    this.cycleEvents?.clear();
    this.catchAnim = null;
    this.skillChoice = null;
    this.enemySlowUntil = 0;
    this._finalMemoryRoom = false;
    this.zoneGfx.clear();
    this.cageGfx.clear();

    // 房间主题（每个子区域随机使用一套配色变体）
    const themeVariant = this.run.themeVariants?.[room.area] || 0;
    const bgKey = 'bg_' + area.bg + (themeVariant ? 'v2' : '');
    this.bgImage?.setTexture(this.textures.exists(bgKey) ? bgKey : 'bg_' + area.bg);

    // 玩家回到左侧入口
    this.player.x = PLAY.x + 90;
    this.player.y = H / 2;
    this.player.invincibleUntil = performance.now() + 2000;

    // 房间状态
    this.roomCleared = !!room.cleared || room.type === 'item' || room.type === 'rest' || room.variant === 'treasure';
    this._setDoor(this.roomCleared);
    this.roomEnterLock = true;
    this._delay(300, () => { this.roomEnterLock = false; });

    this.audio?.startBgm('battle');

    // 房间标题
    const titles = {
      battle: '战斗房', trap: '陷阱房', item: '道具房', rest: '休息房', elite: '精英房',
      miniBoss: '小 BOSS', stageBoss: '关卡 BOSS', finalBoss: '最终 BOSS', branch: '分岔路',
    };
    let title = `${area.sub} ${area.subName} · ${titles[room.type] || ''}`;
    if (themeVariant) title += ' · 异色';
    if (room.variant === 'dark') title += ' · 黑暗层';
    else if (room.variant === 'challenge') title += ' · 挑战层';
    else if (room.variant === 'treasure') title += ' · 宝箱层';
    this.showBanner(title, '#adb5bd', 1600);

    if (room.type === 'battle' || room.type === 'trap' || room.type === 'elite') {
      const { list, diff } = this.run.buildEnemies(room);
      const hpK = (diff.hp || 1) * (this.cfg.hpMult ?? 1);
      const atkK = (diff.atk || 1) * (this.cfg.atkMult ?? 1);
      let hasElite = false;
      let eliteName = '';
      list.forEach((id, i) => {
        const x = PLAY.x + 200 + (i % 4) * 170 + Math.random() * 40;
        const y = PLAY.y + 140 + Math.floor(i / 4) * 150 + Math.random() * 40;
        const e = new Enemy(this, id, x, y, {
          damageMult: atkK, attackMult: atkK,
        });
        e.hp = Math.max(1, Math.round(e.hp * hpK));
        e.maxHp = e.hp;
        this.enemies.push(e);
        this._recordEnemy(id);
        if (e.kind === 'elite') { hasElite = true; eliteName = e.def.name; }
      });
      if (hasElite) this.showBanner(`⚠ 精英怪出现：${eliteName}`, '#ff6b6b', 1800);
      if (room.type === 'trap' || room.variant === 'treasure') {
        for (let i = 0; i < 3; i++) {
          this.slowZones.push({
            x: PLAY.x + 200 + i * 320, y: H / 2 + (i % 2 ? 100 : -100),
            r: 110, until: performance.now() + 999999,
          });
        }
      }
      if (room.variant === 'treasure') {
        // 宝箱层：宝物 + 陷阱
        this._spawnChest(PLAY.x + PLAY.w * 0.72, PLAY.y + PLAY.h * 0.3);
        this._spawnDrop(this.run.rollItem(true), PLAY.x + PLAY.w * 0.45, H / 2, 0);
        this._spawnDrop(this.run.rollItem(true), PLAY.x + PLAY.w * 0.56, H / 2 + 80, 0);
        this.showBanner('宝箱层：满地宝物，也满地陷阱', '#ffd43b', 2000);
      } else if (!this.run.chestAreas.has(room.area) && Math.random() < 0.4) {
        // 隐藏宝箱：每个子区域至多出现一次
        this.run.chestAreas.add(room.area);
        this._spawnChest(PLAY.x + PLAY.w * 0.8, PLAY.y + PLAY.h * 0.28);
        this.showBanner('角落里似乎藏着一个宝箱……', '#ffd43b', 1800);
      }
    } else if (room.type === 'branch') {
      this._spawnBranch();
    } else if (room.type === 'item') {
      const cost = room.area >= 1 ? 50 : 0;
      this._spawnDrop(this.run.rollItem(), PLAY.x + PLAY.w * 0.55, H / 2, cost);
      const npc = this.npcMgr.trySpawn(PLAY.x + PLAY.w * 0.75, H / 2 + 50);
      if (npc) this.showBanner(`遇到了 ${npc.def.name}`, npc.def.color, 1800);
    } else if (room.type === 'rest') {
      this.player.heal(1);
      this.showBanner('休息房：回复 1 格血', '#51cf66');
    } else if (room.type === 'miniBoss' || room.type === 'stageBoss' || room.type === 'finalBoss') {
      if (this.cycle === 8 && room.type === 'finalBoss') {
        // 八周目终章：王座前空无一人
        this._finalMemoryRoom = true;
        this.roomCleared = true;
        this._setDoor(true);
        this.showBanner('最终战场 · 空无一人', '#ffd43b', 2400);
      } else {
        const Cls = BOSS_CLASSES[room.boss];
        if (Cls) {
          const bx = W * 0.72;
          const by = H * 0.44;
          this.boss = new Cls(this, bx, by);
          // 周目 BOSS 血量倍率
          const mult = this.cfg.bossHpMult ?? 1;
          this.boss.hpList = this.boss.hpList.map(h => Math.max(1, Math.round(h * mult)));
          this.boss.hp = this.boss.hpList[0];
          this.boss.hpMax = this.boss.hp;
          const info = BOSS_INFO[room.boss];
          this.showBanner(`${room.type === 'miniBoss' ? '小 BOSS' : room.type === 'stageBoss' ? '关卡 BOSS' : '最终 BOSS'}：${info.name}`, info.color, 2200);
          this.audio?.startBgm(room.type === 'finalBoss' ? 'boss' : 'miniboss');
          // 图鉴记录
          this._recordBoss(room.boss);
          // 肘击王战前「希望与绝望」对白（根据信念 / 三败次数 / 周目变化）
          if (room.boss === 'zjw') {
            const showZJWLine = (tries) => {
              if (this.gameOver || this.won) return;
              if (this.dialogueActive) {
                if (tries > 0) this._delay(800, () => showZJWLine(tries - 1));
                return;
              }
              let line;
              if (this.meta.faith) line = '你……怎么还在？……不可能。';
              else if ((this.meta.threeDefeat || 0) >= 1) line = '又来一个送死的？';
              else if (this.cycle >= 6) line = '希望？绝望？走到这里的人，从来都只有绝望。';
              else line = '希望与绝望——站在我面前的人，从来都只有绝望。';
              this.showDialogue('肘击王', line, '#ff006e');
            };
            this._delay(700, () => showZJWLine(4));
          }
        }
      }
    }

    // 周目剧情事件
    if (this.cycle !== 1) {
      this.cycleEvents?.onRoomLoad(room, room.area);
    }
    if (this._finalMemoryRoom) {
      this.showDialogue('回忆', cycleStory.complete.lines[0], '#ffd43b');
    }

    // 传承空间触发（仅一周目）
    if (this.successionPending && !this.inherited && this.run.roomIndex >= this.successionPending.roomIndex) {
      this._delay(600, () => this._triggerSuccession());
    }

    // C3：得知身份后的独白
    if (room.area === 4 && this.run.identityRevealed && !this._c3LineShown && !this._finalMemoryRoom) {
      this._c3LineShown = true;
      this._delay(700, () => {
        if (!this.dialogueActive) {
          this.showDialogue('起义军', '……我知道自己是谁了。但我还是要走下去。', '#ffd43b');
        }
      });
    }
  }

  // 分岔路：安全路线 / 危险路线
  _spawnBranch() {
    const y = H / 2;
    const safeX = PLAY.x + PLAY.w * 0.36;
    const riskX = PLAY.x + PLAY.w * 0.64;
    const objs = [];
    const mk = (x, label, sub, color, iconKey) => {
      const box = this.add.image(x, y, 'ui_panel').setDisplaySize(260, 170).setDepth(45).setAlpha(0.96);
      const icon = this.add.image(x, y - 34, iconKey).setDisplaySize(52, 52).setDepth(46);
      const t1 = this.add.text(x, y + 14, label, {
        fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif', fontSize: '20px', color, fontStyle: 'bold',
      }).setOrigin(0.5).setDepth(46);
      const t2 = this.add.text(x, y + 46, sub, {
        fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif', fontSize: '13px', color: '#adb5bd',
      }).setOrigin(0.5).setDepth(46);
      this.tweens.add({ targets: [box, icon, t1, t2], y: `-=6`, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      objs.push(box, icon, t1, t2);
    };
    mk(safeX, '安全路线', '下一间：道具房', '#51cf66', 'item_ink_bottle');
    mk(riskX, '危险路线', '下一间：挑战层（精英怪 + 更多金币）', '#ff6b6b', 'item_red_pen');
    this.branch = { safe: { x: safeX, y }, risk: { x: riskX, y }, chosen: false, objs };
    this.showBanner('分岔路：选择一条路走过去', '#ffd43b', 2400);
  }

  _updateBranch() {
    const b = this.branch;
    if (!b || b.chosen) return;
    const p = this.player;
    if (Math.hypot(p.x - b.safe.x, p.y - b.safe.y) < 90) this._chooseBranch(false);
    else if (Math.hypot(p.x - b.risk.x, p.y - b.risk.y) < 90) this._chooseBranch(true);
  }

  _chooseBranch(risk) {
    const b = this.branch;
    if (!b || b.chosen) return;
    b.chosen = true;
    const next = this.run.rooms[this.run.roomIndex + 1];
    let msg = '';
    if (next && next.type !== 'miniBoss' && next.type !== 'stageBoss' && next.type !== 'finalBoss') {
      if (risk) {
        next.type = 'battle';
        next.variant = 'challenge';
        next.trash = 5;
        next.elite = 2;
        msg = '危险路线：下一间是挑战层（全是精英怪）';
      } else {
        next.type = 'item';
        delete next.variant;
        msg = '安全路线：下一间是道具房';
      }
    }
    b.objs?.forEach(o => o.destroy());
    this.branch = null;
    this._clearRoom();
    if (msg) this.showBanner(msg, risk ? '#ff6b6b' : '#51cf66', 2400);
  }

  // 身份揭示过场结束
  onRevealDone() {
    this.run.identityRevealed = true;
    this.showBanner('身份已揭示：你曾是肘击王最得意的门生', '#cc5de8', 2800);
    this.scene.resume();
  }

  _triggerSuccession() {
    this.inherited = true;
    const data = this.successionPending;
    this.meta.succession = null;
    saveMeta(this.meta);
    this.scene.pause();
    this.scene.launch('Inherit', { data });
  }

  applyInheritance(data) {
    if (!data) return;
    // 金币
    this.run.gold += data.gold || 0;
    // 道具
    (data.items || []).forEach(id => {
      const def = getItemById(id);
      if (def && this.run.inventory.length < 3 && !this.run.inventory.find(i => i.id === id)) {
        this.run.inventory.push(def);
      }
    });
    // 技能（继承全部被动技能，兼容旧的单技能快照）
    const skillIds = Array.isArray(data.skills) ? data.skills : (data.skill ? [data.skill] : []);
    skillIds.forEach(id => {
      const sk = typeof id === 'string' ? skillsCfg.passive.find(s => s.id === id) : id;
      if (sk && this.run.addSkill(sk)) this._applySkill(sk);
    });
    // 特殊子弹
    this.run.unlockedBullets = data.unlockedBullets || ['normal'];
    this.run.specialBullet = data.specialBullet || 'normal';
    this.run.specialAmmo = data.specialAmmo || 0;
    this.scene.resume();
    this.showBanner('传承完成：你继承了上一任的全部装备', '#fff3bf', 2600);
  }

  _spawnDrop(itemDef, x, y, cost = 0) {
    if (!itemDef) return;
    const sprite = this.add.image(x, y, itemDef.icon).setDisplaySize(64, 64).setDepth(45);
    // 悬浮 + 轻微摇摆的待机动画
    this.tweens.add({ targets: sprite, y: y - 8, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: sprite, angle: { from: -6, to: 6 }, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.drops.push({ x, y, item: itemDef, sprite, cost });
  }

  // 弹药掉落（补充特殊子弹）
  _spawnAmmo(x, y, amount = 5) {
    const sprite = this.add.image(x, y, 'bullet_player').setDisplaySize(30, 30).setDepth(45);
    this.tweens.add({ targets: sprite, y: y - 7, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.drops.push({ x, y, ammo: amount, sprite, cost: 0 });
  }

  _spawnChest(x, y) {
    const sprite = this.add.image(x, y, 'chest').setDisplaySize(72, 64).setDepth(46);
    this.tweens.add({ targets: sprite, y: y - 5, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.chest = { x, y, sprite, opened: false };
  }

  _openChest(now) {
    if (!this.chest || this.chest.opened) return;
    this.chest.opened = true;
    const c = this.chest;
    this.chest = null;
    // 宝箱开盖动画
    if (c.sprite) {
      this.tweens.killTweensOf(c.sprite);
      c.sprite.setTexture('chest_open');
      c.sprite.setDisplaySize(84, 74);
      this.tweens.add({
        targets: c.sprite, scaleX: c.sprite.scaleX * 1.15, scaleY: c.sprite.scaleY * 1.15,
        duration: 120, yoyo: true, ease: 'Back.easeOut',
      });
      this.tweens.add({
        targets: c.sprite, y: c.y - 12, alpha: 0, delay: 520, duration: 260,
        onComplete: () => c.sprite?.destroy(),
      });
    }
    this._impactFx(c.x, c.y - 10, '#ffd43b', true);
    const gold = 80;
    this.run.addGold(gold);
    this.audio?.gold();
    const item = this.run.rollItem(true);
    this._spawnDrop(item, c.x, c.y + 10, 0);
    this.showBanner(`隐藏宝箱：${gold} 金币 + ${item.name}`, '#ffd43b', 2400);
    this.spawnParticles(c.x, c.y, '#ffd43b', 16);
  }

  _spawnEnemyBullet(x, y, dx, dy, opts = {}) {
    const b = new Bullet(this, x, y, dx, dy, {
      ...opts, owner: 'enemy', texture: opts.texture || 'bullet_enemy',
      speed: opts.speed || 340,
    });
    this.eBullets.push(b);
    return b;
  }

  spawnEnemyBullet(x, y, dx, dy, opts = {}) {
    return this._spawnEnemyBullet(x, y, dx, dy, opts);
  }

  spawnMinion(id, x, y) {
    const e = new Enemy(this, id, x, y);
    this.enemies.push(e);
    this.spawnParticles(x, y, '#ffd43b', 6);
  }

  addZone(zone) {
    this.zones.push(zone);
    return zone;
  }

  removeZone(zone) {
    const i = this.zones.indexOf(zone);
    if (i >= 0) this.zones.splice(i, 1);
  }

  _destroyZone(z) { /* 纯数据，无需销毁 */ }

  addRing(opts) {
    this.rings.push({ ...opts, hit: false });
  }

  addCage(cx, cy, half, now) {
    this.cage = { cx, cy, half, hp: 3, maxHp: 3, until: now + 6000, lastHitAt: 0 };
  }

  setTilt(side, until) {
    this.tilt = { side, until };
  }

  showBanner(text, color = '#ffd43b', ms = 2000) {
    this.banner = { text, color, until: performance.now() + ms };
  }

  showDialogue(name, text, color = '#ffd43b') {
    this.dialogue = { name, text, color };
    this.dialogueActive = true;
  }

  closeDialogue() {
    this.dialogueActive = false;
    this.dialogue = null;
    if (this.pendingShop) {
      const { npcName } = this.pendingShop;
      this.pendingShop = null;
      this._openShop(npcName);
    }
  }

  // ===== 交易员商店 =====
  _openShop(npcName) {
    const items = [];
    const discount = this._traderDiscount || 1;
    for (let i = 0; i < 3; i++) {
      const def = this.run.rollItem(true);
      const base = def.rarity === '史诗' ? 160 : def.rarity === '稀有' ? 110 : 60;
      items.push({ def, price: Math.round(base * discount), sold: false });
    }
    this.shop = { npcName, items };
    this.audio?.button();
  }

  buyShopItem(i) {
    if (!this.shop) return;
    const entry = this.shop.items[i];
    if (!entry || entry.sold) return;
    if (this.run.gold < entry.price) {
      this.showBanner('金币不足', '#fa5252', 1400);
      this.audio?.playUi('error');
      return;
    }
    if (this.run.inventory.length >= 3) {
      this.showBanner('道具栏已满', '#fa5252', 1400);
      this.audio?.playUi('error');
      return;
    }
    this.run.gold -= entry.price;
    this.run.addItem(entry.def);
    this._recordSeen('items', entry.def.id);
    entry.sold = true;
    this.audio?.pickup();
    this.showBanner(`购买了 ${entry.def.name}`, '#ffd43b', 1600);
  }

  closeShop() {
    this.shop = null;
    this.audio?.button();
  }

  spawnParticles(x, y, color = '#ffd43b', n = 6) {
    // 设置中关闭/简化粒子效果时减少粒子数量
    if (!loadSettings().particles) n = Math.max(2, Math.ceil(n / 3));
    let tint = 0xffd43b;
    try { tint = Phaser.Display.Color.HexStringToColor(color).color; } catch (e) {}
    for (let i = 0; i < n; i++) {
      const isShard = i % 3 === 2;
      const p = this.add.image(x, y, isShard ? 'fx_shard' : 'p_spark')
        .setTint(isShard ? 0xffffff : tint)
        .setDepth(65)
        .setDisplaySize(isShard ? 14 : 14, isShard ? 14 : 14);
      const a = Math.random() * Math.PI * 2;
      const d = 18 + Math.random() * 46;
      this.tweens.add({
        targets: p,
        x: x + Math.cos(a) * d,
        y: y + Math.sin(a) * d + 8,
        angle: isShard ? (Math.random() - 0.5) * 320 : 0,
        alpha: 0,
        scale: 0.25,
        duration: 280 + Math.random() * 240,
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  // 命中 / 死亡冲击特效：像素爆闪 + 纸屑飞散
  _impactFx(x, y, color = '#ffd43b', big = false) {
    const ring = this.add.image(x, y, 'fx_hit')
      .setDisplaySize(big ? 92 : 44, big ? 92 : 44)
      .setTint(Phaser.Display.Color.HexStringToColor(color).color)
      .setDepth(79)
      .setAlpha(0.95)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({
      targets: ring, scaleX: ring.scaleX * 1.7, scaleY: ring.scaleY * 1.7,
      alpha: 0, duration: big ? 260 : 170, ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  _recordBoss(id) {
    const meta = loadMeta();
    meta.codex.bosses[id] = (meta.codex.bosses[id] || 0) + 1;
    saveMeta(meta);
    this.meta = meta;
  }

  _recordEnemy(id) {
    const meta = loadMeta();
    meta.codex.enemies[id] = (meta.codex.enemies[id] || 0) + 1;
    saveMeta(meta);
    this.meta = meta;
  }

  recordPoem() {
    this.run.poems++;
  }

  // ================= 主循环 =================
  // ===== 打击反馈辅助 =====
  _shake(duration = 80, intensity = 0.005) {
    const s = loadSettings();
    if (!s.shake) return;
    this.cameras.main.shake(duration, intensity);
  }

  _onPlayerHurt() {
    this._shake(150, 0.008);
    this.hitStopUntil = performance.now() + 70;
    if (this.player) this._impactFx(this.player.x, this.player.y, '#ff6b6b', false);
  }

  _damageNumber(x, y, amount, color = '#fff3bf') {
    const t = this.add.text(x, y - 12, String(amount), {
      fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
      fontSize: '20px', color, fontStyle: 'bold',
      stroke: '#000000', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(85);
    this.tweens.add({
      targets: t, y: y - 52, alpha: 0, duration: 480, ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  update(time, delta) {
    const now = performance.now();
    let dt = Math.min(0.05, delta / 1000);
    // 顿帧：命中瞬间短暂冻结，增强打击感
    if (now < this.hitStopUntil) dt = 0;

    if (this.gameOver || this.won) return;

    // 对话中：暂停战斗逻辑
    if (this.dialogueActive) {
      this.player.syncSprite(now);
      return;
    }

    // 商店中：暂停战斗
    if (this.shop) {
      this.player.syncSprite(now);
      return;
    }

    // 三选一技能选择中：暂停战斗
    if (this.skillChoice) {
      this.player.syncSprite(now);
      return;
    }

    // 答题中：暂停战斗
    if (this.quiz) {
      if (this.quiz.result && now > this.quiz.resultUntil) this._endQuiz();
      this.player.syncSprite(now);
      return;
    }

    this.inputCtrl.update();
    const move = this.inputCtrl.getMove();

    // 记录移动方向（回声模仿）
    if (Math.abs(move.x) > 0.1 || Math.abs(move.y) > 0.1) {
      this.lastMoveDir = { x: move.x, y: move.y };
    }

    // 天平倾斜：重的一侧减速
    if (this.tilt && now < this.tilt.until) {
      const onLeft = this.player.x < W / 2;
      if ((this.tilt.side === 'left') === onLeft) this.player.slowUntil = Math.max(this.player.slowUntil, now + 120);
    }

    this.player.update(dt, move, now);
    this._updateBranch();

    // 房间边界：未清空时不能进入门
    const maxX = this.roomCleared ? W : DOOR.x - 18;
    if (this.player.x > maxX - 16) this.player.x = maxX - 16;

    // 射击
    if (this.inputCtrl.isFiring()) this._playerFire(now);

    // 敌人
    for (const e of this.enemies) e.update(dt, now, this.player);
    this.enemies = this.enemies.filter(e => !e.dead);

    // BOSS
    if (this.boss) {
      if (!this.boss.defeated) this.boss.update(dt, now, this.player);
      this.boss.syncSprite(now);
    }

    // 子弹更新
    for (const b of this.pBullets) b.update(dt, now);
    this.pBullets = this.pBullets.filter(b => { if (b.dead) { b.destroy(); return false; } return true; });
    for (const b of this.eBullets) b.update(dt, now);
    this.eBullets = this.eBullets.filter(b => { if (b.dead) { b.destroy(); return false; } return true; });

    this._updateZones(dt, now);
    this._updateRings(dt, now);
    this._updateCage(now);
    this._updateDrops(now);
    this.npcMgr.update(now);
    this.cycleEvents.update(dt, now);
    this._collide(now);

    // 房间清空判定
    this._checkRoomCleared();

    // 进入下一间
    if (this.roomCleared && !this.roomEnterLock && this.player.x > DOOR.x - 26 && Math.abs(this.player.y - H / 2) < 74) {
      this._nextRoom();
      return;
    }

    // 玩家同步
    this.player.syncSprite(now);
    this._updateSlowZones(now);
  }

  _updateSlowZones(now) {
    this.slowZones = this.slowZones.filter(z => now < z.until);
  }

  isSlowed(x, y) {
    for (const z of this.slowZones) {
      if (Math.hypot(x - z.x, y - z.y) < z.r) return true;
    }
    return false;
  }

  _playerFire(now) {
    const w = getWeaponById(this.run.weapon);
    const cd = w.cd * this.player.fireRateMult;
    if (now - this.player.lastFireAt < cd) return;
    this.player.lastFireAt = now;

    // 瞄准：手动瞄准 > 自动瞄准最近目标
    let dir = this.inputCtrl.getAimDir(this.player.x, this.player.y);
    if (!dir) dir = this._autoAim();
    if (!dir) dir = { x: this.player.facingX, y: 0 };
    this.player.setFacing(dir.x, dir.y);
    this.player.triggerAttack(now);

    const bulletDef = getBulletById(this.run.specialBullet);
    const useSpecial = this.run.specialBullet !== 'normal' && this.run.specialAmmo > 0;

    let count = w.count || 1;
    let spread = w.spread || 0;
    let pierce = w.pierce || 0;
    let speed = w.speed * this.player.bulletSpeedMult;
    let texture = w.texture;
    let size = w.size;
    let special = null;
    let homing = false;
    let rotateToDir = false;
    let damage = w.damage;

    if (useSpecial) {
      damage = bulletDef.damage;
      speed = 780 * this.player.bulletSpeedMult;
      count = 1; spread = 0; pierce = 0;
      if (this.run.specialBullet === 'ink') { texture = 'bullet_ink'; special = 'ink'; size = 24; }
      else if (this.run.specialBullet === 'staple') { texture = 'bullet_staple'; special = 'staple'; size = 30; rotateToDir = true; }
      else if (this.run.specialBullet === 'red_cross') { texture = 'bullet_cross'; special = 'red_cross'; size = 30; pierce = 3; rotateToDir = true; }
      else if (this.run.specialBullet === 'spread') { texture = 'bullet_ink'; special = 'ink'; size = 22; count = 3; spread = 0.2; damage = 1; }
      else if (this.run.specialBullet === 'heavy') { texture = 'bullet_heavy'; size = 32; pierce = 1; damage = 3; }
      else if (this.run.specialBullet === 'homing') { texture = 'bullet_homing'; homing = true; size = 22; damage = 1; }
      else if (this.run.specialBullet === 'bomb') { texture = 'bullet_bomb'; special = 'bomb'; size = 28; damage = 2; }
      // 省弹被动：概率不消耗弹药
      if (this.run.ammoSaver && Math.random() < this.run.ammoSaver) {
        this.spawnParticles(this.player.x, this.player.y, '#74c0fc', 2);
      } else {
        this.run.specialAmmo--;
        if (this.run.specialAmmo <= 0) {
          this.run.specialBullet = 'normal';
          this.showBanner('特殊弹用尽', '#868e96', 1200);
        }
      }
    }

    // 道具效果：三向散射 / 穿透
    if (this.player.nextSpread > 0) {
      this.player.nextSpread--;
      if (count < 3) { count = 3; spread = Math.max(spread, 0.2); }
    }
    if (this.player.nextPierce > 0) { this.player.nextPierce--; pierce += 1; }
    pierce += (this.player.pierceStart || 0);

    // 暴击 / 增伤
    if (this.player.nextCrit > 0) { this.player.nextCrit--; damage *= (this.player.critMult || 2); }
    else if (this.player.critChance && Math.random() < this.player.critChance) damage *= (this.player.critMult || 2);
    if (this.player.nextBonus > 0) { this.player.nextBonus--; damage *= (this.player.bonusMult || 1.5); }
    damage *= (this.player.damageMult || 1);

    const base = Math.atan2(dir.y, dir.x);
    for (let i = 0; i < count; i++) {
      const a = base + (count > 1 ? (i - (count - 1) / 2) * spread : 0);
      const ddx = Math.cos(a), ddy = Math.sin(a);
      const b = new Bullet(this, this.player.x + ddx * 24, this.player.y + ddy * 24, ddx, ddy, {
        speed, damage, pierce, texture, size, owner: 'player', special, r: 9,
        rotateToDir, homing,
      });
      this.pBullets.push(b);
      this.stats.shotsFired++;
    }
    this.audio?.shoot();

    // 枪口火焰（高精度像素特效）
    const mx = this.player.x + dir.x * 40;
    const my = this.player.y + dir.y * 40;
    const flash = this.add.image(mx, my, 'fx_muzzle')
      .setDisplaySize(44, 34)
      .setRotation(base)
      .setDepth(78)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.95);
    if (useSpecial) flash.setTint(0xcc5de8);
    this.tweens.add({ targets: flash, alpha: 0, scaleX: 0.4, scaleY: 0.4, duration: 85, onComplete: () => flash.destroy() });
    this.spawnParticles(mx, my, useSpecial ? '#cc5de8' : (w.color || '#ffd43b'), 3);
    if (useSpecial || damage >= 2) this._shake(45, 0.002);
  }

  _autoAim() {
    let best = null;
    let bestD = Infinity;
    const targets = [];
    for (const e of this.enemies) if (!e.dead) targets.push({ x: e.x, y: e.y });
    if (this.boss && !this.boss.defeated) targets.push({ x: this.boss.x, y: this.boss.y });
    if (this.boss instanceof BossTimer) {
      for (const b of this.boss.bombs) targets.push({ x: b.x, y: b.y });
    }
    for (const t of targets) {
      const d = Math.hypot(t.x - this.player.x, t.y - this.player.y);
      if (d < bestD) { bestD = d; best = t; }
    }
    if (!best) return null;
    const dx = best.x - this.player.x;
    const dy = best.y - this.player.y;
    const len = Math.hypot(dx, dy) || 1;
    return { x: dx / len, y: dy / len };
  }

  _updateZones(dt, now) {
    // 清理过期 zone
    this.zones = this.zones.filter(z => {
      if (z.until && now > z.until) return false;
      if (z.type === 'wave' && now > (z.until || 0)) return false;
      return true;
    });
    // 更新 wave 移动
    for (const z of this.zones) {
      if (z.type === 'wave') z.y += z.vy * dt;
    }

    // 绘制
    const g = this.zoneGfx;
    g.clear();
    // 减速区域
    for (const z of this.slowZones) {
      g.fillStyle(0x4dabf7, 0.10);
      g.fillCircle(z.x, z.y, z.r);
      g.lineStyle(2, 0x4dabf7, 0.3);
      g.strokeCircle(z.x, z.y, z.r);
    }
    for (const z of this.zones) {
      const tele = z.telegraphUntil && now < z.telegraphUntil;
      if (z.type === 'line') {
        g.lineStyle(tele ? 3 : z.w, z.color, tele ? 0.6 : 0.55);
        g.beginPath(); g.moveTo(z.x1, z.y1); g.lineTo(z.x2, z.y2); g.strokePath();
        if (tele) {
          g.lineStyle(1, 0xffffff, 0.5);
          g.beginPath(); g.moveTo(z.x1, z.y1); g.lineTo(z.x2, z.y2); g.strokePath();
        }
      } else if (z.type === 'circle' || z.type === 'halo') {
        g.fillStyle(z.color, tele ? 0.10 : 0.22);
        g.fillCircle(z.x, z.y, z.r);
        g.lineStyle(3, z.color, 0.9);
        g.strokeCircle(z.x, z.y, z.r);
      } else if (z.type === 'pillar') {
        g.fillStyle(z.color, 0.20);
        g.fillRect(z.x - z.w / 2, PLAY.y, z.w, PLAY.h);
        g.lineStyle(2, z.color, 0.7);
        g.strokeRect(z.x - z.w / 2, PLAY.y, z.w, PLAY.h);
      } else if (z.type === 'safe') {
        // 广播站安全区
        g.fillStyle(z.color, 0.16);
        g.fillCircle(z.x, z.y, z.r);
        g.lineStyle(3, z.color, 0.9);
        g.strokeCircle(z.x, z.y, z.r);
        g.lineStyle(1, 0xffffff, 0.4);
        g.strokeCircle(z.x, z.y, z.r - 8);
      } else if (z.type === 'wave') {
        g.fillStyle(z.color, 0.35);
        g.fillRect(PLAY.x, z.y - z.thickness / 2, PLAY.w, z.thickness);
        g.lineStyle(2, 0xffffff, 0.6);
        g.beginPath(); g.moveTo(PLAY.x, z.y); g.lineTo(PLAY.x + PLAY.w, z.y); g.strokePath();
      } else if (z.type === 'ink') {
        g.fillStyle(0x9c6bff, 0.25);
        g.fillCircle(z.x, z.y, z.r);
        g.lineStyle(2, 0xb197fc, 0.6);
        g.strokeCircle(z.x, z.y, z.r);
      }
    }
  }

  _updateRings(dt, now) {
    for (const r of this.rings) {
      if (now < r.startAt) continue;
      const t = (now - r.startAt) / r.duration;
      if (t >= 1) { r.done = true; continue; }
      const radius = r.radius * t;
      if (!r.hit && r.damage > 0) {
        const d = Math.hypot(this.player.x - r.x, this.player.y - r.y);
        if (Math.abs(d - radius) < 34) {
          r.hit = true;
          if (r.slowMs) {
            this.player.slowUntil = Math.max(this.player.slowUntil, now + r.slowMs);
          }
          const died = this.player.takeDamage(now, r.damage);
          if (died) this.onPlayerDeath();
        }
      } else if (r.slowMs && !r.hit) {
        const d = Math.hypot(this.player.x - r.x, this.player.y - r.y);
        if (Math.abs(d - radius) < 34) {
          r.hit = true;
          this.player.slowUntil = Math.max(this.player.slowUntil, now + r.slowMs);
          this.audio?.hurt();
        }
      }
    }
    this.rings = this.rings.filter(r => !r.done);

    // 绘制 ring
    const g = this.zoneGfx;
    for (const r of this.rings) {
      if (now < r.startAt) {
        // 预警
        g.lineStyle(3, r.color || 0xff6b6b, 0.5 + 0.3 * Math.sin(now / 80));
        g.strokeCircle(r.x, r.y, r.radius * 0.25);
      } else {
        const t = (now - r.startAt) / r.duration;
        const radius = r.radius * t;
        g.lineStyle(8, r.color || 0xff6b6b, 1 - t * 0.6);
        g.strokeCircle(r.x, r.y, radius);
        g.lineStyle(2, 0xffffff, 0.5 * (1 - t));
        g.strokeCircle(r.x, r.y, radius);
      }
    }
  }

  _updateCage(now) {
    const g = this.cageGfx;
    g.clear();
    if (!this.cage) return;
    const c = this.cage;
    if (now > c.until) { this.cage = null; return; }
    const { cx, cy, half } = c;
    // 阻挡玩家（关在笼内）
    const r = this.player.radius;
    this.player.x = Math.max(cx - half + r, Math.min(cx + half - r, this.player.x));
    this.player.y = Math.max(cy - half + r, Math.min(cy + half - r, this.player.y));
    // 绘制
    g.lineStyle(10, 0xff6b6b, 0.9);
    g.strokeRect(cx - half, cy - half, half * 2, half * 2);
    g.lineStyle(3, 0xffffff, 0.5);
    g.strokeRect(cx - half, cy - half, half * 2, half * 2);
    // 血量条
    const pct = c.hp / c.maxHp;
    g.fillStyle(0x000000, 0.6);
    g.fillRect(cx - 50, cy - half - 20, 100, 10);
    g.fillStyle(0x51cf66, 1);
    g.fillRect(cx - 50, cy - half - 20, 100 * pct, 10);
  }

  _updateDrops(now) {
    // 隐藏宝箱
    if (this.chest && !this.chest.opened) {
      if (Math.hypot(this.player.x - this.chest.x, this.player.y - this.chest.y) < 52) {
        this._openChest(now);
      }
    }
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      if (Math.hypot(this.player.x - d.x, this.player.y - d.y) < 44) {
        // 弹药拾取
        if (d.ammo) {
          if (this.run.specialBullet === 'normal' && this.run.unlockedBullets.length > 1) {
            this.run.specialBullet = this.run.unlockedBullets[this.run.unlockedBullets.length - 1];
          }
          this.run.specialAmmo += d.ammo;
          this.audio?.pickup();
          this.showBanner(`弹药 +${d.ammo}`, '#74c0fc', 1200);
          this.spawnParticles(d.x, d.y, '#74c0fc', 6);
          if (d.sprite) {
            this.tweens.killTweensOf(d.sprite);
            this.tweens.add({
              targets: d.sprite, y: d.sprite.y - 30, alpha: 0, scaleX: d.sprite.scaleX * 1.3, scaleY: d.sprite.scaleY * 1.3,
              duration: 200, onComplete: () => d.sprite?.destroy(),
            });
          }
          this.drops.splice(i, 1);
          continue;
        }
        const item = d.item;
        // 道具房收费
        if (d.cost > 0 && this.run.gold < d.cost) {
          if (now - (this._costHintAt || 0) > 1200) {
            this._costHintAt = now;
            this.showBanner(`需要 ${d.cost} 金币才能拿走`, '#fa5252', 1200);
          }
          continue;
        }
        if (d.cost > 0) this.run.gold -= d.cost;
        if (item.id === 'faith') {
          this.player.damageMult = 2;
          this.showBanner('获得信念：攻击力翻倍', '#fff3bf', 2600);
        } else if (this.run.addItem(item)) {
          this.showBanner(`获得道具：${item.name}`, '#ffd43b', 1800);
        } else {
          this.showBanner('道具栏已满', '#868e96', 1200);
          if (d.cost > 0) this.run.gold += d.cost; // 退还
          continue;
        }
        this._recordSeen('items', item.id);
        this.audio?.pickup();
        this.spawnParticles(d.x, d.y, '#ffd43b', 10);
        this._impactFx(d.x, d.y, '#ffd43b', false);
        // 拾取动画：放大上浮淡出
        if (d.sprite) {
          this.tweens.killTweensOf(d.sprite);
          this.tweens.add({
            targets: d.sprite,
            y: d.sprite.y - 36,
            scaleX: d.sprite.scaleX * 1.35,
            scaleY: d.sprite.scaleY * 1.35,
            alpha: 0,
            duration: 220,
            ease: 'Cubic.easeOut',
            onComplete: () => d.sprite?.destroy(),
          });
        }
        this.drops.splice(i, 1);
      }
    }
  }

  _collide(now) {
    // 墨迹区域持续伤害敌人 / BOSS
    for (const z of this.zones) {
      if (z.type !== 'ink') continue;
      if (now < (z.lastHitAt || 0) + z.tickMs) continue;
      let hitAny = false;
      for (const e of this.enemies) {
        if (e.dead) continue;
        if (Math.hypot(e.x - z.x, e.y - z.y) < z.r + e.radius) {
          e.takeHit(1, now);
          hitAny = true;
        }
      }
      if (this.boss && !this.boss.defeated) {
        const hb = this.boss.getHitBox();
        if (z.x > hb.x - z.r && z.x < hb.x + hb.w + z.r && z.y > hb.y - z.r && z.y < hb.y + hb.h + z.r) {
          this.boss.takeHit(1, now);
          hitAny = true;
        }
      }
      if (hitAny) z.lastHitAt = now;
    }

    // 玩家子弹 vs 敌人
    for (let i = this.pBullets.length - 1; i >= 0; i--) {
      const b = this.pBullets[i];
      let hit = false;
      // vs 炸弹
      if (this.boss instanceof BossTimer && this.boss.hitBomb(b.x, b.y)) {
        if (!b._counted) { b._counted = true; this.stats.shotsHit++; }
        hit = true;
      }
      if (!hit) {
        for (const e of this.enemies) {
          if (e.dead) continue;
          if (Math.hypot(b.x - e.x, b.y - e.y) < e.radius + b.r) {
            if (!b._counted) { b._counted = true; this.stats.shotsHit++; }
            e.takeHit(b.damage, now, b.vx, b.vy);
            this._applyBulletSpecial(b, e);
            this.spawnParticles(b.x, b.y, e.color, 5);
            this._damageNumber(e.x, e.y - e.radius, b.damage, b.damage >= 2 ? '#ffd43b' : '#ffffff');
            this._shake(45, 0.0022);
            this.audio?.hit();
            if (b.pierce > 0) b.pierce--;
            else hit = true;
            break;
          }
        }
      }
      // vs BOSS
      if (!hit && this.boss && !this.boss.defeated) {
        const hb = this.boss.getHitBox();
        if (b.x > hb.x && b.x < hb.x + hb.w && b.y > hb.y && b.y < hb.y + hb.h) {
          if (!b._counted) { b._counted = true; this.stats.shotsHit++; }
          this.boss.takeHit(b.damage, now);
          this._applyBulletSpecial(b, null);
          this.spawnParticles(b.x, b.y, '#ffffff', 4);
          this._damageNumber(this.boss.x + (Math.random() - 0.5) * 70, this.boss.y - 40, b.damage, '#ff8787');
          this._shake(55, 0.003);
          this.hitStopUntil = now + 30;
          this.audio?.hit();
          if (b.pierce > 0) b.pierce--;
          else hit = true;
        }
      }
      // vs 牢笼
      if (!hit && this.cage) {
        const c = this.cage;
        const nearX = Math.abs(Math.abs(b.x - c.cx) - c.half) < 14 && Math.abs(b.y - c.cy) < c.half + 14;
        const nearY = Math.abs(Math.abs(b.y - c.cy) - c.half) < 14 && Math.abs(b.x - c.cx) < c.half + 14;
        if (nearX || nearY) {
          this.cage.hp--;
          hit = true;
          this.spawnParticles(b.x, b.y, '#ff6b6b', 4);
          if (this.cage.hp <= 0) {
            this.cage = null;
            this.showBanner('书写牢笼被打破！', '#51cf66');
          }
        }
      }
      if (hit) {
        b.dead = true;
      }
    }

    // 敌人子弹 vs 玩家
    for (let i = this.eBullets.length - 1; i >= 0; i--) {
      const b = this.eBullets[i];
      if (Math.hypot(b.x - this.player.x, b.y - this.player.y) < this.player.radius + b.r) {
        b.dead = true;
        if (b.slowMs) this.player.slowUntil = Math.max(this.player.slowUntil, now + b.slowMs);
        if (b.stunMs) this.player.stunUntil = Math.max(this.player.stunUntil, now + b.stunMs);
        const died = this.player.takeDamage(now, b.damage);
        this.spawnParticles(this.player.x, this.player.y, '#ff6b6b', 6);
        this.audio?.hurt();
        if (died) { this.onPlayerDeath(); return; }
      }
    }

    // 敌人接触 vs 玩家
    for (const e of this.enemies) {
      if (e.dead) continue;
      if (Math.hypot(e.x - this.player.x, e.y - this.player.y) < e.radius + this.player.radius) {
        if (e.def.attack === 'contact_slow') {
          this.player.slowUntil = Math.max(this.player.slowUntil, now + 2000);
        }
        const died = this.player.takeDamage(now, 1);
        if (died) { this.onPlayerDeath(); return; }
      }
    }

    // 区域伤害
    for (const z of this.zones) {
      if (z.damage <= 0) continue;
      if (z.telegraphUntil && now < z.telegraphUntil) continue;
      if (now < (z.lastHitAt || 0) + (z.tickMs || 800)) continue;
      let hit = false;
      if (z.type === 'line') {
        hit = this._distToSegment(this.player.x, this.player.y, z.x1, z.y1, z.x2, z.y2) < z.w / 2 + this.player.radius;
      } else if (z.type === 'circle' || z.type === 'halo') {
        hit = Math.hypot(this.player.x - z.x, this.player.y - z.y) < z.r + this.player.radius;
      } else if (z.type === 'pillar') {
        hit = Math.abs(this.player.x - z.x) < z.w / 2 + this.player.radius;
      } else if (z.type === 'wave') {
        if (Math.abs(this.player.y - z.y) < (z.thickness || 24) / 2 + this.player.radius) {
          if (z.onlyIfMoving) {
            const mv = this.inputCtrl.getMove();
            hit = Math.hypot(mv.x, mv.y) > 0.2;
          } else hit = true;
        }
      }
      if (hit) {
        z.lastHitAt = now;
        const died = this.player.takeDamage(now, z.damage);
        this.audio?.hurt();
        if (died) { this.onPlayerDeath(); return; }
      }
    }
  }

  _applyBulletSpecial(b, enemy) {
    if (b.special === 'ink') {
      this.zones.push({
        type: 'ink', x: b.x, y: b.y, r: 70, until: performance.now() + 3000,
        tickMs: 400, lastHitAt: 0, color: 0x9c6bff,
      });
    } else if (b.special === 'staple' && enemy) {
      enemy.stunUntil = performance.now() + 1000;
      enemy.speedBoostUntil = 0;
    } else if (b.special === 'bomb') {
      // 爆破弹：命中后范围爆炸
      const bx = b.x, by = b.y;
      const now = performance.now();
      this.spawnParticles(bx, by, '#ff922b', 14);
      this._impactFx(bx, by, '#ff922b', true);
      this._shake(90, 0.004);
      this.audio?.explosion?.();
      this.addRing({ x: bx, y: by, startAt: now, duration: 280, radius: 120, color: 0xff922b, damage: 0 });
      for (const e of this.enemies) {
        if (e.dead) continue;
        if (Math.hypot(e.x - bx, e.y - by) < 120 + e.radius) e.takeHit(2, now);
      }
      if (this.boss && !this.boss.defeated) {
        const hb = this.boss.getHitBox();
        const cx = Math.max(hb.x, Math.min(hb.x + hb.w, bx));
        const cy = Math.max(hb.y, Math.min(hb.y + hb.h, by));
        if (Math.hypot(cx - bx, cy - by) < 120) this.boss.takeHit(2, now);
      }
    }
  }

  _distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const len2 = dx * dx + dy * dy || 1;
    let t = ((px - x1) * dx + (py - y1) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    const cx = x1 + dx * t, cy = y1 + dy * t;
    return Math.hypot(px - cx, py - cy);
  }

  _checkRoomCleared() {
    const room = this.run.room;
    if (!room || this.roomCleared) return;
    if (room.type === 'battle' || room.type === 'trap' || room.type === 'elite') {
      if (this.enemies.length === 0) {
        this._clearRoom();
      }
    } else if (this.boss && this.boss.defeated) {
      this._clearRoom();
    }
  }

  _clearRoom() {
    this.roomCleared = true;
    this.run.room.cleared = true;
    this._setDoor(true);
    this.showBanner('房间清空！前往右侧出口 →', '#51cf66', 2200);
    this.audio?.skillActivate();
  }

  _nextRoom() {
    const prevArea = this.run.room.area;
    const next = this.run.advance();
    if (!next) { this._victory(); return; }
    this.audio?.button();
    if (next.area !== prevArea) {
      const area = AREAS[next.area];
      this.showBanner(`进入 ${area.id} · ${area.name} —— ${area.subName}`, '#ffd43b', 2600);
    }
    this._loadRoom();
  }

  // ================= 击杀 / BOSS 奖励 / 死亡 / 胜利 =================
  onEnemyKilled(enemy) {
    const now = performance.now();
    const elite = enemy.kind === 'elite';
    this.spawnParticles(enemy.x, enemy.y, enemy.color || '#ffffff', 12);
    this._impactFx(enemy.x, enemy.y, enemy.color || '#ffd43b', elite);
    this.addRing({
      x: enemy.x, y: enemy.y, startAt: now, duration: 220,
      radius: enemy.radius * 2.4, color: 0xffd43b, damage: 0,
    });
    this._shake(elite ? 120 : 55, elite ? 0.006 : 0.0025);
    this.hitStopUntil = Math.max(this.hitStopUntil, now + (elite ? 80 : 30));
    this.audio?.enemyDie();
    const range = enemy.def.gold || [5, 10];
    const g = Math.floor(range[0] + Math.random() * (range[1] - range[0] + 1));
    this.run.addGold(g);
    if (g > 0) this.audio?.gold();
    const dropChance = elite ? 0.35 : 0.05;
    if (Math.random() < dropChance) {
      this._spawnDrop(this.run.rollItem(elite ? false : true), enemy.x, enemy.y);
    }
    // 弹药掉落（补充特殊子弹）
    const ammoChance = elite ? 0.25 : 0.08;
    if (this.run.unlockedBullets.length > 1 && Math.random() < ammoChance) {
      this._spawnAmmo(enemy.x + 18, enemy.y + 10, 5);
    }
    // 图鉴击败统计
    const m2 = loadMeta();
    if (!m2.codex.defeated) m2.codex.defeated = {};
    m2.codex.defeated[enemy.id] = (m2.codex.defeated[enemy.id] || 0) + 1;
    saveMeta(m2);
    this.meta = m2;
    enemy.playDeath();
  }

  onBossDefeated(id, boss) {
    this.audio?.bossDie();
    this._shake(420, 0.012);
    this._impactFx(boss.x, boss.y, boss.color || '#ffd43b', true);
    this.spawnParticles(boss.x, boss.y, boss.color || '#ffd43b', 24);
    this.addRing({
      x: boss.x, y: boss.y, startAt: performance.now(), duration: 520, radius: 260,
      color: 0xffd43b, damage: 0,
    });
    this.hitStopUntil = performance.now() + 120;
    this.roomCleared = true;
    if (this.run.room) this.run.room.cleared = true;
    this._setDoor(true);
    // 给玩家时间看清结算 / 对话
    this.roomEnterLock = true;
    this._delay(2400, () => { this.roomEnterLock = false; });

    const info = BOSS_INFO[id];
    this.stats.bosses.push(info?.name || id);
    this.showBanner(`击败 ${info?.name || id}！`, '#51cf66', 2600);

    // 金币奖励
    const gold = id === 'zjw' ? 500 : id === 'bulletin' || id === 'tribunal' || id === 'divide' ? 300 : 200;
    this.run.addGold(gold);
    this.audio?.gold();

    // 稀有道具掉落
    const item = this.run.rollItem();
    this._spawnDrop(item, boss.x, boss.y);

    // 特殊子弹解锁
    const bulletId = BOSS_REWARD_BULLET[id];
    if (bulletId) {
      if (!this.run.unlockedBullets.includes(bulletId)) this.run.unlockedBullets.push(bulletId);
      this.run.specialBullet = bulletId;
      const def = getBulletById(bulletId);
      this.run.specialAmmo = def.ammo > 0 ? def.ammo : 10;
      this._recordSeen('bullets', bulletId);
      this.showBanner(`解锁特殊子弹：${def.name}`, '#ffd43b', 2200);
    }

    // 记录图鉴击败与成就进度
    const meta = loadMeta();
    meta.codex.bosses[id + '_defeated'] = 1;
    if (!meta.records) meta.records = { speedruns: [], bossKills: {} };
    if (!meta.records.bossKills) meta.records.bossKills = {};
    meta.records.bossKills[id] = true;
    saveMeta(meta);
    this.meta = meta;
    checkAchievements(this, meta);

    // 周目剧情 BOSS 后事件
    this.cycleEvents?.onBossDefeated(id, boss);

    // 小 BOSS 击败后：三选一被动技能
    const MINI_BOSSES = ['reader', 'timer', 'chalkboard', 'ranking', 'overseer', 'broadcast'];
    if (MINI_BOSSES.includes(id)) {
      this._delay(1900, () => this._offerSkillChoice());
    }

    // 小 BOSS 击败后解救一名 NPC
    if (id !== 'zjw' && id !== 'bulletin' && id !== 'tribunal' && id !== 'divide') {
      this._delay(1200, () => {
        const npc = this.npcMgr.trySpawn(boss.x - 100, boss.y + 70);
        if (npc) this.showBanner(`解救：${npc.def.name}`, npc.def.color, 1800);
      });
    }

    // 叙事
    if (id === 'tribunal') {
      this._delay(1500, () => {
        this.scene.pause();
        this.scene.launch('Reveal');
      });
    } else if (id === 'zjw') {
      this.won = true;
      this._delay(1200, () => this._victory());
    }
  }

  onPlayerDeath() {
    if (this.gameOver || this.won) return;
    this.gameOver = true;
    this._shake(320, 0.011);
    this._impactFx(this.player.x, this.player.y, '#ff6b6b', true);
    this.spawnParticles(this.player.x, this.player.y, '#ff8787', 16);
    this.player.playDeath();
    this.audio?.defeat();

    const meta = loadMeta();
    meta.deaths++;
    meta.bestRooms = Math.max(meta.bestRooms || 0, this.run.roomIndex + 1);
    meta.totalPoems = (meta.totalPoems || 0) + (this.run.poems || 0);

    const stats = {
      gen: meta.gen,
      cycle: this.cycle,
      rebel: meta.rebel,
      roomIndex: this.run.roomIndex,
      roomName: this.run.room ? `${this.run.area.sub} ${this.run.area.subName}` : '',
      areaName: this.run.area ? `${this.run.area.id} · ${this.run.area.name}` : '',
      gold: this.run.gold,
      items: this.run.inventory.map(i => i.name),
      skill: this.run.passiveSkill?.name || '',
      weapon: getWeaponById(this.run.weapon).name,
      poems: this.run.poems,
      timeMs: performance.now() - this.run.startTime,
      killedBy: this.boss ? this.boss.name : '路上的敌人',
      bosses: [...this.stats.bosses],
      shotsFired: this.stats.shotsFired,
      shotsHit: this.stats.shotsHit,
      hitRate: this.stats.shotsFired > 0 ? Math.round((this.stats.shotsHit / this.stats.shotsFired) * 100) : 0,
      threeDefeat: false,
      cycleRetry: false,
    };

    // 周目 2-8：主角不变，在存档点复活，损失一半金币
    if (this.cycle > 1) {
      const snap = this.run.snapshot();
      const lost = Math.floor((snap.gold || 0) / 2);
      snap.gold = (snap.gold || 0) - lost;
      snap.roomIndex = this.run.roomIndex;
      meta.cycleRun = snap;
      saveMeta(meta);
      stats.cycleRetry = true;
      stats.lostGold = lost;
      stats.gold = snap.gold;
      checkAchievements(this, meta);
      this.scene.stop('Hud');
      this._delay(700, () => {
        this.scene.start('End', stats);
      });
      return;
    }

    // 一周目：肘击王三败结局
    if (this.boss instanceof BossZJW) {
      meta.threeDefeat = (meta.threeDefeat || 0) + 1;
      if (meta.threeDefeat >= 3) {
        stats.threeDefeat = true;
      }
    } else {
      meta.threeDefeat = 0;
    }

    // 保存传承快照
    const snap = this.run.snapshot();
    snap.gen = meta.gen;
    meta.succession = snap;
    meta.gen++;
    meta.rebel = rollNextRebel(meta.gen);
    saveMeta(meta);
    checkAchievements(this, meta);

    this.scene.stop('Hud');
    this._delay(700, () => {
      this.scene.start('End', stats);
    });
  }

  _victory() {
    if (this._victoryStarted) return;
    this._victoryStarted = true;
    this.won = true;
    const meta = loadMeta();
    const timeMs = performance.now() - this.run.startTime;
    meta.cleared = true;
    meta.clearedRuns = (meta.clearedRuns || 0) + 1;
    meta.totalPoems = (meta.totalPoems || 0) + (this.run.poems || 0);
    if (!meta.bestTimeMs || timeMs < meta.bestTimeMs) meta.bestTimeMs = timeMs;
    // 周目通关：解锁下一周目 / 记录速通 / 八周目完结
    onCycleVictory(meta, this.cycle, timeMs);
    saveMeta(meta);
    checkAchievements(this, meta);
    this.audio?.victory();
    this.audio?.stopBgm();
    this.scene.stop('Hud');
    const baseData = {
      cycle: this.cycle,
      gen: meta.gen,
      deaths: meta.deaths,
      rebel: meta.rebel,
      items: this.run.inventory.map(i => i.name),
      skill: this.run.passiveSkill?.name || '',
      weapon: getWeaponById(this.run.weapon).name,
      timeMs,
      poems: this.run.poems,
      hitRate: this.stats.shotsFired > 0 ? Math.round((this.stats.shotsHit / this.stats.shotsFired) * 100) : 0,
      bosses: [...this.stats.bosses],
    };
    if (this.cycle === 8) {
      // 八周目终章：完结结局
      this._delay(1200, () => {
        this.scene.start('GameComplete', baseData);
      });
      return;
    }
    this._delay(1200, () => {
      this.scene.start('Ending', { ...baseData, nextCycle: Math.min(8, this.cycle + 1) });
    });
  }

  // ================= 抽查答题 =================
  startQuiz(boss, quiz) {
    this.quiz = { ...quiz, boss };
    this.player.stunUntil = performance.now() + 99999;
    this.audio?.grab();
  }

  answerQuiz(idx) {
    if (!this.quiz || this.quiz.result) return;
    const correct = idx === this.quiz.answerIndex;
    const now = performance.now();
    this.quiz.boss.answerQuiz(correct, now);
  }

  _endQuiz() {
    this.quiz = null;
    this.player.stunUntil = 0;
  }

  pauseGame() {
    if (this.gameOver || this.won) return;
    this.scene.pause();
    this.scene.launch('Pause');
  }
}
