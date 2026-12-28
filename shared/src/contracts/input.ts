export type GameAction =
  | "move-left"
  | "move-right"
  | "move-up"
  | "move-down"
  | "primary"
  | "secondary"
  | "pause";

export interface InputSnapshot {
  readonly pressed: ReadonlySet<GameAction>;
  readonly justPressed: ReadonlySet<GameAction>;
  readonly justReleased: ReadonlySet<GameAction>;
}

export interface InputProvider {
  /** Read the current frame's normalized actions. */
  read(): InputSnapshot;
  /** Release listeners and native resources. Safe to call once. */
  dispose(): void;
}
