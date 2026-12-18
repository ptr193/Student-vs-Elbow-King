import { BossBase } from './BossBase.js';
import poems from '../data/poems.json';
import { BOSS_INFO, W, H } from '../core/constants.js';

// 小 BOSS：读卡机（噪音减速 + 抓取抽查）
export class BossReader extends BossBase {
  constructor(scene, x, y) {
    super(scene, {
      id: 'reader', name: '读卡机', color: BOSS_INFO.reader.color,
      hpList: BOSS_INFO.reader.hp, x, y, w: 110, h: 110, texture: 'boss_reader',
    });
    this.nextNoiseAt = performance.now() + 2500;
    this.nextGrabAt = performance.now() + 4000;
    this.grab = null;
    this.stunUntil = 0;
    this.usedPoems = new Set();
    this.gfx = scene.add.graphics().setDepth(35);
  }

  onPhase() {
    this.nextNoiseAt = performance.now() + 1800;
    this.nextGrabAt = performance.now() + 2800;
  }

  update(dt, now, player) {
    this.gfx.clear();
    if (this.defeated) return;

    // 抽查进行中：BOSS 不动，等待玩家答题
    if (this.scene.quiz) return;

    if (now < this.stunUntil) {
      // 硬直输出窗口
      this.gfx.lineStyle(3, 0x51cf66, 0.6);
      this.gfx.strokeCircle(this.x, this.y, this.w * 0.75 + Math.sin(now / 120) * 4);
      return;
    }

    // 横移
    const amp = this.phase === 1 ? 50 : 130;
    const spd = this.phase === 1 ? 2200 : 1100;
    this.x = this.homeX + Math.sin(now / spd) * amp;

    // 噪音攻击
    if (now >= this.nextNoiseAt) {
      const dur = this.phase === 1 ? 3000 : 5000;
      const cd = this.phase === 1 ? 8000 : 5000;
      this.nextNoiseAt = now + cd;
      player.slowUntil = Math.max(player.slowUntil, now + dur);
      this.scene.noiseUntil = now + dur;
      this.scene.audio?.readerNoise();
      this.scene.showBanner('读卡签到：噪音干扰（移动减速）', '#868e96');
    }

    // 抓取抽查
    if (now >= this.nextGrabAt && !this.grab) {
      const cd = this.phase === 1 ? 10000 : 6000;
      this.nextGrabAt = now + cd;
      this.grab = {
        tx: player.x, ty: player.y,
        startAt: now, resolveAt: now + 700,
      };
      this.scene.audio?.grab();
      this.scene.showBanner('扫描臂伸出——快离开标记位置！', '#ffd43b');
    }

    if (this.grab) {
      const g = this.grab;
      const t = Math.min(1, (now - g.startAt) / (g.resolveAt - g.startAt));
      // 预警圈
      this.gfx.lineStyle(3, 0xffd43b, 0.9);
      this.gfx.strokeCircle(g.tx, g.ty, 70);
      this.gfx.fillStyle(0xffd43b, 0.12);
      this.gfx.fillCircle(g.tx, g.ty, 70);
      // 手臂
      this.gfx.lineStyle(10, 0x868e96, 0.95);
      this.gfx.beginPath();
      this.gfx.moveTo(this.x, this.y);
      this.gfx.lineTo(this.x + (g.tx - this.x) * t, this.y + (g.ty - this.y) * t);
      this.gfx.strokePath();
      this.gfx.fillStyle(0x495057, 1);
      this.gfx.fillCircle(this.x + (g.tx - this.x) * t, this.y + (g.ty - this.y) * t, 12);

      if (now >= g.resolveAt) {
        const d = Math.hypot(player.x - g.tx, player.y - g.ty);
        this.grab = null;
        if (d < 80) {
          this._startQuiz(now);
        } else {
          this.stunUntil = now + 2000;
          this.scene.showBanner('抓取落空！输出窗口', '#51cf66');
        }
      }
    }
  }

  _startQuiz(now) {
    const pool = poems.filter(p => !this.usedPoems.has(p.upper) && (this.phase === 1 ? p.common : true));
    const list = pool.length ? pool : poems;
    const poem = list[Math.floor(Math.random() * list.length)];
    this.usedPoems.add(poem.upper);
    const options = [...poem.options];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    const answerIndex = options.indexOf(poem.answer);
    this.scene.startQuiz(this, {
      upper: poem.upper,
      options,
      answerIndex,
      deadline: now + 8000,
      result: null,
      resultUntil: 0,
    });
  }

  answerQuiz(correct, now) {
    const q = this.scene.quiz;
    if (!q || q.result) return;
    q.result = correct ? 'correct' : 'wrong';
    q.resultUntil = now + 1500;
    if (correct) {
      this.scene.audio?.quizCorrect();
      this.stunUntil = now + 3000;
      this.scene.player.stunUntil = 0;
      this.scene.showBanner('答对了！挣脱抓取', '#51cf66');
      this.scene.recordPoem?.();
    } else {
      this.scene.audio?.quizWrong();
      this.scene.player.stunUntil = 0;
      const died = this.scene.player.takeDamage(now, Math.max(1, Math.ceil(this.scene.player.maxHp / 2)));
      this.scene.showBanner('答错了！扣除半管血', '#fa5252');
      if (died) this.scene.onPlayerDeath();
    }
  }

  takeHit(dmg, now) {
    if (this.defeated || this.scene.quiz) return;
    super.takeHit(dmg, now);
  }

  destroy() {
    super.destroy();
    this.gfx?.destroy();
  }
}
