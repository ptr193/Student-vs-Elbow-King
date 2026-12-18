// 输入：键盘 + 鼠标 + 移动端双摇杆（支持多点触控：左手移动 + 右手瞄准射击同时进行）
import Phaser from 'phaser';
import { loadSettings } from './save.js';

const STICK_RADIUS = 64;
const DEAD_ZONE = 8;

export class InputController {
  constructor(scene) {
    this.scene = scene;
    this.moveX = 0;
    this.moveY = 0;
    this.stickAimX = 0;
    this.stickAimY = 0;
    this.aimMode = 'none';       // 'mouse' | 'stick' | 'none'
    this.aimPoint = { x: 640, y: 360 };
    this.mouseFiring = false;
    this.stickFiring = false;
    this.keyFiring = false;

    this._moveId = null;
    this._aimId = null;
    this._moveCenter = { x: 0, y: 0 };
    this._aimCenter = { x: 0, y: 0 };
    this._touchMode = false;
    this.joyScale = loadSettings().joystickSize || 1;

    // 摇杆视觉
    this.joyMove = { base: null, knob: null };
    this.joyAim = { base: null, knob: null };

    this._setupKeyboard();
    this._setupPointers();
  }

  _setupKeyboard() {
    const kb = this.scene.input.keyboard;
    if (!kb) return;
    this.keys = kb.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left2: Phaser.Input.Keyboard.KeyCodes.LEFT,
      right2: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      up2: Phaser.Input.Keyboard.KeyCodes.UP,
      down2: Phaser.Input.Keyboard.KeyCodes.DOWN,
      fire: Phaser.Input.Keyboard.KeyCodes.SPACE,
      fire2: Phaser.Input.Keyboard.KeyCodes.J,
    });
  }

  _setupPointers() {
    const input = this.scene.input;
    input.on('pointerdown', (p) => this._onDown(p));
    input.on('pointermove', (p) => this._onMove(p));
    input.on('pointerup', (p) => this._onUp(p));
    input.on('pointerupoutside', (p) => this._onUp(p));
    input.on('pointercancel', (p) => this._onUp(p));
  }

  _isTouch(p) {
    return p.wasTouch === true || p.event?.pointerType === 'touch' || p.event?.pointerType === 'pen';
  }

  _onDown(p) {
    // 忽略 HUD 按钮区域（暂停按钮 / 道具栏）
    if (p.y < 100 && p.x > 1200) return;
    if (p.y > 620 && p.x > 1040) return;

    if (this._isTouch(p)) {
      this._touchMode = true;
      if (p.x < 640) {
        if (this._moveId === null) {
          this._moveId = p.id;
          this._moveCenter = { x: p.x, y: p.y };
          this._showJoystick('move', p.x, p.y);
        }
      } else {
        if (this._aimId === null) {
          this._aimId = p.id;
          this._aimCenter = { x: p.x, y: p.y };
          this.stickFiring = true;
          this._showJoystick('aim', p.x, p.y);
        }
      }
    } else {
      // 鼠标：瞄准指针，按下开火
      this.aimMode = 'mouse';
      this.aimPoint = { x: p.x, y: p.y };
      if (p.leftButtonDown()) this.mouseFiring = true;
    }
  }

  _onMove(p) {
    if (this._isTouch(p)) {
      if (p.id === this._moveId) {
        this._updateStick('move', p.x, p.y);
      } else if (p.id === this._aimId) {
        this._updateStick('aim', p.x, p.y);
      }
    } else if (this.aimMode === 'mouse') {
      this.aimPoint = { x: p.x, y: p.y };
    }
  }

  _onUp(p) {
    if (p.id === this._moveId) {
      this._moveId = null;
      this.moveX = 0;
      this.moveY = 0;
      this._hideJoystick('move');
    } else if (p.id === this._aimId) {
      this._aimId = null;
      this.stickAimX = 0;
      this.stickAimY = 0;
      this.stickFiring = false;
      if (this.aimMode === 'stick') this.aimMode = 'none';
      this._hideJoystick('aim');
    } else if (!this._isTouch(p)) {
      this.mouseFiring = false;
    }
  }

  _updateStick(kind, px, py) {
    const center = kind === 'move' ? this._moveCenter : this._aimCenter;
    let dx = px - center.x;
    let dy = py - center.y;
    const len = Math.hypot(dx, dy);
    const R = STICK_RADIUS * this.joyScale;
    if (len > R) {
      dx = dx / len * R;
      dy = dy / len * R;
    }
    const nx = dx / R;
    const ny = dy / R;
    if (kind === 'move') {
      if (len < DEAD_ZONE) { this.moveX = 0; this.moveY = 0; }
      else { this.moveX = nx; this.moveY = ny; }
    } else {
      if (len < DEAD_ZONE) { this.stickAimX = 0; this.stickAimY = 0; }
      else { this.stickAimX = nx; this.stickAimY = ny; this.aimMode = 'stick'; }
    }
    const joy = kind === 'move' ? this.joyMove : this.joyAim;
    if (joy.knob) joy.knob.setPosition(center.x + dx, center.y + dy);
  }

  _showJoystick(kind, x, y) {
    const joy = kind === 'move' ? this.joyMove : this.joyAim;
    if (!joy.base) {
      joy.base = this.scene.add.image(x, y, 'joy_base').setDisplaySize(140 * this.joyScale, 140 * this.joyScale).setDepth(80).setAlpha(0.75);
      joy.knob = this.scene.add.image(x, y, 'joy_knob').setDisplaySize(56 * this.joyScale, 56 * this.joyScale).setDepth(81).setAlpha(0.9);
    } else {
      joy.base.setPosition(x, y).setVisible(true);
      joy.knob.setPosition(x, y).setVisible(true);
    }
  }

  _hideJoystick(kind) {
    const joy = kind === 'move' ? this.joyMove : this.joyAim;
    if (joy.base) joy.base.setVisible(false);
    if (joy.knob) joy.knob.setVisible(false);
  }

  // 每帧读取键盘
  update() {
    let kx = 0, ky = 0;
    if (this.keys) {
      const k = this.keys;
      if (k.left.isDown || k.left2.isDown) kx -= 1;
      if (k.right.isDown || k.right2.isDown) kx += 1;
      if (k.up.isDown || k.up2.isDown) ky -= 1;
      if (k.down.isDown || k.down2.isDown) ky += 1;
      this.keyFiring = k.fire.isDown || k.fire2.isDown;
    }
    // 键盘输入优先（若没有摇杆输入）
    if (kx !== 0 || ky !== 0) {
      const len = Math.hypot(kx, ky) || 1;
      this.moveX = kx / len;
      this.moveY = ky / len;
    } else if (this._moveId === null) {
      this.moveX = 0;
      this.moveY = 0;
    }
  }

  getMove() {
    return { x: this.moveX, y: this.moveY };
  }

  isFiring() {
    return this.mouseFiring || this.stickFiring || this.keyFiring;
  }

  // 返回瞄准方向单位向量；没有手动瞄准时返回 null（由场景自动瞄准最近敌人）
  getAimDir(playerX, playerY) {
    if (this.aimMode === 'mouse') {
      const dx = this.aimPoint.x - playerX;
      const dy = this.aimPoint.y - playerY;
      const len = Math.hypot(dx, dy);
      if (len > 1) return { x: dx / len, y: dy / len };
      return null;
    }
    if (this.aimMode === 'stick' && (this.stickAimX !== 0 || this.stickAimY !== 0)) {
      const len = Math.hypot(this.stickAimX, this.stickAimY) || 1;
      return { x: this.stickAimX / len, y: this.stickAimY / len };
    }
    return null;
  }

  destroy() {
    const input = this.scene.input;
    input.off('pointerdown');
    input.off('pointermove');
    input.off('pointerup');
    input.off('pointerupoutside');
    input.off('pointercancel');
    ['move', 'aim'].forEach(k => {
      const joy = k === 'move' ? this.joyMove : this.joyAim;
      joy.base?.destroy();
      joy.knob?.destroy();
    });
  }
}
