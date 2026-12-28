import type { GameDefinition, GameOrientation } from "../contracts/game";

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ORIENTATIONS: readonly GameOrientation[] = ["portrait", "landscape", "any"];

export class GameRegistry {
  private readonly games = new Map<string, GameDefinition>();

  register(definition: GameDefinition): void {
    if (!definition || typeof definition !== "object" || !definition.manifest) {
      throw new Error("Définition de jeu invalide.");
    }

    const { manifest } = definition;
    if (typeof manifest.id !== "string" || !ID_PATTERN.test(manifest.id)) {
      throw new Error("Identifiant de jeu invalide : seuls les minuscules, chiffres et tirets sont autorisés.");
    }
    if (
      typeof manifest.title !== "string" ||
      !manifest.title.trim() ||
      typeof manifest.version !== "string" ||
      !manifest.version.trim()
    ) {
      throw new Error(`Métadonnées incomplètes pour ${manifest.id}.`);
    }
    if (!ORIENTATIONS.includes(manifest.orientation)) {
      throw new Error(`Orientation invalide pour ${manifest.id}.`);
    }
    if (
      !Number.isSafeInteger(manifest.minPlayers) ||
      !Number.isSafeInteger(manifest.maxPlayers) ||
      manifest.minPlayers < 1 ||
      manifest.maxPlayers < manifest.minPlayers
    ) {
      throw new Error(`Nombre de joueurs invalide pour ${manifest.id}.`);
    }
    if (typeof manifest.supportsOffline !== "boolean") {
      throw new Error(`La capacité hors ligne doit être précisée pour ${manifest.id}.`);
    }
    if (typeof definition.createSession !== "function") {
      throw new Error(`Point d'entrée de session manquant pour ${manifest.id}.`);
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
