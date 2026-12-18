import { PLAYER_SPEED, PLAY, WALL } from '../core/constants.js';

export class Player {
  constructor(scene, x, y) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.radius = 15;
    this.maxHp = 2;
    this.hp = 2;
    this.moveSpeedMult = 1;
    this.fireRateMult = 1;
    this.bulletSpeedMult = 1;
    this.damageMult = 1;
    this.invincibleBonus = 0;
    this.invincibleUntil = 0;
    this.flashUntil = 0;
    this.slowUntil = 0;
    this.stunUntil = 0;
    this.shield = 0;
    this.hasRevive = false;
    this.facingX = 1;
    this.lastFireAt = 0;

    this.sprite = scene.add.image(x, y, 'player_0')
      .setDisplaySize(80, 112)
      .setDepth(100);
    this._walkFrame = 0;
    this._walkAt = 0;
    // 护盾光圈
    this.shieldSprite = scene.add.image(x, y, 'p_soft')
      .setDisplaySize(96, 96)
      .setTint(0x74c0fc)
      .setAlpha(0)
      .setDepth(99);
  }

  update(dt, move, now) {
    const stunned = now < this.stunUntil;
    let speed = PLAYER_SPEED * this.moveSpeedMult;
    if (now < this.slowUntil) speed *= 0.5;
    if (stunned) speed = 0;

    this.x += move.x * speed * dt;
    this.y += move.y * speed * dt;

    // 边界（墙内）
    const pad = this.radius;
    this.x = Math.max(PLAY.x + pad, Math.min(PLAY.x + PLAY.w - pad, this.x));
    this.y = Math.max(PLAY.y + pad, Math.min(PLAY.y + PLAY.h - pad, this.y));

    if (Math.abs(move.x) > 0.1) this.facingX = move.x > 0 ? 1 : -1;
    this._moveX = move.x;
    this._moveY = move.y;
  }

  setFacing(x) {
    if (Math.abs(x) > 0.01) this.facingX = x > 0 ? 1 : -1;
  }

  takeDamage(now, amount = 1) {
    if (now < this.invincibleUntil) return false;
    if (this.shield > 0) {
      this.shield--;
      this.invincibleUntil = now + 600;
      this.flashUntil = now + 300;
      this.scene.audio?.hit();
      return false;
    }
    if (this.hasRevive) {
      this.hasRevive = false;
      this.hp = 1;
      this.invincibleUntil = now + 1600;
      this.flashUntil = now + 1600;
      this.scene.showBanner('草稿纸生效：你撑住了！', '#ffd43b');
      return false;
    }
    this.hp -= amount;
    this.invincibleUntil = now + 900 + this.invincibleBonus;
    this.flashUntil = now + 900 + this.invincibleBonus;
    this.scene?._onPlayerHurt?.();
    return this.hp <= 0;
  }

  heal(n) {
    this.hp = Math.min(this.maxHp, this.hp + n);
  }

  syncSprite(now) {
    this.sprite.setPosition(this.x, this.y);
    this.sprite.setFlipX(this.facingX < 0);
    this.sprite.setDepth(100 + this.y * 0.01);
    // 行走两帧动画
    const moving = Math.abs(this._moveX || 0) > 0.1 || Math.abs(this._moveY || 0) > 0.1;
    if (moving) {
      if (now - this._walkAt > 130) {
        this._walkAt = now;
        this._walkFrame = 1 - this._walkFrame;
        this.sprite.setTexture(this._walkFrame ? 'player_1' : 'player_0');
      }
    } else if (this._walkFrame !== 0) {
      this._walkFrame = 0;
      this.sprite.setTexture('player_0');
    }
    const invincible = now < this.invincibleUntil;
    const flash = now < this.flashUntil;
    if (flash) {
      this.sprite.setTint(0xff6b6b);
    } else if (invincible) {
      this.sprite.clearTint();
      this.sprite.setAlpha(Math.floor(now / 80) % 2 === 0 ? 0.35 : 1);
    } else {
      this.sprite.clearTint();
      this.sprite.setAlpha(1);
    }
    // 护盾
    if (this.shield > 0) {
      this.shieldSprite.setAlpha(0.55 + 0.2 * Math.sin(now / 120));
      this.shieldSprite.setPosition(this.x, this.y);
    } else {
      this.shieldSprite.setAlpha(0);
    }
  }

  destroy() {
    this.sprite.destroy();
    this.shieldSprite.destroy();
  }
}
