import type { GameAction, InputProvider, InputSnapshot } from "../contracts/input";

const DEFAULT_KEYS: Readonly<Record<string, GameAction>> = {
  ArrowLeft: "move-left",
  KeyA: "move-left",
  KeyQ: "move-left",
  ArrowRight: "move-right",
  KeyD: "move-right",
  ArrowUp: "move-up",
  KeyW: "move-up",
  KeyZ: "move-up",
  ArrowDown: "move-down",
  KeyS: "move-down",
  Space: "primary",
  Enter: "primary",
  ShiftLeft: "secondary",
  ShiftRight: "secondary",
  Escape: "pause",
  KeyP: "pause",
};

/** Browser keyboard adapter with normalized actions and transition snapshots. */
export class KeyboardInputProvider implements InputProvider {
  private readonly heldKeys = new Map<string, GameAction>();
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
      pressed: new Set(this.heldKeys.values()),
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
    if (event.repeat || this.heldKeys.has(event.code)) return;
    const wasHeld = this.isActionHeld(action);
    this.heldKeys.set(event.code, action);
    if (!wasHeld) {
      this.pressed.add(action);
      this.released.delete(action);
    }
  };

  private readonly onKeyUp = (event: KeyboardEvent): void => {
    const action = this.heldKeys.get(event.code);
    if (!action) return;
    this.heldKeys.delete(event.code);
    if (!this.isActionHeld(action)) {
      this.released.add(action);
      this.pressed.delete(action);
    }
  };

  private readonly onVisibilityChange = (): void => {
    if (this.target.document.visibilityState !== "visible") this.releaseAll();
  };

  private readonly releaseAll = (): void => {
    for (const action of new Set(this.heldKeys.values())) this.released.add(action);
    this.heldKeys.clear();
    this.pressed.clear();
  };

  private isActionHeld(action: GameAction): boolean {
    return [...this.heldKeys.values()].includes(action);
  }

  private assertActive(): void {
    if (this.disposed) throw new Error("Le fournisseur d'entrées est déjà libéré.");
  }
}
