/** Public lifecycle contract implemented by each game adapter. */
export type GameOrientation = "portrait" | "landscape" | "any";

export interface GameManifest {
  /** Stable identifier: lowercase letters, digits and hyphens only. */
  readonly id: string;
  readonly title: string;
  readonly version: string;
  readonly orientation: GameOrientation;
  readonly minPlayers: number;
  readonly maxPlayers: number;
  readonly supportsOffline: boolean;
}

export interface GameContext {
  readonly platform: "web" | "android" | "ios";
  readonly reducedMotion: boolean;
  readonly locale: string;
}

export interface GameSession {
  pause(): void;
  resume(): void;
  dispose(): void;
}

export interface GameDefinition {
  readonly manifest: GameManifest;
  createSession(root: HTMLElement, context: GameContext): Promise<GameSession>;
}
