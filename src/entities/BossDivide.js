import { BossBase } from './BossBase.js';
import { Enemy } from './Enemy.js';
import { BOSS_INFO, PLAY } from '../core/constants.js';

// v2.0 六周目关卡 BOSS：一生分水岭
// 一刀两断（生成与玩家等强的黑影）+ 刀气斩 + 横斩
export class BossDivide extends BossBase {
  constructor(scene, x, y) {
    super(scene, {
      id: 'divide', name: '一生分水岭', color: BOSS_INFO.divide.color,
      hpList: BOSS_INFO.divide.hp, x, y, w: 100, h: 118, texture: 'boss_divide',
    });
    this.shadows = [];
    this.cut = null;
    this.gfx = scene.add.graphics().setDepth(35);
    this.maxShadows = scene.cycle === 7 ? 4 : 3;
    this.speedK = scene.cycle === 7 ? 0.75 : 1; // 七周目：出招更快
    this.nextCutAt = performance.now() + 2600;
    this.nextBladeAt = performance.now() + 4200;
    this.nextSweepAt = performance.now() + 5600;
    this.nextMoveAt = 0;
  }

  onPhase(now) {
    this.texture = 'boss_divide2';
    this.sprite?.setTexture('boss_divide2');
    this.nextCutAt = now + 1600;
    this.nextBladeAt = now + 2600;
    this.nextSweepAt = now + 3200;
  }

  _aliveShadows() {
    this.shadows = this.shadows.filter(s => !s.dead && s.sprite);
    return this.shadows.length;
  }

  _spawnShadow(player, now) {
    if (this._aliveShadows() >= this.maxShadows) {
      this.scene.showBanner('黑影已经够多了……', '#868e96', 1200);
      return;
    }
    const ang = Math.random() * Math.PI * 2;
    const sx = Math.max(PLAY.x + 40, Math.min(PLAY.x + PLAY.w - 40, player.x + Math.cos(ang) * 80));
    const sy = Math.max(PLAY.y + 40, Math.min(PLAY.y + PLAY.h - 40, player.y + Math.sin(ang) * 80));
    // 黑影：血量 = 玩家最大血量，攻击力 = 玩家当前攻击力
    const shadow = new Enemy(this.scene, 'shadow', sx, sy, {
      hp: Math.max(1, player.maxHp),
      damage: Math.max(1, Math.round(player.damageMult || 1)),
      radius: 22,
    });
    shadow.maxHp = shadow.hp;
    this.scene.enemies.push(shadow);
    this.shadows.push(shadow);
    this.scene.spawnParticles(sx, sy, '#4dabf7', 12);
    this.scene._impactFx?.(sx, sy, '#4dabf7', false);
    this.scene.showBanner('一刀两断：你的影子站了起来', '#e9ecef', 1800);
    this.scene.audio?.phaseChange();
  }

  update(dt, now, player) {
    if (this.defeated) { this.gfx.clear(); return; }

    // 二阶段缓慢追击
    if (this.phase === 2) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d > 220) {
        this.x += (dx / d) * 62 * dt;
        this.y += (dy / d) * 62 * dt;
      }
      this.x = Math.max(PLAY.x + 60, Math.min(PLAY.x + PLAY.w - 60, this.x));
      this.y = Math.max(PLAY.y + 70, Math.min(PLAY.y + PLAY.h - 70, this.y));
    }

    // ---- 一刀两断 ----
    if (now >= this.nextCutAt && !this.cut) {
      this.nextCutAt = now + (this.phase === 1 ? 6200 : 4400) * this.speedK;
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const d = Math.hypot(dx, dy) || 1;
      this.cut = {
        x1: this.x, y1: this.y,
        x2: this.x + (dx / d) * 1300, y2: this.y + (dy / d) * 1300,
        w: 62, until: now + 900, done: false,
      };
      this._castUntil = now + 700;
      this.scene.audio?.chargeWarn();
      this.scene.showBanner('一刀两断！躲开红色刀线', '#ff6b6b', 1200);
    }
    if (this.cut) {
      const c = this.cut;
      if (!c.done) {
        // 预警刀线
        const blink = 0.45 + 0.35 * Math.sin(now / 60);
        this.gfx.lineStyle(4, 0xff4d4d, blink);
        this.gfx.beginPath(); this.gfx.moveTo(c.x1, c.y1); this.gfx.lineTo(c.x2, c.y2); this.gfx.strokePath();
        this.gfx.lineStyle(1, 0xffffff, 0.5);
        this.gfx.beginPath(); this.gfx.moveTo(c.x1, c.y1); this.gfx.lineTo(c.x2, c.y2); this.gfx.strokePath();
        if (now >= c.until) {
          c.done = true;
          // 判定：玩家是否被刀线劈中
          const dist = this._distToSeg(player.x, player.y, c.x1, c.y1, c.x2, c.y2);
          this.gfx.lineStyle(c.w, 0xffffff, 0.85);
          this.gfx.beginPath(); this.gfx.moveTo(c.x1, c.y1); this.gfx.lineTo(c.x2, c.y2); this.gfx.strokePath();
          this.scene._shake?.(160, 0.007);
          if (dist < c.w / 2 + player.radius) {
            this._spawnShadow(player, now);
          }
          c.flashUntil = now + 180;
        }
      } else if (now >= (c.flashUntil || 0)) {
        this.gfx.clear();
        this.cut = null;
      }
    } else {
      this.gfx.clear();
    }

    // ---- 刀气斩 ----
    if (now >= this.nextBladeAt) {
      this.nextBladeAt = now + (this.phase === 1 ? 3800 : 2700) * this.speedK;
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const d = Math.hypot(dx, dy) || 1;
      const base = Math.atan2(dy, dx);
      const count = this.phase === 1 ? 1 : 2;
      for (let i = 0; i < count; i++) {
        const a = base + (i === 0 ? 0 : 0.24) * (i % 2 ? 1 : -1);
        this.scene.spawnEnemyBullet(this.x, this.y, Math.cos(a), Math.sin(a), {
          speed: 560, texture: 'bullet_blade', size: 36, damage: 1, rotateToDir: true,
        });
      }
      this._castUntil = now + 300;
      this.scene.audio?.shootAlt();
    }

    // ---- 横斩（近身大范围）----
    if (now >= this.nextSweepAt && Math.hypot(player.x - this.x, player.y - this.y) < 260) {
      this.nextSweepAt = now + (this.phase === 1 ? 5200 : 4000) * this.speedK;
      this.scene.addRing({
        x: this.x, y: this.y, startAt: now + 520, duration: 420, radius: 230,
        color: 0xff6b6b, damage: 1,
      });
      this._castUntil = now + 500;
      this.scene.audio?.chargeWarn();
    }
  }

  _distToSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const len2 = dx * dx + dy * dy || 1;
    let t = ((px - x1) * dx + (py - y1) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
  }

  destroy() {
    this.gfx?.destroy();
    this.gfx = null;
    this.cut = null;
    super.destroy();
  }
}
