import type { GameDefinition } from "../shared/src";
import { coastalRushManifest } from "./coastal-rush/manifest";

const coastalRushDefinition: GameDefinition = {
  manifest: coastalRushManifest,
  async createSession(root, context) {
    const game = await import("./coastal-rush");
    return game.coastalRush.createSession(root, context);
  },
};

export const gameDefinitions: readonly GameDefinition[] = [coastalRushDefinition];
