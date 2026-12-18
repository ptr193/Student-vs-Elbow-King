// BOSS 基类：阶段血量、受击、体素模型同步（WebGL 不可用时退回 Phaser 精灵）
export class BossBase {
  constructor(scene, opts) {
    this.scene = scene;
    this.id = opts.id;
    this.name = opts.name;
    this.color = opts.color;
    this.hpList = opts.hpList;
    this.phase = 1;
    this.maxPhase = opts.hpList.length;
    this.hp = opts.hpList[0];
    this.hpMax = this.hp;
    this.x = opts.x;
    this.y = opts.y;
    this.homeX = opts.x;
    this.homeY = opts.y;
    this.w = opts.w;
    this.h = opts.h;
    this.defeated = false;
    this.flashUntil = 0;
    this.spawnAt = performance.now();
    this.texture = opts.texture;

    this.useVoxel = !!scene.voxel && !scene.voxel.failed;
    if (this.useVoxel) {
      this.vx = scene.voxel.createBoss(this.id, this.x, this.y);
    } else {
      const src = scene.textures.get(this.texture).getSourceImage();
      this.sprite = scene.add.image(this.x, this.y, this.texture)
        .setDisplaySize(src.width * 4, src.height * 4)
        .setDepth(70 + this.y * 0.01);
      this._baseSX = this.sprite.scaleX;
      this._baseSY = this.sprite.scaleY;
    }
  }

  getHitBox() {
    return { x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }

  takeHit(dmg, now) {
    if (this.defeated) return;
    if (now < (this.invulnUntil || 0)) return;
    this.hp -= dmg;
    this.flashUntil = now + 100;
    this.vx?.hit();
    if (this.hp <= 0) {
      if (this.phase < this.maxPhase) this._nextPhase(now);
      else this._defeat(now);
    }
  }

  _nextPhase(now) {
    this.phase++;
    this.hpMax = this.hpList[this.phase - 1];
    this.hp = this.hpMax;
    this.onPhase(now);
    this.vx?.setPhase(this.phase);
    this.vx?.cast();
    this.scene.audio?.phaseChange();
    this.scene._shake?.(240, 0.009);
    this.scene.showBanner(`${this.name} · 第 ${this.phase} 阶段`, this.color);
  }

  _defeat(now) {
    this.defeated = true;
    if (this.useVoxel) this.vx?.setDefeated();
    else this.sprite?.setTint(0x555555);
    this.scene.onBossDefeated(this.id, this);
  }

  onPhase(now) {}

  update(dt, now, player) {}

  syncSprite(now) {
    if (this.useVoxel) {
      this.vx?.sync(this.x, this.y, {});
    } else if (this.sprite) {
      this.sprite.setPosition(this.x, this.y);
      this.sprite.setDepth(70 + this.y * 0.01);
      const breathe = 1 + Math.sin(now / 480) * 0.015;
      const k = (now < this.flashUntil ? 1.06 : 1) * breathe;
      this.sprite.setScale(this._baseSX * k, this._baseSY * k);
      if (now < this.flashUntil) this.sprite.setTint(0xffffff);
      else if (!this.defeated) this.sprite.clearTint();
    }
  }

  destroy() {
    if (this.useVoxel) {
      this.vx?.remove(false);
      this.vx = null;
    } else {
      this.sprite?.destroy();
      this.sprite = null;
    }
  }
}
