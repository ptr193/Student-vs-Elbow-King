import { BossBase } from './BossBase.js';
import { BOSS_INFO, PLAY } from '../core/constants.js';

// 小 BOSS：排名表（排名光柱 + 比较波动 + 数字弹幕）
export class BossRanking extends BossBase {
  constructor(scene, x, y) {
    super(scene, {
      id: 'ranking', name: '排名表', color: BOSS_INFO.ranking.color,
      hpList: BOSS_INFO.ranking.hp, x, y, w: 110, h: 130, texture: 'boss_ranking',
    });
    this.pillars = [];
    this.nextPillarAt = performance.now() + 1500;
    this.nextWaveAt = performance.now() + 4000;
    this.nextBarrageAt = performance.now() + 2500;
  }

  onPhase() {
    this.pillars.forEach(p => this.scene.removeZone(p));
    this.pillars = [];
    this.nextPillarAt = performance.now() + 800;
  }

  _spawnPillars(now) {
    this.pillars.forEach(p => this.scene.removeZone(p));
    this.pillars = [];
    const count = this.phase === 1 ? 3 : 5;
    const width = this.phase === 1 ? 86 : 58;
    const speed = this.phase === 1 ? 46 : 86;
    for (let i = 0; i < count; i++) {
      const zone = this.scene.addZone({
        type: 'pillar',
        x: PLAY.x + (i + 0.5) * (PLAY.w / count),
        w: width,
        vx: (Math.random() < 0.5 ? -1 : 1) * speed,
        damage: 1, tickMs: 800, color: 0xffd43b,
      });
      this.pillars.push(zone);
    }
  }

  update(dt, now, player) {
    if (this.defeated) return;

    // 二阶段缓慢横向移动
    if (this.phase === 2) {
      this.x += Math.sign(player.x - this.x) * 50 * dt;
      this.x = Math.max(PLAY.x + 140, Math.min(PLAY.x + PLAY.w - 140, this.x));
    }

    // 排名光柱
    if (this.pillars.length === 0 || now >= this.nextPillarAt) {
      this.nextPillarAt = now + 10000;
      this._spawnPillars(now);
      this.scene.showBanner('排名光柱降下——从缝隙中穿行', '#ffd43b');
    }
    for (const p of this.pillars) {
      p.x += p.vx * dt;
      if (p.x < PLAY.x + p.w / 2) { p.x = PLAY.x + p.w / 2; p.vx *= -1; }
      if (p.x > PLAY.x + PLAY.w - p.w / 2) { p.x = PLAY.x + PLAY.w - p.w / 2; p.vx *= -1; }
    }

    // 比较波动（二阶段）：移动就会被扣血
    if (this.phase === 2 && now >= this.nextWaveAt) {
      this.nextWaveAt = now + 8000;
      this.scene.addZone({
        type: 'wave', y: PLAY.y, vy: 520, damage: 1, onlyIfMoving: true,
        color: 0xcc5de8, thickness: 26, until: now + 2500,
      });
      this.scene.showBanner('比较波动扫过——站住别动！', '#cc5de8');
    }

    // 数字弹幕
    if (now >= this.nextBarrageAt) {
      this.nextBarrageAt = now + 5000;
      const n = this.phase === 1 ? 6 : 10;
      const base = Math.random() * Math.PI * 2;
      for (let i = 0; i < n; i++) {
        const a = base + (i / n) * Math.PI * 2;
        this.scene.spawnEnemyBullet(this.x, this.y, Math.cos(a), Math.sin(a), {
          speed: 260 + Math.random() * 160, texture: 'bullet_boss', size: 22, damage: 1,
        });
      }
    }
  }

  destroy() {
    this.pillars.forEach(p => this.scene.removeZone(p));
    super.destroy();
  }
}
