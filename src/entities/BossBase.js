// BOSS 基类：阶段血量、受击、高精度像素画帧动画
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
    this._tex = this.texture;
    this._castUntil = 0;

    const src = scene.textures.get(this.texture).getSourceImage();
    this.sprite = scene.add.image(this.x, this.y, this.texture)
      .setDisplaySize(src.width, src.height)
      .setDepth(70 + this.y * 0.01);
    this._baseSX = this.sprite.scaleX;
    this._baseSY = this.sprite.scaleY;
  }

  getHitBox() {
    return { x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }

  takeHit(dmg, now) {
    if (this.defeated) return;
    if (now < (this.invulnUntil || 0)) return;
    this.hp -= dmg;
    this.flashUntil = now + 100;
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
    this._castUntil = now + 550;
    this.scene.audio?.phaseChange();
    this.scene._shake?.(240, 0.009);
    this.scene.showBanner(`${this.name} · 第 ${this.phase} 阶段`, this.color);
  }

  _defeat(now) {
    this.defeated = true;
    this.sprite?.setTint(0x555555);
    this.scene.onBossDefeated(this.id, this);
  }

  onPhase(now) {}

  update(dt, now, player) {}

  syncSprite(now) {
    if (!this.sprite) return;
    // 待机 2 帧循环（贴图带 _1 变体）
    const alt = this.texture + '_1';
    let key = this.texture;
    if (this.scene.textures.exists(alt) && Math.floor(now / 520) % 2 === 1) key = alt;
    if (key !== this._tex) {
      this._tex = key;
      this.sprite.setTexture(key);
      const src = this.scene.textures.get(key).getSourceImage();
      this.sprite.setDisplaySize(src.width, src.height);
      this._baseSX = this.sprite.scaleX;
      this._baseSY = this.sprite.scaleY;
    }
    this.sprite.setPosition(this.x, this.y);
    this.sprite.setDepth(70 + this.y * 0.01);
    // 呼吸缩放 + 受击 / 施法放大反馈
    const breathe = 1 + Math.sin(now / 480) * 0.018;
    const cast = now < this._castUntil ? 1.08 : 1;
    const k = (now < this.flashUntil ? 1.07 : 1) * breathe * cast;
    this.sprite.setScale(this._baseSX * k, this._baseSY * k);
    if (now < this.flashUntil) this.sprite.setTint(0xffffff);
    else if (!this.defeated) this.sprite.clearTint();
  }

  destroy() {
    this.sprite?.destroy();
    this.sprite = null;
  }
}
