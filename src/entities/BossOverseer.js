import { BossBase } from './BossBase.js';
import { BOSS_INFO, PLAY, W } from '../core/constants.js';

// v1.5 小 BOSS：监工 —— 追踪光线 + 二阶段交叉网格 + 不断放出眼线杂兵
export class BossOverseer extends BossBase {
  constructor(scene, x, y) {
    super(scene, {
      id: 'overseer', name: '监工', color: BOSS_INFO.overseer.color,
      hpList: BOSS_INFO.overseer.hp, x, y, w: 104, h: 120, texture: 'boss_overseer',
    });
    this.beams = [];
    this.nextMinionAt = performance.now() + 3500;
    this._buildBeams(performance.now());
  }

  onPhase(now) {
    this.texture = 'boss_overseer2';
    this.sprite?.setTexture('boss_overseer2');
    this._clearBeams();
    this._buildBeams(now);
    this.nextMinionAt = now + 1500;
  }

  _clearBeams() {
    for (const b of this.beams) this.scene.removeZone(b.zone);
    this.beams = [];
  }

  _buildBeams(now) {
    if (this.phase === 1) {
      // 一阶段：2 道竖直追踪光柱
      for (let i = 0; i < 2; i++) {
        const px = PLAY.x + PLAY.w * (0.3 + i * 0.4);
        const zone = this.scene.addZone({
          type: 'pillar', x: px, w: 56, color: 0x4dabf7, damage: 1,
          tickMs: 650, lastHitAt: 0, until: now + 999999,
        });
        this.beams.push({ zone, speed: 105 });
      }
    } else {
      // 二阶段：3 道竖直 + 2 道水平交叉网格
      for (let i = 0; i < 3; i++) {
        const px = PLAY.x + PLAY.w * (0.2 + i * 0.3);
        const zone = this.scene.addZone({
          type: 'pillar', x: px, w: 46, color: 0xff4d4d, damage: 1,
          tickMs: 600, lastHitAt: 0, until: now + 999999,
        });
        this.beams.push({ zone, speed: 130 });
      }
      for (let i = 0; i < 2; i++) {
        const py = PLAY.y + PLAY.h * (0.3 + i * 0.4);
        const zone = this.scene.addZone({
          type: 'line', x1: PLAY.x, y1: py, x2: W - 30, y2: py, w: 44, color: 0xff4d4d,
          damage: 1, tickMs: 600, lastHitAt: 0, until: now + 999999,
        });
        this.beams.push({ zone, horizontal: true, speed: 120 });
      }
    }
  }

  update(dt, now, player) {
    if (this.defeated) return;

    // 光柱缓慢追踪玩家
    for (const b of this.beams) {
      const z = b.zone;
      if (b.horizontal) {
        const dy = player.y - z.y1;
        const step = Math.sign(dy) * Math.min(Math.abs(dy), b.speed * dt);
        z.y1 += step; z.y2 += step;
      } else {
        const dx = player.x - z.x;
        z.x += Math.sign(dx) * Math.min(Math.abs(dx), b.speed * dt);
        z.x = Math.max(PLAY.x + z.w / 2, Math.min(PLAY.x + PLAY.w - z.w / 2, z.x));
      }
    }

    // 二阶段轻微横移
    if (this.phase === 2) {
      this.x = this.homeX + Math.sin(now / 1400) * 60;
    }

    // 眼线杂兵
    if (now >= this.nextMinionAt) {
      const cd = this.phase === 1 ? 12000 : 8000;
      this.nextMinionAt = now + cd;
      const count = this.phase === 1 ? 1 : 2;
      for (let i = 0; i < count; i++) {
        const id = Math.random() < 0.5 ? 'paperling' : 'inkdrop';
        const mx = Math.max(PLAY.x + 60, Math.min(PLAY.x + PLAY.w - 60, this.x + (Math.random() - 0.5) * 200));
        const my = Math.max(PLAY.y + 60, Math.min(PLAY.y + PLAY.h - 60, this.y + 80 + Math.random() * 80));
        this.scene.spawnMinion(id, mx, my);
      }
      this._castUntil = now + 450;
      this.scene.showBanner('监工放出了眼线！', '#4dabf7', 1400);
    }
  }

  destroy() {
    this._clearBeams();
    super.destroy();
  }
}
