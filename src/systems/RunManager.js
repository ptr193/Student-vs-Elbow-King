import {
  ROOM_PLAN, AREAS, TRASH_POOL, ELITE_POOL, TRASH_POOL_EARLY, ELITE_POOL_EARLY, CYCLE_CONFIG,
} from '../core/constants.js';
import skills from '../config/skills.json';
import items from '../config/items.json';
import weapons from '../config/weapons.json';

export const DIFFICULTY = [
  { hp: 0.8, atk: 0.7 },
  { hp: 1.0, atk: 1.0 },
  { hp: 1.0, atk: 1.3 },
  { hp: 1.2, atk: 1.5 },
  { hp: 1.5, atk: 1.8 },
];

export class RunManager {
  constructor(opts = {}) {
    this.cycle = opts.cycle || 1;
    this.cfg = CYCLE_CONFIG[Math.max(0, Math.min(7, this.cycle - 1))];
    this.rooms = this._buildRooms();
    this.roomIndex = 0;
    this.skills = [];
    const firstSkill = this._rollSkill();
    if (firstSkill) this.skills.push(firstSkill);
    this.specialBullet = 'normal';
    this.specialAmmo = 0;
    this.unlockedBullets = ['normal'];
    this.weapon = opts.weapon || this.cfg.weapon || 'pistol';
    this.gold = 0;
    this.goldMult = 1;
    this.ammoSaver = 0;
    this.inventory = [];
    this.poems = 0;
    this.startTime = performance.now();
    this.identityRevealed = false;
    this.chestAreas = new Set();   // 已出现隐藏宝箱的子区域

    // 从存档点恢复（周目 2-8 死亡复活）
    const r = opts.restore;
    if (r) {
      this.roomIndex = Math.min(r.roomIndex ?? 0, this.rooms.length - 1);
      for (let i = 0; i < this.roomIndex; i++) this.rooms[i].cleared = true;
      this.gold = r.gold || 0;
      (r.items || []).forEach(id => {
        const def = getItemById(id);
        if (def && this.inventory.length < 3) this.inventory.push(def);
      });
      // 恢复被动技能（支持多技能数组，兼容旧的单技能字段）
      const ids = Array.isArray(r.skills) ? r.skills : (r.skill ? [r.skill] : []);
      ids.forEach(id => {
        const sk = getSkillById(id);
        if (sk && !this.skills.some(x => x.id === sk.id)) this.skills.push(sk);
      });
      this.unlockedBullets = r.unlockedBullets || ['normal'];
      this.specialBullet = r.specialBullet || 'normal';
      this.specialAmmo = r.specialAmmo || 0;
      if (r.weapon) this.weapon = r.weapon;
      this.poems = r.poems || 0;
      this.identityRevealed = !!r.identityRevealed;
    }
  }

  _rollSkill() {
    const pool = skills.passive;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // 每局在子区域内部打乱非 BOSS 房间顺序，BOSS 位置固定
  _buildRooms() {
    const rooms = ROOM_PLAN.map(r => ({ ...r, cleared: false }));
    // 六周目 / 七周目：在最终 BOSS 前插入「一生分水岭」
    if (this.cycle >= 6 && this.cycle <= 7) {
      const finalIdx = rooms.findIndex(r => r.type === 'finalBoss');
      if (finalIdx >= 0) {
        rooms.splice(finalIdx, 0, { area: 4, type: 'stageBoss', boss: 'divide', cleared: false });
      }
    }
    let i = 0;
    while (i < rooms.length) {
      const area = rooms[i].area;
      let j = i;
      while (j < rooms.length && rooms[j].area === area) j++;
      const idxs = [];
      for (let k = i; k < j; k++) {
        const t = rooms[k].type;
        if (k === 0) continue; // 第一间保持战斗房
        if (t === 'miniBoss' || t === 'stageBoss' || t === 'finalBoss') continue;
        idxs.push(k);
      }
      const shuffled = idxs.map(k => rooms[k]);
      for (let k = shuffled.length - 1; k > 0; k--) {
        const t = Math.floor(Math.random() * (k + 1));
        [shuffled[k], shuffled[t]] = [shuffled[t], shuffled[k]];
      }
      idxs.forEach((k, n) => { rooms[k] = shuffled[n]; });
      i = j;
    }
    // 楼层主题变体：每个子区域随机使用一套配色变体
    this.themeVariants = [0, 1, 2, 3, 4].map(() => (Math.random() < 0.5 ? 0 : 1));
    // 特殊楼层变体：黑暗层 / 挑战层 / 宝箱层（每个战斗房随机）
    rooms.forEach((room, idx) => {
      if (room.type !== 'battle' || idx === 0) return;
      const roll = Math.random();
      if (roll < 0.14) room.variant = 'dark';
      else if (roll < 0.26) room.variant = 'challenge';
      else if (roll < 0.36) room.variant = 'treasure';
    });
    return rooms;
  }

  // 兼容旧代码：passiveSkill 指向第一个被动技能
  get passiveSkill() { return this.skills[0] || null; }

  addSkill(skill) {
    if (!skill) return false;
    if (this.skills.some(s => s.id === skill.id)) return false;
    this.skills.push(skill);
    return true;
  }

  get room() { return this.rooms[this.roomIndex]; }
  get area() { return AREAS[this.room.area]; }
  get difficulty() { return DIFFICULTY[this.room.area]; }

  advance() {
    this.roomIndex++;
    return this.rooms[this.roomIndex] || null;
  }

  // 生成房间里的怪物列表
  buildEnemies(room) {
    const diff = DIFFICULTY[room.area];
    const density = this.cfg.density ?? 1;
    // 宝箱层：无怪，全是宝箱与陷阱
    if (room.variant === 'treasure') return { list: [], diff };
    const list = [];
    const early = room.area <= 1;
    const tPool = early ? TRASH_POOL_EARLY : TRASH_POOL;
    const ePool = early ? ELITE_POOL_EARLY : ELITE_POOL;
    let trashCount = Math.max(0, Math.round((room.trash || 0) * density));
    let eliteCount = Math.max(0, Math.round((room.elite || 0) * density));
    if (room.variant === 'challenge') {
      // 挑战层：全是精英怪
      trashCount = 0;
      eliteCount = Math.max(eliteCount, 2 + Math.floor(room.area / 2));
    }
    for (let i = 0; i < trashCount; i++) {
      list.push(tPool[Math.floor(Math.random() * tPool.length)]);
    }
    for (let i = 0; i < eliteCount; i++) {
      list.push(ePool[Math.floor(Math.random() * ePool.length)]);
    }
    return { list, diff };
  }

  addItem(itemDef) {
    if (this.inventory.length >= 3) return false;
    this.inventory.push(itemDef);
    return true;
  }

  rollItem(excludeEpic = false) {
    const pool = items.filter(i => i.id !== 'faith' && (!excludeEpic || i.rarity !== '史诗'));
    const weights = { '普通': 5, '稀有': 2, '史诗': 1 };
    const bag = [];
    pool.forEach(it => { for (let i = 0; i < (weights[it.rarity] || 1); i++) bag.push(it); });
    return bag[Math.floor(Math.random() * bag.length)];
  }

  addGold(n) {
    this.gold += Math.round(n * (this.goldMult || 1));
  }

  snapshot() {
    return {
      items: this.inventory.map(i => i.id),
      gold: this.gold,
      skills: this.skills.map(s => s.id),
      skill: this.passiveSkill?.id || null,
      specialBullet: this.specialBullet,
      specialAmmo: this.specialAmmo,
      unlockedBullets: [...this.unlockedBullets],
      weapon: this.weapon,
      roomIndex: this.roomIndex,
      poems: this.poems,
      identityRevealed: this.identityRevealed,
      cycle: this.cycle,
    };
  }
}

export function getItemById(id) {
  return items.find(i => i.id === id);
}

export function getSkillById(id) {
  return skills.passive.find(s => s.id === id);
}

export function getBulletById(id) {
  return skills.bullets.find(b => b.id === id) || skills.bullets[0];
}

export function getWeaponById(id) {
  return weapons.find(w => w.id === id) || weapons[0];
}

export function getUnlockedWeapons(maxCycle) {
  return weapons.filter(w => w.unlockCycle <= (maxCycle || 1));
}
