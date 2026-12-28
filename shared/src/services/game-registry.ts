import type { GameDefinition } from "../contracts/game";

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class GameRegistry {
  private readonly games = new Map<string, GameDefinition>();

  register(definition: GameDefinition): void {
    const { manifest } = definition;
    if (!ID_PATTERN.test(manifest.id)) {
      throw new Error(`Identifiant de jeu invalide : ${manifest.id}`);
    }
    if (!manifest.title.trim() || !manifest.version.trim()) {
      throw new Error(`Métadonnées incomplètes pour ${manifest.id}.`);
    }
    if (
      !Number.isInteger(manifest.minPlayers) ||
      !Number.isInteger(manifest.maxPlayers) ||
      manifest.minPlayers < 1 ||
      manifest.maxPlayers < manifest.minPlayers
    ) {
      throw new Error(`Nombre de joueurs invalide pour ${manifest.id}.`);
    }
    if (this.games.has(manifest.id)) {
      throw new Error(`Le jeu "${manifest.id}" est déjà enregistré.`);
    }
    this.games.set(manifest.id, definition);
  }

  get(gameId: string): GameDefinition | undefined {
    return this.games.get(gameId);
  }

  list(): readonly GameDefinition[] {
    return [...this.games.values()].sort((a, b) =>
      a.manifest.title.localeCompare(b.manifest.title),
    );
  }
}
