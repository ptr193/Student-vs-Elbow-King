import { BossBase } from './BossBase.js';
import { BOSS_INFO, PLAY } from '../core/constants.js';

// 小 BOSS：抄写板（笔迹轨迹 + 书写牢笼 + 粉笔飞溅）
export class BossChalkboard extends BossBase {
  constructor(scene, x, y) {
    super(scene, {
      id: 'chalkboard', name: '抄写板', color: BOSS_INFO.chalkboard.color,
      hpList: BOSS_INFO.chalkboard.hp, x, y, w: 140, h: 112, texture: 'boss_chalkboard',
    });
    this.nextTrailAt = performance.now() + 1800;
    this.nextSpreadAt = performance.now() + 3200;
    this.nextCageAt = performance.now() + 5000;
  }

  onPhase() {
    this.nextTrailAt = performance.now() + 1200;
  }

  update(dt, now, player) {
    if (this.defeated) return;

    // 二阶段：缓慢追击玩家
    if (this.phase === 2) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d > 240) {
        this.x += (dx / d) * 70 * dt;
        this.y += (dy / d) * 70 * dt;
      }
    }

    // 笔迹追踪：画出多条线，1 秒后变红造成伤害
    if (now >= this.nextTrailAt) {
      const count = this.phase === 1 ? 3 : 5;
      this.nextTrailAt = now + (this.phase === 1 ? 6000 : 4000);
      for (let i = 0; i < count; i++) {
        const horizontal = Math.random() < 0.5;
        let x1, y1, x2, y2;
        if (horizontal) {
          const y = PLAY.y + 80 + Math.random() * (PLAY.h - 160);
          x1 = PLAY.x + 60; x2 = PLAY.x + PLAY.w - 60;
          y1 = y; y2 = y + (Math.random() - 0.5) * 240;
        } else {
          const x = PLAY.x + 80 + Math.random() * (PLAY.w - 160);
          y1 = PLAY.y + 60; y2 = PLAY.y + PLAY.h - 60;
          x1 = x; x2 = x + (Math.random() - 0.5) * 260;
        }
        this.scene.addZone({
          type: 'line', x1, y1, x2, y2, w: 16,
          telegraphUntil: now + 1000, until: now + 3000,
          damage: 1, color: 0xff6b6b,
        });
      }
      this.scene.showBanner('粉笔轨迹出现——离开白线！', '#ced4da');
    }

    // 粉笔飞溅
    if (now >= this.nextSpreadAt) {
      this.nextSpreadAt = now + 5000;
      const base = Math.atan2(player.y - this.y, player.x - this.x);
      const n = this.phase === 1 ? 3 : 5;
      for (let i = 0; i < n; i++) {
        const a = base + (i - (n - 1) / 2) * 0.28;
        this.scene.spawnEnemyBullet(this.x, this.y, Math.cos(a), Math.sin(a), {
          speed: 340, texture: 'bullet_paper', size: 24, damage: 1, rotateToDir: true,
        });
      }
    }

    // 二阶段：书写牢笼
    if (this.phase === 2 && now >= this.nextCageAt) {
      this.nextCageAt = now + 12000;
      this.scene.addCage(player.x, player.y, 110, now);
      this.scene.showBanner('书写牢笼！射击圈壁打破它', '#fa5252');
    }
  }
}
