import { ROOM_PLAN, AREAS, TRASH_POOL, ELITE_POOL } from '../core/constants.js';
import skills from '../config/skills.json';
import items from '../config/items.json';

export const DIFFICULTY = [
  { hp: 0.8, atk: 0.7 },
  { hp: 1.0, atk: 1.0 },
  { hp: 1.0, atk: 1.3 },
  { hp: 1.2, atk: 1.5 },
  { hp: 1.5, atk: 1.8 },
];

export class RunManager {
  constructor() {
    this.rooms = this._buildRooms();
    this.roomIndex = 0;
    this.passiveSkill = this._rollSkill();
    this.specialBullet = 'normal';
    this.specialAmmo = 0;
    this.unlockedBullets = ['normal'];
    this.gold = 0;
    this.inventory = [];
    this.poems = 0;
    this.startTime = performance.now();
    this.identityRevealed = false;
    this.chestAreas = new Set();   // 已出现隐藏宝箱的子区域
  }

  _rollSkill() {
    const pool = skills.passive;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // 每局在子区域内部打乱非 BOSS 房间顺序，BOSS 位置固定
  _buildRooms() {
    const rooms = ROOM_PLAN.map(r => ({ ...r, cleared: false }));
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
    return rooms;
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
    const list = [];
    const trashCount = room.trash || 0;
    for (let i = 0; i < trashCount; i++) {
      list.push(TRASH_POOL[Math.floor(Math.random() * TRASH_POOL.length)]);
    }
    const eliteCount = room.elite || 0;
    for (let i = 0; i < eliteCount; i++) {
      list.push(ELITE_POOL[Math.floor(Math.random() * ELITE_POOL.length)]);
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
    this.gold += n;
  }

  snapshot() {
    return {
      items: this.inventory.map(i => i.id),
      gold: this.gold,
      skill: this.passiveSkill,
      specialBullet: this.specialBullet,
      specialAmmo: this.specialAmmo,
      unlockedBullets: [...this.unlockedBullets],
      roomIndex: this.roomIndex,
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
