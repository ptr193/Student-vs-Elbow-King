// 子弹（玩家 / 敌人共用）：高精度像素弹体 + 发光拖尾
import Phaser from 'phaser';

const GLOW_TINT = {
  bullet_player: 0xffd43b,
  bullet_enemy: 0xff6b6b,
  bullet_ink: 0x9c6bff,
  bullet_boss: 0xff006e,
  bullet_paper: 0xf1f3f5,
  bullet_staple: 0xdee2e6,
  bullet_cross: 0xff6b6b,
};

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
    this._trailAt = 0;
    this._tint = GLOW_TINT[this.texture] ?? 0xffffff;

    const src = scene.textures.get(this.texture).getSourceImage();
    const sc = this.size / 24;
    const w = (src ? src.width : 16) * sc;
    const h = (src ? src.height : 16) * sc;
    // 发光底晕
    this.glow = scene.add.image(x, y, 'p_soft')
      .setDisplaySize(w * 2.4, h * 2.4)
      .setTint(GLOW_TINT[this.texture] ?? 0xffffff)
      .setAlpha(0.38)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(59);
    this.sprite = scene.add.image(x, y, this.texture)
      .setDisplaySize(w, h)
      .setDepth(60);
    if (this.rotateToDir) this.sprite.setRotation(Math.atan2(this.vy, this.vx));
  }

  update(dt, now) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.sprite.setPosition(this.x, this.y);
    this.glow.setPosition(this.x, this.y);
    // 弹体轻微脉动
    const p = 0.92 + 0.08 * Math.sin(now / 60 + this.born);
    this.glow.setAlpha(0.3 * p);
    // 弹幕拖尾残影
    if (now - this._trailAt > 55) {
      this._trailAt = now;
      const tr = this.scene.add.image(this.x, this.y, 'p_soft')
        .setDisplaySize(this.glow.displayWidth * 0.8, this.glow.displayHeight * 0.8)
        .setTint(this._tint)
        .setAlpha(0.42)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(58);
      this.scene.tweens.add({
        targets: tr, alpha: 0, scale: 0.3, duration: 170,
        onComplete: () => tr.destroy(),
      });
    }
    if (now - this.born > this.life) this.dead = true;
    if (this.x < -40 || this.x > 1320 || this.y < -40 || this.y > 760) this.dead = true;
  }

  destroy() {
    this.sprite?.destroy();
    this.glow?.destroy();
    this.sprite = null;
    this.glow = null;
  }
}
