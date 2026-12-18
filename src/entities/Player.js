import { PLAYER_SPEED, PLAY } from '../core/constants.js';

// 玩家：高精度像素画多帧动画（待机 / 行走 / 攻击 / 转向 / 受击 / 死亡）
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
    // v1.5 / v2.0 扩展属性
    this.nextBonus = 0;       // 下 N 发增伤
    this.nextCrit = 0;        // 下 N 发必暴击
    this.critChance = 0;      // 暴击率
    this.critMult = 2;        // 暴击倍率
    this.nextPierce = 0;      // 下 N 发穿透
    this.nextSpread = 0;      // 下 N 发三向散射
    this.pierceStart = 0;     // 所有子弹额外穿透
    this.dodgeChance = 0;     // 闪避率
    this.slowAura = 0;        // 附近敌人减速系数
    this.hpLocked = false;    // 周目血条封锁
    this.facingX = 1;
    this.facingDir = { x: 1, y: 0 };
    this.lastFireAt = 0;
    this._moveX = 0;
    this._moveY = 0;
    this._tex = 'player_idle_0';
    this._attackUntil = 0;
    this._attackDur = 170;
    this._turnUntil = 0;
    this._dead = false;

    this.sprite = scene.add.image(x, y, this._tex)
      .setDisplaySize(80, 112)
      .setDepth(100);
    this._baseSX = this.sprite.scaleX;
    this._baseSY = this.sprite.scaleY;
    // 护盾光圈
    this.shieldSprite = scene.add.image(x, y, 'p_soft')
      .setDisplaySize(96, 96)
      .setTint(0x74c0fc)
      .setAlpha(0)
      .setDepth(99);
  }

  update(dt, move, now) {
    if (this._dead) return;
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

    if (Math.abs(move.x) > 0.1) this._setFacingSign(move.x > 0 ? 1 : -1, now);
    if (Math.abs(move.x) > 0.1 || Math.abs(move.y) > 0.1) {
      const len = Math.hypot(move.x, move.y) || 1;
      this.facingDir = { x: move.x / len, y: move.y / len };
    }
    this._moveX = move.x;
    this._moveY = move.y;
  }

  _setFacingSign(sign, now = performance.now()) {
    if (sign !== this.facingX) {
      this.facingX = sign;
      this._turnUntil = now + 110; // 转向动画
    }
  }

  setFacing(x, y = 0) {
    if (Math.abs(x) > 0.01) this._setFacingSign(x > 0 ? 1 : -1);
    const len = Math.hypot(x, y);
    if (len > 0.01) this.facingDir = { x: x / len, y: y / len };
  }

  // 开火时播放攻击动画
  triggerAttack(now = performance.now()) {
    this._attackUntil = now + this._attackDur;
  }

  takeDamage(now, amount = 1) {
    if (now < this.invincibleUntil) return false;
    // 被动「闪避」：概率完全闪避
    if (this.dodgeChance && Math.random() < this.dodgeChance) {
      this.invincibleUntil = now + 260;
      this.scene?.showBanner?.('闪避！', '#74c0fc', 700);
      return false;
    }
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

  // 死亡动画：倒地淡出
  playDeath(now = performance.now()) {
    this._dead = true;
    if (!this.sprite) return;
    this.sprite.clearTint();
    this.sprite.setAlpha(1);
    this.sprite.setTexture('player_hurt');
    this._tex = 'player_hurt';
    this.shieldSprite.setAlpha(0);
    this.scene.tweens.add({
      targets: this.sprite,
      angle: this.facingX > 0 ? 78 : -78,
      y: this.y + 14,
      alpha: 0.15,
      duration: 620,
      ease: 'Cubic.easeIn',
    });
  }

  syncSprite(now) {
    if (this._dead || !this.sprite) return;
    const moving = Math.abs(this._moveX || 0) > 0.1 || Math.abs(this._moveY || 0) > 0.1;
    const invincible = now < this.invincibleUntil;
    const flashing = now < this.flashUntil;

    // 帧动画状态机
    let key;
    if (flashing) {
      key = 'player_hurt';
    } else if (now < this._attackUntil) {
      const k = 1 - (this._attackUntil - now) / this._attackDur;
      key = k < 0.35 ? 'player_attack_0' : k < 0.68 ? 'player_attack_1' : 'player_attack_2';
    } else if (moving) {
      key = 'player_walk_' + (Math.floor(now / 110) % 4);
    } else {
      key = 'player_idle_' + (Math.floor(now / 460) % 2);
    }
    if (key !== this._tex) {
      this._tex = key;
      this.sprite.setTexture(key);
    }

    // 转向挤压动画
    let sx = this._baseSX;
    if (now < this._turnUntil) {
      const k = 1 - (this._turnUntil - now) / 110;
      sx *= 1 - 0.42 * Math.sin(k * Math.PI);
    }
    this.sprite.setScale(sx, this._baseSY);

    // 受击抖动
    const shakeX = flashing ? (Math.random() - 0.5) * 5 : 0;
    this.sprite.setPosition(this.x + shakeX, this.y);
    this.sprite.setFlipX(this.facingX < 0);
    this.sprite.setDepth(100 + this.y * 0.01);
    if (flashing) {
      this.sprite.setTint(0xff8a8a);
      this.sprite.setAlpha(1);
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
    this.scene?.tweens?.killTweensOf(this.sprite);
    this.sprite?.destroy();
    this.shieldSprite.destroy();
  }
}
