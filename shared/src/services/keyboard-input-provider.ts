import type { GameAction, InputProvider, InputSnapshot } from "../contracts/input";

const DEFAULT_KEYS: Readonly<Record<string, GameAction>> = {
  ArrowLeft: "move-left",
  KeyA: "move-left",
  ArrowRight: "move-right",
  KeyD: "move-right",
  ArrowUp: "move-up",
  KeyW: "move-up",
  ArrowDown: "move-down",
  KeyS: "move-down",
  Space: "primary",
  Enter: "primary",
  ShiftLeft: "secondary",
  ShiftRight: "secondary",
  Escape: "pause",
  KeyP: "pause",
};

/**
 * Keyboard adapter for browser previews and desktop playtesting.
 * It tracks transitions between read() calls and releases held actions
 * when the page loses focus or the adapter is disposed.
 */
export class KeyboardInputProvider implements InputProvider {
  private readonly held = new Set<GameAction>();
  private readonly pressed = new Set<GameAction>();
  private readonly released = new Set<GameAction>();
  private disposed = false;

  constructor(
    private readonly target: Window = window,
    private readonly keyMap: Readonly<Record<string, GameAction>> = DEFAULT_KEYS,
  ) {
    target.addEventListener("keydown", this.onKeyDown);
    target.addEventListener("keyup", this.onKeyUp);
    target.addEventListener("blur", this.releaseAll);
    target.document.addEventListener("visibilitychange", this.onVisibilityChange);
  }

  read(): InputSnapshot {
    this.assertActive();
    const snapshot: InputSnapshot = {
      pressed: new Set(this.held),
      justPressed: new Set(this.pressed),
      justReleased: new Set(this.released),
    };
    this.pressed.clear();
    this.released.clear();
    return snapshot;
  }

  dispose(): void {
    if (this.disposed) return;
    this.target.removeEventListener("keydown", this.onKeyDown);
    this.target.removeEventListener("keyup", this.onKeyUp);
    this.target.removeEventListener("blur", this.releaseAll);
    this.target.document.removeEventListener("visibilitychange", this.onVisibilityChange);
    this.releaseAll();
    this.disposed = true;
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    const action = this.keyMap[event.code];
    if (!action) return;
    event.preventDefault();
    if (event.repeat || this.held.has(action)) return;
    this.held.add(action);
    this.pressed.add(action);
    this.released.delete(action);
  };

  private readonly onKeyUp = (event: KeyboardEvent): void => {
    const action = this.keyMap[event.code];
    if (!action || !this.held.delete(action)) return;
    this.released.add(action);
    this.pressed.delete(action);
  };

  private readonly onVisibilityChange = (): void => {
    if (this.target.document.visibilityState !== "visible") this.releaseAll();
  };

  private readonly releaseAll = (): void => {
    for (const action of this.held) this.released.add(action);
    this.held.clear();
    this.pressed.clear();
  };

  private assertActive(): void {
    if (this.disposed) throw new Error("Le fournisseur d'entrées est déjà libéré.");
  }
}
