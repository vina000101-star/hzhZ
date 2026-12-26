export interface MoveInput { x: number; y: number; running: boolean; }
export class InputManager {
  private keys = new Set<string>();
  private touchX = 0;
  private touchY = 0;
  private touchRun = false;
  constructor() {
    window.addEventListener('keydown', e => { this.keys.add(e.code); if (['Space','ArrowUp','ArrowDown'].includes(e.code)) e.preventDefault(); });
    window.addEventListener('keyup', e => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
  }
  setRun(active: boolean): void { this.touchRun = active; }
  setTouchMove(x: number, y: number): void { this.touchX = x; this.touchY = y; }
  update(): MoveInput {
    const x = (this.keys.has('KeyD') ? 1 : 0) - (this.keys.has('KeyA') ? 1 : 0) + this.touchX;
    const y = (this.keys.has('KeyW') ? 1 : 0) - (this.keys.has('KeyS') ? 1 : 0) + this.touchY;
    const length = Math.hypot(x, y);
    return { x: length > 1 ? x / length : x, y: length > 1 ? y / length : y,
      running: this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.touchRun };
  }
}