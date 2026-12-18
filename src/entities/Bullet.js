// 子弹（玩家 / 敌人共用，高精度像素弹幕）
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
    this.slowMs = opts.slowMs || 0;     // 命中玩家后的减速时长
    this.stunMs = opts.stunMs || 0;     // 命中玩家后的定身时长
    this.homing = !!opts.homing;        // 追踪弹
    this.dead = false;

    const src = scene.textures.get(this.texture)?.getSourceImage();
    const aspect = src ? src.height / src.width : 1;
    this.sprite = scene.add.image(x, y, this.texture)
      .setDisplaySize(this.size, this.size * aspect)
      .setDepth(60);
    if (this.rotateToDir) this.sprite.setRotation(Math.atan2(this.vy, this.vx));
  }

  update(dt, now) {
    // 追踪：缓慢转向最近的敌人 / BOSS
    if (this.homing && this.owner === 'player') {
      let best = null, bestD = 420;
      for (const e of this.scene.enemies) {
        if (e.dead) continue;
        const d = Math.hypot(e.x - this.x, e.y - this.y);
        if (d < bestD) { bestD = d; best = e; }
      }
      if (!best && this.scene.boss && !this.scene.boss.defeated) {
        const d = Math.hypot(this.scene.boss.x - this.x, this.scene.boss.y - this.y);
        if (d < 620) best = this.scene.boss;
      }
      if (best) {
        const ang = Math.atan2(best.y - this.y, best.x - this.x);
        const cur = Math.atan2(this.vy, this.vx);
        let diff = ang - cur;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const turn = Math.max(-4 * dt, Math.min(4 * dt, diff));
        const na = cur + turn;
        this.vx = Math.cos(na) * this.speed;
        this.vy = Math.sin(na) * this.speed;
      }
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.sprite?.setPosition(this.x, this.y);
    if (this.rotateToDir) this.sprite?.setRotation(Math.atan2(this.vy, this.vx));
    if (this.homing) this.sprite?.setRotation(Math.atan2(this.vy, this.vx));
    if (now - this.born > this.life) this.dead = true;
    if (this.x < -40 || this.x > 1320 || this.y < -40 || this.y > 760) this.dead = true;
  }

  destroy() {
    this.sprite?.destroy();
    this.sprite = null;
  }
}
