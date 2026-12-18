// 子弹（玩家 / 敌人共用）
export class Bullet {
  constructor(scene, x, y, dx, dy, opts = {}) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.speed = opts.speed || 760;
    const len = Math.hypot(dx, dy) || 1;
    this.vx = (dx / len) * this.speed;
    this.vy = (dy / len) * this.speed;
    this.r = opts.r || 8;
    this.damage = opts.damage || 1;
    this.pierce = opts.pierce || 0;
    this.life = opts.life || 2600;
    this.born = performance.now();
    this.special = opts.special || null;
    this.owner = opts.owner || 'enemy';
    this.texture = opts.texture || 'bullet_enemy';
    this.size = opts.size || 24;
    this.rotateToDir = !!opts.rotateToDir;
    this.dead = false;

    const src = scene.textures.get(this.texture).getSourceImage();
    const aspect = src ? src.height / src.width : 1;
    this.sprite = scene.add.image(x, y, this.texture)
      .setDisplaySize(this.size, this.size * aspect)
      .setDepth(60);
    if (this.rotateToDir) this.sprite.setRotation(Math.atan2(this.vy, this.vx));
  }

  update(dt, now) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.sprite.setPosition(this.x, this.y);
    if (now - this.born > this.life) this.dead = true;
    if (this.x < -40 || this.x > 1320 || this.y < -40 || this.y > 760) this.dead = true;
  }

  destroy() {
    if (this.sprite) { this.sprite.destroy(); this.sprite = null; }
  }
}
