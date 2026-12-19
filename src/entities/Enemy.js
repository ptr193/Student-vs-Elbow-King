import { ENEMY_DEFS, PLAY } from '../core/constants.js';

export class Enemy {
  constructor(scene, id, x, y, opts = {}) {
    const def = ENEMY_DEFS[id] || ENEMY_DEFS.paperling;
    this.scene = scene;
    this.id = id;
    this.def = def;
    this.kind = opts.kind || def.kind;
    this.x = x;
    this.y = y;
    this.radius = opts.radius || def.radius;
    this.w = this.radius * 2;
    this.h = this.radius * 2;
    this.hp = opts.hp ?? def.hp;
    this.maxHp = this.hp;
    this.speed = def.speed;
    this.color = def.color;
    this.attackCd = def.cd;
    this.nextAttackAt = performance.now() + 700 + Math.random() * 900;
    this.dead = false;
    this.flashUntil = 0;
    this.wobble = Math.random() * Math.PI * 2;
    this.speedBoostUntil = 0;
    this.diveUntil = 0;
    this.isSplit = !!opts.isSplit;
    this.split = !!def.split && !this.isSplit;
    this.damageMult = opts.damageMult || 1;
    this.attackMult = opts.attackMult || 1;
    this.goldMult = opts.goldMult || 1;
    // 黑影等特殊敌人的攻击力
    this.damage = opts.damage ?? 1;
    this._punctAlt = false;
    this._drawerOpenUntil = 0;

    // 高精度像素画精灵 + 动画状态
    this._texBase = `enemy_${id}`;
    this._tex = this._texBase;
    this._attackUntil = 0;
    const src = scene.textures.get(this._texBase).getSourceImage();
    this.sprite = scene.add.image(x, y, this._tex)
      .setDisplaySize(src.width, src.height)
      .setDepth(60 + y * 0.01);
    this._baseSX = this.sprite.scaleX;
    this._baseSY = this.sprite.scaleY;
    this._flip = false;
    this._turnUntil = 0;
    this._hitUntil = 0;
    this._dying = false;
    // 入场动画：从最近的房间边缘滑入 + 弹出
    const edges = [
      { d: x - PLAY.x, ox: -100, oy: 0 },
      { d: PLAY.x + PLAY.w - x, ox: 100, oy: 0 },
      { d: y - PLAY.y, ox: 0, oy: -100 },
      { d: PLAY.y + PLAY.h - y, ox: 0, oy: 100 },
    ].sort((a, b) => a.d - b.d);
    const e0 = edges[0];
    const sx0 = x + e0.ox, sy0 = y + e0.oy;
    this.sprite.setPosition(sx0, sy0);
    this.sprite.setScale(this._baseSX * 0.6, this._baseSY * 0.6);
    this._enterUntil = performance.now() + 280;
    scene.tweens.add({ targets: this.sprite, x, y, duration: 280, ease: 'Cubic.easeOut' });
    scene.tweens.add({
      targets: this.sprite, scaleX: this._baseSX, scaleY: this._baseSY,
      duration: 280, ease: 'Back.easeOut',
    });
    // 血条（精英怪显示）
    if (this.kind === 'elite') {
      this.hpBarBg = scene.add.rectangle(x, y - this.radius - 12, 48, 6, 0x000000, 0.6).setDepth(70);
      this.hpBar = scene.add.rectangle(x, y - this.radius - 12, 48, 6, 0xff6b6b, 0.95).setDepth(71);
    }
  }

  _fire(now, dx, dy, opts = {}) {
    this._attackUntil = now + 220;
    this.scene.spawnEnemyBullet(this.x, this.y, dx, dy, { damage: this.damage, ...opts });
  }

  update(dt, now, player) {
    if (this.dead) return;
    // 入场滑入中：位置与缩放由 tween 控制，暂不执行 AI
    if (now < (this._enterUntil || 0)) return;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = dx / dist;
    const ny = dy / dist;
    let speed = this.speed;
    if (now < this.speedBoostUntil) speed *= 1.35;
    if (this.scene.isSlowed && this.scene.isSlowed(this.x, this.y)) speed *= 0.5;
    // 沙漏等道具：全场敌人减速
    if (this.scene.enemySlowUntil && now < this.scene.enemySlowUntil) speed *= 0.5;
    // 玩家被动「压迫」：附近敌人减速
    if (player.slowAura && dist < 170) speed *= player.slowAura;
    if (now < (this.stunUntil || 0)) speed = 0;

    switch (this.def.attack) {
      case 'ink_shot': {
        // 纸片人：保持距离，远程墨迹弹
        let mvx = 0, mvy = 0;
        if (dist < 220) { mvx = -nx; mvy = -ny; }
        else if (dist > 320) { mvx = nx; mvy = ny; }
        else { mvx = -ny * 0.7; mvy = nx * 0.7; }
        this.x += mvx * speed * dt;
        this.y += mvy * speed * dt;
        if (now >= this.nextAttackAt) {
          this.nextAttackAt = now + this.attackCd / this.attackMult;
          this._fire(now, nx, ny, { speed: 330, texture: 'bullet_ink', size: 22 });
        }
        break;
      }
      case 'rush_throw': {
        // 红叉兵：追击 + 投掷印章
        const rush = dist < 120 ? 1.55 : 1;
        this.x += nx * speed * rush * dt;
        this.y += ny * speed * rush * dt;
        if (now >= this.nextAttackAt) {
          this.nextAttackAt = now + this.attackCd / this.attackMult;
          this._fire(now, nx, ny, { speed: 430, texture: 'bullet_enemy', size: 24 });
        }
        break;
      }
      case 'contact_slow': {
        // 墨滴：快速弹跳接近
        const wob = Math.sin(now / 260 + this.wobble) * 0.7;
        const a = Math.atan2(ny, nx) + wob;
        this.x += Math.cos(a) * speed * dt;
        this.y += Math.sin(a) * speed * dt;
        break;
      }
      case 'dive': {
        // 纸飞机：波浪飞行 + 俯冲
        let a = Math.atan2(ny, nx) + Math.sin(now / 240 + this.wobble) * 0.9;
        if (now < this.diveUntil) { a = Math.atan2(ny, nx); speed *= 2.2; }
        this.x += Math.cos(a) * speed * dt;
        this.y += Math.sin(a) * speed * dt;
        if (now >= this.nextAttackAt) {
          this.nextAttackAt = now + this.attackCd / this.attackMult;
          this.diveUntil = now + 420;
          this._attackUntil = now + 300;
        }
        break;
      }
      case 'shred_trail': {
        // 碎纸机：缓慢推进，身后留下减速纸屑带
        this.x += nx * speed * dt;
        this.y += ny * speed * dt;
        if (now >= this.nextAttackAt) {
          this.nextAttackAt = now + this.attackCd / this.attackMult;
          this._attackUntil = now + 200;
          this.scene.slowZones.push({ x: this.x, y: this.y, r: 46, until: now + 3200 });
        }
        break;
      }
      case 'punct_shot': {
        // 标点兵：保持中距离，交替发射逗号（减速）与句号（定身）
        let mvx = 0, mvy = 0;
        if (dist < 200) { mvx = -nx; mvy = -ny; }
        else if (dist > 300) { mvx = nx; mvy = ny; }
        else { mvx = -ny * 0.6; mvy = nx * 0.6; }
        this.x += mvx * speed * dt;
        this.y += mvy * speed * dt;
        if (now >= this.nextAttackAt) {
          this.nextAttackAt = now + this.attackCd / this.attackMult;
          this._punctAlt = !this._punctAlt;
          if (this._punctAlt) {
            this._fire(now, nx, ny, { speed: 320, texture: 'bullet_punct_comma', size: 24, slowMs: 1500 });
          } else {
            this._fire(now, nx, ny, { speed: 380, texture: 'bullet_punct_period', size: 24, stunMs: 800 });
          }
        }
        break;
      }
      case 'noise_aura': {
        // 铃铛手：逃跑 + 噪音光环
        const mvx = dist < 300 ? -nx : -ny;
        const mvy = dist < 300 ? -ny : nx;
        this.x += mvx * speed * dt;
        this.y += mvy * speed * dt;
        if (dist < 240) {
          player.slowUntil = Math.max(player.slowUntil, now + 160);
          for (const e of this.scene.enemies) {
            if (e !== this && !e.dead && Math.hypot(e.x - this.x, e.y - this.y) < 260) {
              e.speedBoostUntil = now + 200;
            }
          }
        }
        break;
      }
      case 'split': {
        // 堆积体：缓慢推进
        this.x += nx * speed * dt;
        this.y += ny * speed * dt;
        break;
      }
      case 'mimic': {
        // 回声 / 黑影：模仿玩家移动方向追击
        const mv = this.scene.lastMoveDir || { x: nx, y: ny };
        const tx = player.x - mv.x * 160;
        const ty = player.y - mv.y * 160;
        const mx = tx - this.x;
        const my = ty - this.y;
        const ml = Math.hypot(mx, my) || 1;
        this.x += (mx / ml) * speed * dt;
        this.y += (my / ml) * speed * dt;
        if (now >= this.nextAttackAt) {
          this.nextAttackAt = now + this.attackCd / this.attackMult;
          this._fire(now, nx, ny, { speed: 380, texture: 'bullet_player', size: 22 });
        }
        break;
      }
      case 'red_arc': {
        // 批改者：中距离 + 扇形红笔弹幕
        let mvx = 0, mvy = 0;
        if (dist < 180) { mvx = -nx; mvy = -ny; }
        else if (dist > 260) { mvx = nx; mvy = ny; }
        else { mvx = -ny * 0.5; mvy = nx * 0.5; }
        this.x += mvx * speed * dt;
        this.y += mvy * speed * dt;
        if (now >= this.nextAttackAt) {
          this.nextAttackAt = now + this.attackCd / this.attackMult;
          this._attackUntil = now + 320;
          const base = Math.atan2(ny, nx);
          for (let i = -2; i <= 2; i++) {
            const a = base + i * 0.22;
            this._fire(now, Math.cos(a), Math.sin(a), { speed: 300, texture: 'bullet_enemy', size: 22 });
          }
        }
        break;
      }
      case 'perfect_beam': {
        // 满分者：极速绕行，发射全屏直线光束（有预警）
        const strafe = dist < 260 ? -1 : 1;
        const a = Math.atan2(ny, nx) + strafe * 0.55;
        this.x += Math.cos(a) * speed * dt;
        this.y += Math.sin(a) * speed * dt;
        if (now >= this.nextAttackAt) {
          this.nextAttackAt = now + this.attackCd / this.attackMult;
          this._attackUntil = now + 500;
          const len = 1400;
          this.scene.addZone({
            type: 'line', x1: this.x, y1: this.y,
            x2: this.x + nx * len, y2: this.y + ny * len,
            w: 18, color: 0xffd43b, damage: this.damage,
            telegraphUntil: now + 650, until: now + 950, tickMs: 9999,
          });
          this.scene.audio?.chargeWarn();
        }
        break;
      }
      case 'cabinet_spawn': {
        // 档案柜：缓慢推进，打开抽屉放出杂兵
        this.x += nx * speed * dt;
        this.y += ny * speed * dt;
        if (now >= this.nextAttackAt) {
          this.nextAttackAt = now + this.attackCd / this.attackMult;
          this._attackUntil = now + 600;
          const spawnId = Math.random() < 0.5 ? 'paperling' : 'inkdrop';
          const sx = Math.max(PLAY.x + 40, Math.min(PLAY.x + PLAY.w - 40, this.x + (Math.random() - 0.5) * 90));
          const sy = Math.max(PLAY.y + 40, Math.min(PLAY.y + PLAY.h - 40, this.y + (Math.random() - 0.5) * 90));
          this.scene.spawnMinion(spawnId, sx, sy);
        }
        break;
      }
      default:
        this.x += nx * speed * dt;
        this.y += ny * speed * dt;
    }

    // 边界
    const pad = this.radius;
    this.x = Math.max(PLAY.x + pad, Math.min(PLAY.x + PLAY.w - pad, this.x));
    this.y = Math.max(PLAY.y + pad, Math.min(PLAY.y + PLAY.h - pad, this.y));

    // 帧动画：待机 2 帧 / 攻击帧
    let key;
    if (now < this._attackUntil) {
      key = this._texBase + '_atk';
    } else if (Math.floor(now / 380 + this.wobble * 2) % 2 === 1) {
      key = this._texBase + '_1';
    } else {
      key = this._texBase;
    }
    if (key !== this._tex && this.scene.textures.exists(key)) {
      this._tex = key;
      this.sprite.setTexture(key);
      const src = this.scene.textures.get(key).getSourceImage();
      this.sprite.setDisplaySize(src.width, src.height);
      this._baseSX = this.sprite.scaleX;
      this._baseSY = this.sprite.scaleY;
    }
    // 转向动画：朝向玩家时翻转 + 挤压过渡
    const wantFlip = nx < -0.05;
    if (wantFlip !== this._flip) {
      this._flip = wantFlip;
      this._turnUntil = now + 100;
    }
    this.sprite.setFlipX(this._flip);
    let sx = this._baseSX, sy = this._baseSY;
    if (now < this._turnUntil) {
      const k = 1 - (this._turnUntil - now) / 100;
      sx *= 1 - 0.45 * Math.sin(k * Math.PI);
    }
    if (now < this.flashUntil) {
      this.sprite.setTint(0xffffff);
      sx *= 1.12; sy *= 1.12;
    } else {
      this.sprite.clearTint();
    }
    // 受击抖动
    const wob = now < this._hitUntil ? Math.sin(now / 12) * 0.16 : 0;
    this.sprite.setRotation(wob);
    this.sprite.setScale(sx, sy);
    const shakeX = now < this._hitUntil ? (Math.random() - 0.5) * 5 : 0;
    this.sprite.setPosition(this.x + shakeX, this.y + Math.sin(now / 320 + this.wobble) * 2);
    this.sprite.setDepth(60 + this.y * 0.01);

    if (this.hpBar) {
      this.hpBarBg.setPosition(this.x, this.y - this.radius - 12);
      this.hpBar.setPosition(this.x - 24 + 24 * (this.hp / this.maxHp), this.y - this.radius - 12);
      this.hpBar.setDisplaySize(Math.max(1, 48 * (this.hp / this.maxHp)), 6);
    }
  }

  takeHit(dmg, now, kx = 0, ky = 0) {
    if (this.dead) return;
    // 档案柜护甲：受到的伤害减半（至少 1）
    if (this.def.armor && dmg > 1) dmg = Math.max(1, Math.ceil(dmg * 0.5));
    this.hp -= dmg;
    this.flashUntil = now + 100;
    this._hitUntil = now + 130;
    // 击退
    if (kx || ky) {
      const len = Math.hypot(kx, ky) || 1;
      const push = this.kind === 'elite' ? 4 : 9;
      this.x += (kx / len) * push;
      this.y += (ky / len) * push;
    }
    if (this.hp <= 0) {
      this.dead = true;
      // 堆积体分裂
      if (this.split) {
        for (let i = 0; i < 2; i++) {
          const ang = Math.random() * Math.PI * 2;
          const e = new Enemy(this.scene, 'stackpile', this.x + Math.cos(ang) * 26, this.y + Math.sin(ang) * 26, {
            isSplit: true, hp: 2, radius: 18,
          });
          this.scene.enemies.push(e);
        }
      }
      this.scene.onEnemyKilled(this);
    }
  }

  // 死亡动画：切换死亡帧（裂痕 + 灰暗）→ 放大旋转淡出
  playDeath() {
    if (this._dying) return;
    this._dying = true;
    this.hpBar?.destroy(); this.hpBar = null;
    this.hpBarBg?.destroy(); this.hpBarBg = null;
    if (!this.sprite) return;
    const deadKey = this._texBase + '_dead';
    if (this.scene.textures.exists(deadKey)) {
      this.sprite.setTexture(deadKey);
      const src = this.scene.textures.get(deadKey).getSourceImage();
      this.sprite.setDisplaySize(src.width, src.height);
    }
    this.sprite.clearTint();
    this.sprite.setRotation(0);
    this.scene.tweens.add({
      targets: this.sprite,
      scaleX: this.sprite.scaleX * 1.35,
      scaleY: this.sprite.scaleY * 1.35,
      angle: this._flip ? -30 : 30,
      alpha: 0,
      duration: 220,
      ease: 'Cubic.easeOut',
      onComplete: () => this.destroy(),
    });
  }

  destroy(withBurst = false) {
    this.scene?.tweens?.killTweensOf(this.sprite);
    this.sprite?.destroy();
    this.sprite = null;
    this.hpBar?.destroy();
    this.hpBarBg?.destroy();
  }
}
