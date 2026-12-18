import { BossBase } from './BossBase.js';
import { BOSS_INFO, PLAY } from '../core/constants.js';

// 关卡 BOSS：审判台（罪名光环 + 审判锤 + 宣判弹幕 + 三阶段天平倾斜）
export class BossTribunal extends BossBase {
  constructor(scene, x, y) {
    super(scene, {
      id: 'tribunal', name: '审判台', color: BOSS_INFO.tribunal.color,
      hpList: BOSS_INFO.tribunal.hp, x, y, w: 150, h: 160, texture: 'boss_tribunal',
    });
    this.halos = [];
    this.nextHaloAt = performance.now() + 2000;
    this.nextHammerAt = performance.now() + 4000;
    this.nextVerdictAt = performance.now() + 3000;
    this.nextTiltAt = performance.now() + 7000;
  }

  onPhase() {
    this.nextHaloAt = performance.now() + 1500;
  }

  update(dt, now, player) {
    if (this.defeated) return;

    if (this.phase === 2) {
      this.x += Math.sin(now / 1600) * 60 * dt;
      this.x = Math.max(PLAY.x + 170, Math.min(PLAY.x + PLAY.w - 170, this.x));
    } else if (this.phase === 3) {
      this.x += Math.sign(player.x - this.x) * 30 * dt;
    }

    // 罪名光环
    const haloCount = this.phase;
    if (now >= this.nextHaloAt) {
      this.nextHaloAt = now + 8000;
      for (let i = 0; i < haloCount; i++) {
        const ang = Math.random() * Math.PI * 2;
        const zone = this.scene.addZone({
          type: 'halo', x: player.x + Math.cos(ang) * 200, y: player.y + Math.sin(ang) * 200,
          r: 86, speed: 80 + (this.phase - 1) * 40, damage: 1, tickMs: 1100,
          until: now + 5000, color: 0xcc5de8,
        });
        this.halos.push(zone);
      }
      this.scene.showBanner('罪名光环降下——不断移动甩开它', '#cc5de8');
    }
    for (const h of this.halos) {
      if (now > h.until) continue;
      const dx = player.x - h.x;
      const dy = player.y - h.y;
      const d = Math.hypot(dx, dy) || 1;
      h.x += (dx / d) * h.speed * dt;
      h.y += (dy / d) * h.speed * dt;
    }
    this.halos = this.halos.filter(h => now <= h.until);

    // 审判锤冲击波
    if (now >= this.nextHammerAt) {
      const cd = this.phase === 1 ? 10000 : this.phase === 2 ? 8000 : 6000;
      this.nextHammerAt = now + cd;
      const hits = this.phase;
      for (let i = 0; i < hits; i++) {
        this.scene.addRing({
          x: this.x, y: this.y, startAt: now + 700 + i * 450, duration: 700, radius: 640,
          color: 0xff6b6b, damage: 1, telegraphMs: 700,
        });
      }
      this.scene.audio?.chargeWarn();
      this.scene.showBanner('审判锤砸地！', '#ff6b6b');
    }

    // 宣判弹幕：从上方垂直落下
    if (now >= this.nextVerdictAt) {
      this.nextVerdictAt = now + 6000;
      const n = this.phase === 1 ? 4 : this.phase === 2 ? 6 : 8;
      for (let i = 0; i < n; i++) {
        const x = PLAY.x + 60 + Math.random() * (PLAY.w - 120);
        this.scene.spawnEnemyBullet(x, PLAY.y - 20, 0, 1, {
          speed: 520, texture: 'bullet_boss', size: 26, damage: 1,
        });
      }
      this.scene.showBanner('宣判落下！', '#cc5de8');
    }

    // 三阶段：天平倾斜（一侧变重，移动变慢）
    if (this.phase === 3 && now >= this.nextTiltAt) {
      this.nextTiltAt = now + 10000;
      const side = Math.random() < 0.5 ? 'left' : 'right';
      this.scene.setTilt(side, now + 5000);
      this.scene.showBanner(side === 'left' ? '天平倾斜：左侧变重' : '天平倾斜：右侧变重', '#ffd43b');
    }
  }

  destroy() {
    this.halos.forEach(h => this.scene.removeZone(h));
    super.destroy();
  }
}
