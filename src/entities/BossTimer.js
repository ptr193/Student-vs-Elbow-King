import { BossBase } from './BossBase.js';
import { BOSS_INFO, PLAY } from '../core/constants.js';

// 小 BOSS：计时器（倒计时炸弹 + 时间剥夺 + 二阶段齿轮飞射）
export class BossTimer extends BossBase {
  constructor(scene, x, y) {
    super(scene, {
      id: 'timer', name: '计时器', color: BOSS_INFO.timer.color,
      hpList: BOSS_INFO.timer.hp, x, y, w: 110, h: 110, texture: 'boss_timer',
    });
    this.bombs = [];
    this.nextBombAt = performance.now() + 2000;
    this.nextPulseAt = performance.now() + 4000;
    this.nextGearAt = performance.now() + 5000;
    this.nextBlinkAt = performance.now() + 3000;
  }

  onPhase() {
    this.nextBombAt = performance.now() + 1500;
    this.nextPulseAt = performance.now() + 2500;
  }

  update(dt, now, player) {
    if (this.defeated) return;

    // 二阶段：短距离瞬移
    if (this.phase === 2 && now >= this.nextBlinkAt) {
      this.nextBlinkAt = now + 4000;
      this.x = PLAY.x + 120 + Math.random() * (PLAY.w - 240);
      this.y = PLAY.y + 120 + Math.random() * (PLAY.h - 240);
      this.scene.spawnParticles(this.x, this.y, '#aab0ff', 8);
    }

    // 倒计时炸弹
    if (now >= this.nextBombAt) {
      const count = this.phase === 1 ? 2 : 3;
      const fuse = this.phase === 1 ? 5000 : 4000;
      this.nextBombAt = now + (this.phase === 1 ? 10000 : 7000);
      for (let i = 0; i < count; i++) {
        const bx = PLAY.x + 80 + Math.random() * (PLAY.w - 160);
        const by = PLAY.y + 80 + Math.random() * (PLAY.h - 160);
        const useVoxel = !!this.scene.voxel && !this.scene.voxel.failed;
        const vx = useVoxel ? this.scene.voxel.createBomb(bx, by) : null;
        const sprite = useVoxel ? null : this.scene.add.image(bx, by, 'bullet_enemy').setDisplaySize(32, 32).setDepth(40);
        const label = this.scene.add.text(bx, by - 32, '5', {
          fontFamily: 'sans-serif', fontSize: '18px', color: '#ffffff', fontStyle: 'bold',
        }).setOrigin(0.5).setDepth(41);
        this.bombs.push({ x: bx, y: by, until: now + fuse, fuse, vx, sprite, label, exploded: false });
      }
      this.scene.showBanner('倒计时炸弹出现！射击击碎它们', '#ff6b6b');
    }

    // 更新炸弹
    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const b = this.bombs[i];
      const remain = Math.max(0, b.until - now);
      b.label.setText(Math.ceil(remain / 1000).toString());
      b.label.setColor(remain < 1500 ? '#ff6b6b' : '#ffffff');
      const pulse = 1 + Math.sin(now / 100) * 0.08;
      if (b.vx) b.vx.setPulse(pulse);
      else if (b.sprite) b.sprite.setScale((32 / b.sprite.width) * pulse, (32 / b.sprite.height) * pulse);
      if (remain <= 0) {
        b.exploded = true;
        this._explode(b, player, now);
        b.vx?.remove();
        b.sprite?.destroy();
        b.label.destroy();
        this.bombs.splice(i, 1);
      }
    }

    // 时间剥夺脉冲
    if (now >= this.nextPulseAt) {
      this.nextPulseAt = now + (this.phase === 1 ? 8000 : 5000);
      this.scene.addRing({
        x: this.x, y: this.y, startAt: now, duration: 700, radius: 420,
        color: 0x9c6bff, damage: 0, slowMs: 3000, slowFactor: 0.6,
      });
    }

    // 二阶段：齿轮飞射
    if (this.phase === 2 && now >= this.nextGearAt) {
      this.nextGearAt = now + 6000;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + now / 900;
        this.scene.spawnEnemyBullet(this.x, this.y, Math.cos(a), Math.sin(a), {
          speed: 300, texture: 'bullet_boss', size: 24, damage: 1,
        });
      }
      this.scene.audio?.shootAlt();
    }
  }

  _explode(b, player, now) {
    this.scene.audio?.explosion();
    this.scene.spawnParticles(b.x, b.y, '#ff6b6b', 14);
    this.scene.addRing({
      x: b.x, y: b.y, startAt: now, duration: 400, radius: 160,
      color: 0xff6b6b, damage: 0,
    });
    const d = Math.hypot(player.x - b.x, player.y - b.y);
    if (d < 150) {
      const died = player.takeDamage(now, 2);
      if (died) this.scene.onPlayerDeath();
    }
  }

  // 玩家子弹命中炸弹
  hitBomb(bx, by) {
    for (let i = 0; i < this.bombs.length; i++) {
      const b = this.bombs[i];
      if (Math.hypot(b.x - bx, b.y - by) < 34) {
        b.vx?.remove();
        b.sprite?.destroy();
        b.label.destroy();
        this.bombs.splice(i, 1);
        this.scene.spawnParticles(b.x, b.y, '#ffd43b', 6);
        return true;
      }
    }
    return false;
  }

  destroy() {
    super.destroy();
    this.bombs.forEach(b => { b.vx?.remove(); b.sprite?.destroy(); b.label.destroy(); });
    this.bombs = [];
  }
}
