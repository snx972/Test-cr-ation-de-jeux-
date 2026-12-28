import type { GameAction, InputProvider, InputSnapshot } from "../contracts/input";

const GAME_ACTIONS = new Set<GameAction>([
  "move-left",
  "move-right",
  "move-up",
  "move-down",
  "primary",
  "secondary",
  "pause",
]);

interface ActivePointer {
  readonly action: GameAction;
  readonly control: HTMLElement;
}

/** Pointer/touch adapter for controls rendered inside a game's root element. */
export class TouchInputProvider implements InputProvider {
  private readonly pointers = new Map<number, ActivePointer>();
  private readonly pressed = new Set<GameAction>();
  private readonly released = new Set<GameAction>();
  private disposed = false;

  constructor(private readonly root: HTMLElement) {
    root.addEventListener("pointerdown", this.onPointerDown, { passive: false });
    root.addEventListener("pointerup", this.onPointerEnd);
    root.addEventListener("pointercancel", this.onPointerEnd);
    root.addEventListener("lostpointercapture", this.onPointerEnd);
  }

  read(): InputSnapshot {
    this.assertActive();
    const snapshot: InputSnapshot = {
      pressed: new Set([...this.pointers.values()].map(({ action }) => action)),
      justPressed: new Set(this.pressed),
      justReleased: new Set(this.released),
    };
    this.pressed.clear();
    this.released.clear();
    return snapshot;
  }

  dispose(): void {
    if (this.disposed) return;
    this.root.removeEventListener("pointerdown", this.onPointerDown);
    this.root.removeEventListener("pointerup", this.onPointerEnd);
    this.root.removeEventListener("pointercancel", this.onPointerEnd);
    this.root.removeEventListener("lostpointercapture", this.onPointerEnd);
    this.releaseAll();
    this.disposed = true;
  }

  private readonly onPointerDown = (event: PointerEvent): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const control = target.closest<HTMLElement>("[data-game-action]");
    if (!control || !this.root.contains(control)) return;

    const action = control.dataset.gameAction as GameAction | undefined;
    if (!action || !GAME_ACTIONS.has(action) || this.pointers.has(event.pointerId)) return;

    event.preventDefault();
    const wasHeld = this.isActionHeld(action);
    this.pointers.set(event.pointerId, { action, control });
    if (!wasHeld) {
      this.pressed.add(action);
      this.released.delete(action);
    }
    try {
      control.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture may be unavailable in embedded or synthetic test contexts.
    }
  };

  private readonly onPointerEnd = (event: PointerEvent): void => {
    const pointer = this.pointers.get(event.pointerId);
    if (!pointer) return;
    this.pointers.delete(event.pointerId);
    if (!this.isActionHeld(pointer.action)) {
      this.released.add(pointer.action);
      this.pressed.delete(pointer.action);
    }
  };

  private releaseAll(): void {
    for (const [pointerId, pointer] of this.pointers) {
      this.released.add(pointer.action);
      try {
        if (pointer.control.hasPointerCapture(pointerId)) {
          pointer.control.releasePointerCapture(pointerId);
        }
      } catch {
        // The browser may already have released capture during teardown.
      }
    }
    this.pointers.clear();
    this.pressed.clear();
  }

  private isActionHeld(action: GameAction): boolean {
    return [...this.pointers.values()].some((pointer) => pointer.action === action);
  }

  private assertActive(): void {
    if (this.disposed) throw new Error("Le fournisseur tactile est déjà libéré.");
  }
}
