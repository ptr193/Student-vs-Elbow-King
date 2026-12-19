import { BossBase } from './BossBase.js';
import { BOSS_INFO, PLAY, W, H } from '../core/constants.js';

// 最终 BOSS：肘击王（P1 站桩弹幕 + 半血防御；P2 冲撞一击必杀）
export class BossZJW extends BossBase {
  constructor(scene, x, y) {
    super(scene, {
      id: 'zjw', name: '肘击王', color: BOSS_INFO.zjw.color,
      hpList: BOSS_INFO.zjw.hp, x, y, w: 150, h: 190, texture: 'boss_zjw1',
    });
    this.cells = 0;
    this.defense = false;
    this.nextBarrageAt = performance.now() + 2200;
    this.chargeState = 'idle';
    this.chargeUntil = 0;
    this.chargeDir = 1;
    this.nextChargeAt = performance.now() + 3500;
  }

  onPhase(now) {
    this.texture = 'boss_zjw2';
    this._tex = 'boss_zjw2';
    if (this.sprite) {
      this.sprite.setTexture('boss_zjw2');
      const src = this.scene.textures.get('boss_zjw2').getSourceImage();
      this.sprite.setDisplaySize(src.width, src.height);
      this._baseSX = this.sprite.scaleX;
      this._baseSY = this.sprite.scaleY;
    }
    this.chargeState = 'idle';
    this.nextChargeAt = now + 2800;
    this.nextBarrageAt = now + 1800;
    this.defense = false;
    // P1 → P2 嘲讽台词
    this.scene._delay?.(700, () => {
      try {
        if (this.scene && !this.scene.gameOver) {
          this.scene.showBanner('肘击王：「就这点本事？让你看看真正的绝望。」', '#ff006e', 2600);
        }
      } catch (e) {}
    });
  }

  takeHit(dmg, now) {
    if (this.defeated) return;
    if (this.phase === 1 && this.defense) {
      this.flashUntil = now + 100;
      this.cells += dmg;
      while (this.cells >= 3) {
        this.cells -= 3;
        this.hp -= 1;
      }
      if (this.hp <= 0) this._nextPhase(now);
      return;
    }
    super.takeHit(dmg, now);
  }

  update(dt, now, player) {
    if (this.defeated) return;

    // P1 半血进入防御姿态
    if (this.phase === 1 && !this.defense && this.hp <= this.hpMax / 2) {
      this.defense = true;
      this.cells = 0;
      this.scene.showBanner('肘击王进入防御姿态——需要更多子弹破防', '#ffd43b');
      this.scene.audio?.phaseChange();
    }

    // 弹幕
    if (now >= this.nextBarrageAt) {
      const p2 = this.phase === 2;
      this.nextBarrageAt = now + (p2 ? 1400 : 1900);
      const n = p2 ? 7 : 5;
      this._castUntil = now + 450;
      const base = Math.atan2(player.y - this.y, player.x - this.x);
      const spread = 0.75;
      for (let i = 0; i < n; i++) {
        const a = base + (i / (n - 1) - 0.5) * spread;
        this.scene.spawnEnemyBullet(this.x, this.y, Math.cos(a), Math.sin(a), {
          speed: p2 ? 400 : 330, texture: 'bullet_boss', size: 24, damage: 1,
        });
      }
      this.scene.audio?.shootAlt();
    }

    // P2 冲撞
    if (this.phase === 2) {
      switch (this.chargeState) {
        case 'idle':
          if (now >= this.nextChargeAt) {
            this.chargeState = 'prepare';
            this.chargeUntil = now + 700;
            this.chargeDir = player.x < this.x ? -1 : 1;
            this.scene.audio?.chargeWarn();
            this.scene.showBanner('肘击王蓄力冲撞——躲开！', '#ff006e');
          }
          break;
        case 'prepare':
          this.x = this.homeX + Math.sin(now / 18) * 5;
          if (now >= this.chargeUntil) {
            this.chargeState = 'charging';
            this.chargeUntil = now + 2000;
          }
          break;
        case 'charging': {
          this.x += this.chargeDir * 950 * dt;
          // 撞击玩家：一击必杀
          if (Math.hypot(player.x - this.x, player.y - this.y) < 78) {
            const died = player.takeDamage(now, 99);
            if (died) this.scene.onPlayerDeath();
          }
          const hitWall = (this.chargeDir < 0 && this.x < PLAY.x + 80) || (this.chargeDir > 0 && this.x > PLAY.x + PLAY.w - 80);
          if (hitWall || now >= this.chargeUntil) {
            this.chargeState = 'recover';
            this.chargeUntil = now + 900;
          }
          break;
        }
        case 'recover': {
          const dx = this.homeX - this.x;
          this.x += Math.sign(dx) * Math.min(Math.abs(dx), 420 * dt);
          if (Math.abs(this.x - this.homeX) < 1) {
            this.x = this.homeX;
            this.chargeState = 'idle';
            this.nextChargeAt = now + 3200;
          }
          break;
        }
      }
    }
  }
}
