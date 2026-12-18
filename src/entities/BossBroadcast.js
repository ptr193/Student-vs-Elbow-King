import { BossBase } from './BossBase.js';
import { BOSS_INFO, PLAY, W, H } from '../core/constants.js';

// v1.5 小 BOSS：广播站 —— 全屏声波脉冲（安全死角）+ 二阶段死角变小并移动
export class BossBroadcast extends BossBase {
  constructor(scene, x, y) {
    super(scene, {
      id: 'broadcast', name: '广播站', color: BOSS_INFO.broadcast.color,
      hpList: BOSS_INFO.broadcast.hp, x, y, w: 104, h: 116, texture: 'boss_broadcast',
    });
    this.pulse = null;
    this.nextPulseAt = performance.now() + 2600;
    this.nextMinionAt = performance.now() + 5000;
  }

  onPhase(now) {
    this.texture = 'boss_broadcast2';
    this.sprite?.setTexture('boss_broadcast2');
    this.nextPulseAt = now + 1600;
    this.nextMinionAt = now + 2000;
    this._clearPulse();
  }

  _clearPulse() {
    if (!this.pulse) return;
    for (const z of this.pulse.zones) this.scene.removeZone(z);
    this.pulse = null;
  }

  _startPulse(now) {
    const p2 = this.phase === 2;
    const count = p2 ? 3 : 2;
    const r = p2 ? 86 : 116;
    const safe = [];
    for (let i = 0; i < count; i++) {
      let sx = 0, sy = 0, tries = 0;
      do {
        sx = PLAY.x + 110 + Math.random() * (PLAY.w - 220);
        sy = PLAY.y + 110 + Math.random() * (PLAY.h - 220);
        tries++;
      } while (tries < 20 && safe.some(s => Math.hypot(s.x - sx, s.y - sy) < r * 2.1));
      safe.push({
        x: sx, y: sy, r,
        vx: p2 ? (Math.random() - 0.5) * 90 : 0,
        vy: p2 ? (Math.random() - 0.5) * 90 : 0,
      });
    }
    const zones = safe.map(s => this.scene.addZone({
      type: 'safe', x: s.x, y: s.y, r: s.r, color: 0x51cf66, damage: 0, until: now + 999999,
    }));
    this.pulse = {
      at: now + 1500, safe, zones, warned: false, fired: false, clearAt: now + 1900,
    };
    this._castUntil = now + 700;
  }

  update(dt, now, player) {
    if (this.defeated) { this._clearPulse(); return; }

    // 二阶段：缓慢横移
    if (this.phase === 2) {
      this.x = this.homeX + Math.sin(now / 1800) * 80;
    }

    if (now >= this.nextPulseAt && !this.pulse) {
      this.nextPulseAt = now + (this.phase === 1 ? 5600 : 3800);
      this._startPulse(now);
    }

    if (this.pulse) {
      const p = this.pulse;
      // 二阶段安全区漂移
      if (this.phase === 2) {
        p.safe.forEach((s, i) => {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          if (s.x < PLAY.x + 90 || s.x > PLAY.x + PLAY.w - 90) { s.vx *= -1; s.x = Math.max(PLAY.x + 90, Math.min(PLAY.x + PLAY.w - 90, s.x)); }
          if (s.y < PLAY.y + 90 || s.y > PLAY.y + PLAY.h - 90) { s.vy *= -1; s.y = Math.max(PLAY.y + 90, Math.min(PLAY.y + PLAY.h - 90, s.y)); }
          const z = p.zones[i];
          if (z) { z.x = s.x; z.y = s.y; }
        });
      }
      if (!p.warned && now >= p.at - 1300) {
        p.warned = true;
        this.scene.audio?.chargeWarn();
        this.scene.showBanner('声波脉冲即将覆盖全场！躲进绿色安全区', '#ff922b', 1400);
      }
      if (!p.fired && now >= p.at) {
        p.fired = true;
        this.scene.audio?.readerNoise();
        this.scene._shake?.(220, 0.008);
        this.scene.addRing({
          x: this.x, y: this.y, startAt: now, duration: 520, radius: 900,
          color: 0xff922b, damage: 0,
        });
        const inside = p.safe.some(s => Math.hypot(player.x - s.x, player.y - s.y) <= s.r);
        if (!inside) {
          const died = player.takeDamage(now, 1);
          this.scene.spawnParticles(player.x, player.y, '#ff922b', 10);
          this.scene.audio?.hurt();
          if (died) this.scene.onPlayerDeath();
        } else {
          this.scene.showBanner('安全！', '#51cf66', 900);
        }
      }
      if (p.fired && now >= p.clearAt) this._clearPulse();
    }

    // 召唤杂兵骚扰
    if (now >= this.nextMinionAt) {
      this.nextMinionAt = now + (this.phase === 1 ? 10000 : 7000);
      const count = this.phase === 1 ? 1 : 2;
      for (let i = 0; i < count; i++) {
        const id = Math.random() < 0.5 ? 'paperling' : 'redmarker';
        const mx = PLAY.x + 120 + Math.random() * (PLAY.w - 240);
        const my = PLAY.y + 120 + Math.random() * (PLAY.h - 240);
        this.scene.spawnMinion(id, mx, my);
      }
    }
  }

  destroy() {
    this._clearPulse();
    super.destroy();
  }
}
