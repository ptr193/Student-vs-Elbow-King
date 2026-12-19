import story from '../data/cycle_story.json';
import { W, H, PLAY } from '../core/constants.js';
import { loadMeta } from '../core/save.js';
import npcs from '../data/npcs.json';

// v2.0 周目剧情事件：2 周目虚影引路 / 3 周目追击同学 / 4 周目未来妻子 / 5、7 周目独白 / 8 周目回忆重放
export class CycleEvents {
  constructor(scene, cycle) {
    this.scene = scene;
    this.cycle = cycle;
    this.actor = null;
    this.pending = null;
    this.memoryGhosts = [];
    this.memoryIdx = {};
    this.areasStarted = new Set();
    this.chaserChapters = new Set();
    this.wifeGhost = null;
  }

  _clearActor() {
    if (this.actor) {
      this.scene.tweens.killTweensOf(this.actor.sprite);
      this.actor.sprite?.destroy();
      this.actor.label?.destroy();
      this.actor = null;
    }
    this.pending = null;
  }

  _clearGhosts() {
    this.memoryGhosts.forEach(g => {
      this.scene.tweens.killTweensOf(g.img);
      g.img?.destroy();
      g.label?.destroy();
    });
    this.memoryGhosts = [];
  }

  clear() {
    this._clearActor();
    this._clearGhosts();
    this.scene.catchAnim = null;
  }

  _label(x, y, text, color) {
    return this.scene.add.text(x, y - 58, text, {
      fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
      fontSize: '15px', color, fontStyle: 'bold', stroke: '#05060c', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(58);
  }

  _spawnActor(type, texture, labelText, color, x, y) {
    const src = this.scene.textures.get(texture).getSourceImage();
    const sprite = this.scene.add.image(x, y, texture)
      .setDisplaySize(src.width * 0.9, src.height * 0.9)
      .setDepth(56 + y * 0.01);
    if (type === 'guide') { sprite.setTint(0x74c0fc).setAlpha(0.62); }
    const label = this._label(x, y, labelText, color);
    this.actor = {
      type, sprite, label, x, y, baseY: y,
      spoke: false, caught: false, caughtUntil: 0,
      waitSince: 0, fadeAt: 0, fading: false, area: this.scene.run.room.area,
    };
  }

  // 房间加载时调用
  onRoomLoad(room, areaIdx) {
    this.clear();
    const now = performance.now();
    const p = this.scene.player;

    if (this.cycle === 2) {
      // 虚影引路
      const x = Math.min(W - 240, p.x + 220);
      this._spawnActor('guide', 'player_idle_0', '虚影', '#74c0fc', x, H / 2);
    } else if (this.cycle === 3) {
      // 每个大章（C1 / C2 / C3）第一次进入时，一位同学开始追击（共 3 次，同学不同）
      const chapter = Math.floor(areaIdx / 2);
      if (!this.chaserChapters.has(chapter)) {
        this.chaserChapters.add(chapter);
        let name = story.chaser.names[chapter % story.chaser.names.length];
        try {
          // 追击同学优先来自此前被救 / 被背刺的 NPC
          const meta = loadMeta();
          const met = Object.keys(meta.codex.npcs || {});
          if (met.length > chapter) {
            const npc = npcs.find(n => n.id === met[chapter]);
            if (npc) name = npc.name;
          }
        } catch (e) {}
        this.pending = { type: 'chaser', at: now + 1200, areaIdx, name };
      }
    } else if (this.cycle === 4) {
      if (room.type === 'finalBoss') {
        // 最终 BOSS 房：妻子在尽头等你
        this._spawnActor('wife', 'npc_wife', '未来', '#e599f7', W * 0.48, H * 0.4);
        this.actor.finalLine = true;
        this.actor.lineAt = now + 400;
      } else {
        const x = Math.min(W - 230, p.x + 230);
        this._spawnActor('wife', 'npc_wife', '未来', '#e599f7', x, H / 2);
      }
    } else if (this.cycle === 5) {
      if (!this.areasStarted.has(areaIdx)) {
        this.areasStarted.add(areaIdx);
        this.scene.showDialogue('内心', story.hard[areaIdx] || '……', '#74c0fc');
      }
    } else if (this.cycle === 7) {
      if (!this.areasStarted.has(areaIdx)) {
        this.areasStarted.add(areaIdx);
        this.scene.showDialogue('内心', story.extreme[areaIdx] || '……', '#ff8787');
      }
    } else if (this.cycle === 8) {
      // 回忆重放
      this._spawnNpcGhosts();
      if (room.type === 'finalBoss') {
        // 终章：回到起点，看到最初的自己
        this._spawnMemoryGhost('self');
      } else {
        const list = (story.memory && story.memory[String(areaIdx)]) || [];
        const idx = this.memoryIdx[areaIdx] || 0;
        if (idx < list.length) {
          this.memoryIdx[areaIdx] = idx + 1;
          const entry = list[idx];
          this.scene.showDialogue(entry.title, entry.text, '#ffd43b');
          this._spawnMemoryGhost(entry.ghost);
        }
      }
    }
  }

  // 八周目：所有 NPC 以虚影形式出现在回忆中
  _spawnNpcGhosts() {
    const ids = ['silent', 'trader', 'top_student', 'bystander', 'watchman'];
    ids.forEach((id, i) => {
      const tex = 'npc_' + id;
      if (!this.scene.textures.exists(tex)) return;
      const src = this.scene.textures.get(tex).getSourceImage();
      const img = this.scene.add.image(430 + i * 105, H - 118, tex)
        .setDisplaySize(src.width * 1.05, src.height * 1.05)
        .setAlpha(0.18).setTint(0xffe8a0).setDepth(53);
      this.memoryGhosts.push({ img, label: null });
    });
  }

  _spawnMemoryGhost(kind) {
    const map = {
      hero: ['player_idle_0', 2.2, 0xffe066, 0.35],
      guide: ['player_idle_0', 2.0, 0x74c0fc, 0.35],
      chaser: ['npc_chaser', 2.4, 0xffffff, 0.45],
      wife: ['npc_wife', 2.4, 0xffffff, 0.5],
      battle: ['enemy_redmarker', 2.0, 0xffffff, 0.4],
      divide: ['boss_divide', 1.5, 0xffffff, 0.4],
      extreme: ['boss_zjw2', 1.5, 0xffffff, 0.35],
      self: ['player_idle_0', 1.8, 0xffffff, 0.3],
    };
    const cfg = map[kind] || map.self;
    const tex = cfg[0];
    if (!this.scene.textures.exists(tex)) return;
    const src = this.scene.textures.get(tex).getSourceImage();
    const img = this.scene.add.image(W * 0.64, H * 0.44, tex)
      .setDisplaySize(src.width * cfg[1], src.height * cfg[1])
      .setTint(cfg[2]).setAlpha(cfg[3]).setDepth(54);
    const label = this.scene.add.text(W * 0.64, H * 0.44 - src.height * cfg[1] / 2 - 16, '回忆', {
      fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
      fontSize: '14px', color: '#ffd43b', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(55);
    this.scene.tweens.add({ targets: img, y: img.y - 10, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.memoryGhosts.push({ img, label });
  }

  onBossDefeated(id, boss) {
    if (this.cycle === 4 && id === 'zjw') {
      // 击败肘击王后，妻子的虚影出现
      if (this.scene.textures.exists('npc_wife')) {
        const src = this.scene.textures.get('npc_wife').getSourceImage();
        const ghost = this.scene.add.image(boss.x, boss.y - 60, 'npc_wife')
          .setDisplaySize(src.width * 1.1, src.height * 1.1)
          .setAlpha(0.7).setDepth(75);
        this.wifeGhost = { sprite: ghost, fadeAt: performance.now() + 4200, faded: false };
        this.scene.showDialogue('未来', story.wife.after_boss, '#e599f7');
      }
    }
  }

  update(dt, now) {
    const scene = this.scene;
    const p = scene.player;

    // 延迟生成追击同学
    if (this.pending && now >= this.pending.at) {
      const x = PLAY.x + 36;
      const y = p.y > H / 2 ? PLAY.y + 110 : PLAY.y + PLAY.h - 110;
      this._spawnActor('chaser', 'npc_chaser', this.pending.name || story.chaser.names[this.pending.areaIdx % story.chaser.names.length], '#e03131', x, y);
      this.pending = null;
      scene.showBanner('有同学追了上来！', '#e03131', 1600);
    }

    // 妻子虚影（击败 BOSS 后）
    if (this.wifeGhost && !this.wifeGhost.faded && now >= this.wifeGhost.fadeAt && !scene.dialogueActive) {
      this.wifeGhost.faded = true;
      scene.tweens.add({
        targets: this.wifeGhost.sprite, alpha: 0, y: this.wifeGhost.sprite.y - 30,
        duration: 900, onComplete: () => { this.wifeGhost?.sprite?.destroy(); this.wifeGhost = null; },
      });
    }

    const a = this.actor;
    if (!a) return;
    const sprite = a.sprite;

    if (a.type === 'guide') {
      if (!a.spoke) {
        const distToPlayer = p.x - a.x;
        const tooFar = distToPlayer < -380;
        if (!tooFar && a.x < W - 200) a.x += 72 * dt;
        if (a.x >= W - 200) {
          a.spoke = true;
          scene.showDialogue('虚影', story.guide[a.area] || '……', '#74c0fc');
        }
      }
      sprite.setPosition(a.x, a.baseY + Math.sin(now / 420) * 5);
      sprite.setFlipX(false);
      a.label.setPosition(a.x, sprite.y - 52);
    } else if (a.type === 'wife') {
      if (a.finalLine) {
        if (!a.spoke && now >= a.lineAt) {
          a.spoke = true;
          scene.showDialogue('未来', story.wife.final, '#e599f7');
        }
        sprite.setPosition(a.x, a.baseY + Math.sin(now / 500) * 4);
        a.label.setPosition(a.x, sprite.y - 54);
        if (a.spoke && !scene.dialogueActive && !a.fading) {
          a.fading = true;
          scene.tweens.add({
            targets: [sprite, a.label], alpha: 0, duration: 1000,
            onComplete: () => { this._clearActor(); },
          });
        }
        return;
      }
      if (!a.spoke) {
        const playerBehind = p.x < a.x - 340;
        if (playerBehind) {
          if (!a.waitSince) a.waitSince = now;
          if (now - a.waitSince > 5000) { a.waitSince = 0; a.x += 80 * dt; }
        } else {
          a.waitSince = 0;
          if (a.x < W - 190) a.x += 80 * dt;
        }
        if (a.x >= W - 190) {
          a.spoke = true;
          scene.showDialogue('未来', story.wife['area' + a.area] || '……', '#e599f7');
        }
      } else if (!scene.dialogueActive && !a.fading) {
        // 区域对话结束：静静等待
        a.fading = true;
        scene.tweens.add({ targets: [sprite, a.label], alpha: 0.25, duration: 800 });
      }
      sprite.setPosition(a.x, a.baseY + Math.sin(now / 500) * 4);
      a.label.setPosition(a.x, sprite.y - 54);
    } else if (a.type === 'chaser') {
      if (a.caught) {
        if (now >= a.caughtUntil) {
          scene.spawnParticles(sprite.x, sprite.y, '#e03131', 14);
          scene.catchAnim = null;
          this._clearActor();
        }
        return;
      }
      const dx = p.x - a.x;
      const dy = p.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      const spd = 232; // 比玩家略慢
      if (now >= (p.stunUntil || 0)) {
        a.x += (dx / d) * spd * dt;
        a.y += (dy / d) * spd * dt;
      }
      if (d < 38) {
        a.caught = true;
        a.caughtUntil = now + 3000;
        scene.catchAnim = { until: a.caughtUntil, text: story.chaser.caught };
        scene.player.stunUntil = a.caughtUntil;
        scene.audio?.grab();
        scene._shake?.(200, 0.008);
        scene.showBanner('被同学抓住了！', '#e03131', 1600);
      }
      sprite.setPosition(a.x, a.y + Math.sin(now / 200) * 2);
      sprite.setFlipX(dx < 0);
      a.label.setPosition(a.x, sprite.y - 52);
    }
  }
}
