import npcs from '../data/npcs.json';
import { loadMeta, saveMeta } from '../core/save.js';

// NPC 系统：救援、背刺、交易（v1.0 规格 4.12）
export class NpcManager {
  constructor(scene) {
    this.scene = scene;
    this.active = null;
    this.spawned = new Set();     // 本局已出现过的 NPC
    this.encountered = new Set(); // 本局已交互过的 NPC（用于背刺/站点台词）
  }

  clear() {
    if (this.active) {
      this.active.vx?.remove(false);
      this.active.sprite?.destroy();
      this.active.label?.destroy();
      this.active = null;
    }
  }

  // 尝试在当前房间放置一个 NPC
  trySpawn(x, y) {
    if (this.active) return null;
    const pool = npcs.filter(n => !this.spawned.has(n.id));
    if (pool.length === 0) return null;
    const def = pool[Math.floor(Math.random() * pool.length)];
    this.spawned.add(def.id);
    return this.spawn(def, x, y);
  }

  spawn(def, x, y) {
    const useVoxel = !!this.scene.voxel && !this.scene.voxel.failed;
    let vx = null, sprite = null;
    if (useVoxel) {
      vx = this.scene.voxel.createNpc(def, x, y);
    } else {
      sprite = this.scene.add.image(x, y, 'npc_' + def.id)
        .setDisplaySize(60, 78)
        .setDepth(55 + y * 0.01);
      this.scene.tweens.add({ targets: sprite, y: y - 6, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    const label = this.scene.add.text(x, y - 52, def.name, {
      fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
      fontSize: '15px', color: def.color, fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(56);
    this.active = { def, x, y, vx, sprite, label, interacted: false };
    return this.active;
  }

  update(now) {
    const npc = this.active;
    if (!npc) return;
    const p = this.scene.player;
    // NPC 面向玩家
    npc.vx?.setYawDir(p.x - npc.x, p.y - npc.y);
    if (npc.interacted) return;
    if (Math.hypot(p.x - npc.x, p.y - npc.y) < 58) {
      this.interact(npc);
    }
  }

  interact(npc) {
    npc.interacted = true;
    const def = npc.def;
    this.encountered.add(def.id);

    // 图鉴解锁
    const meta = loadMeta();
    meta.codex.npcs[def.id] = (meta.codex.npcs[def.id] || 0) + 1;
    saveMeta(meta);

    const alreadyMet = this._seenBefore(def.id);
    this._markSeen(def.id);

    // 交易员：打开商店
    if (def.reward === 'shop') {
      this.scene.showDialogue(def.name, def.rescue, def.color);
      this.scene.pendingShop = { npcName: def.name };
      return;
    }

    // 守望者：赠予稀有道具
    if (def.reward === 'rare_item') {
      this.scene.showDialogue(def.name, def.rescue, def.color);
      const item = this.scene.run.rollItem(true);
      this.scene._spawnDrop(item, npc.x + 70, npc.y + 10);
      return;
    }

    // 背刺型 NPC：第二次遇到时阴阳怪气
    if (def.betray && alreadyMet) {
      this.scene.showDialogue(def.name, def.station, def.color);
    } else {
      this.scene.showDialogue(def.name, def.rescue, def.color);
    }
  }

  _seenBefore(id) {
    return this.encountered.has('seen_' + id);
  }

  _markSeen(id) {
    this.encountered.add('seen_' + id);
  }
}
