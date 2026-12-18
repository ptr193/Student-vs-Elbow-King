import { BossBase } from './BossBase.js';
import { BOSS_INFO, PLAY } from '../core/constants.js';

// 关卡 BOSS：通告板（通告弹幕 + 张贴定身 + 召唤杂兵 + 三阶段砸地）
export class BossBulletin extends BossBase {
  constructor(scene, x, y) {
    super(scene, {
      id: 'bulletin', name: '通告板', color: BOSS_INFO.bulletin.color,
      hpList: BOSS_INFO.bulletin.hp, x, y, w: 140, h: 150, texture: 'boss_bulletin',
    });
    this.nextBarrageAt = performance.now() + 1800;
    this.nextPinAt = performance.now() + 3500;
    this.nextSummonAt = performance.now() + 5000;
    this.nextSlamAt = performance.now() + 6000;
    this.pin = null;
  }

  onPhase() {
    this.nextBarrageAt = performance.now() + 1000;
    this.nextPinAt = performance.now() + 2000;
  }

  update(dt, now, player) {
    if (this.defeated) return;

    // 移动
    if (this.phase >= 2) {
      const speed = this.phase === 2 ? 55 : 90;
      this.x += Math.sin(now / 1400) * speed * dt;
      this.x = Math.max(PLAY.x + 160, Math.min(PLAY.x + PLAY.w - 160, this.x));
    }

    // 通告弹幕
    if (now >= this.nextBarrageAt) {
      const cd = this.phase === 1 ? 5000 : this.phase === 2 ? 4000 : 3000;
      const n = this.phase === 1 ? 6 : this.phase === 2 ? 8 : 12;
      this.nextBarrageAt = now + cd;
      const base = Math.atan2(player.y - this.y, player.x - this.x);
      for (let i = 0; i < n; i++) {
        const a = base + (i / n) * Math.PI * 2;
        this.scene.spawnEnemyBullet(this.x, this.y, Math.cos(a), Math.sin(a), {
          speed: 280, texture: 'bullet_paper', size: 24, damage: 1, rotateToDir: true,
        });
      }
      this.scene.audio?.shootAlt();
    }

    // 张贴定身
    if (now >= this.nextPinAt) {
      const cd = this.phase === 1 ? 10000 : this.phase === 2 ? 7000 : 5000;
      this.nextPinAt = now + cd;
      this.pin = { x: player.x, y: player.y, resolveAt: now + 650 };
      this.pin.zone = this.scene.addZone({
        type: 'circle', x: player.x, y: player.y, r: 74, damage: 0,
        until: now + 650, telegraphUntil: now + 650, color: 0xffd43b,
      });
      this.scene.showBanner('大纸条飞来——离开标记点！', '#ffd43b');
    }
    if (this.pin) {
      const p = this.pin;
      if (now >= p.resolveAt) {
        if (Math.hypot(player.x - p.x, player.y - p.y) < 80) {
          player.stunUntil = Math.max(player.stunUntil, now + 2000);
          this.scene.showBanner('被张贴定身！', '#fa5252');
        }
        if (p.zone) this.scene.removeZone(p.zone);
        this.pin = null;
      }
    }

    // 召唤杂兵（二阶段起）
    if (this.phase >= 2 && now >= this.nextSummonAt) {
      this.nextSummonAt = now + 12000;
      const n = this.phase === 2 ? 2 : 3;
      for (let i = 0; i < n; i++) {
        const id = Math.random() < 0.5 ? 'paperling' : 'redmarker';
        this.scene.spawnMinion(id, this.x - 60 + i * 60, this.y + 120);
      }
      this.scene.showBanner('通告板贴出了执行者！', '#ffd43b');
    }

    // 三阶段：板面砸地
    if (this.phase === 3 && now >= this.nextSlamAt) {
      this.nextSlamAt = now + 8000;
      this.scene.addRing({
        x: this.x, y: this.y, startAt: now + 700, duration: 700, radius: 620,
        color: 0xff6b6b, damage: 1, telegraphMs: 700,
      });
      this.scene.audio?.chargeWarn();
      this.scene.showBanner('板面砸地！冲击波来袭', '#ff6b6b');
    }
  }
}
