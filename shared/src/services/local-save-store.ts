import type { SaveEnvelope, SaveStore } from "../contracts/storage";

const KEY_PREFIX = "game-studio:save:";
const GAME_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function storageKey(gameId: string, slot: string): string {
  if (!GAME_ID_PATTERN.test(gameId)) {
    throw new Error("Identifiant de jeu invalide.");
  }
  if (typeof slot !== "string" || !slot.trim() || slot.length > 80) {
    throw new Error("Emplacement de sauvegarde invalide.");
  }
  return `${KEY_PREFIX}${gameId}:${encodeURIComponent(slot)}`;
}

function isValidTimestamp(value: string): boolean {
  return value.trim().length > 0 && Number.isFinite(Date.parse(value));
}

/** Browser-local save adapter. Access is lazy so importing it is SSR-safe. */
export class LocalSaveStore implements SaveStore {
  async read<TPayload>(gameId: string, slot: string): Promise<SaveEnvelope<TPayload> | null> {
    const raw = this.getStorage().getItem(storageKey(gameId, slot));
    if (raw === null) return null;

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new Error("La sauvegarde locale est illisible.");
    }

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("schemaVersion" in parsed) ||
      !Number.isSafeInteger(parsed.schemaVersion) ||
      (parsed.schemaVersion as number) < 1 ||
      !("updatedAt" in parsed) ||
      typeof parsed.updatedAt !== "string" ||
      !isValidTimestamp(parsed.updatedAt) ||
      !("payload" in parsed)
    ) {
      throw new Error("Le format de sauvegarde est invalide.");
    }
    return parsed as SaveEnvelope<TPayload>;
  }

  async write<TPayload>(
    gameId: string,
    slot: string,
    save: SaveEnvelope<TPayload>,
  ): Promise<void> {
    if (
      !Number.isSafeInteger(save.schemaVersion) ||
      save.schemaVersion < 1 ||
      typeof save.updatedAt !== "string" ||
      !isValidTimestamp(save.updatedAt) ||
      save.payload === undefined
    ) {
      throw new Error("Enveloppe de sauvegarde invalide.");
    }
    const serialized = JSON.stringify(save);
    if (serialized === undefined) throw new Error("Sauvegarde non sérialisable.");
    this.getStorage().setItem(storageKey(gameId, slot), serialized);
  }

  async remove(gameId: string, slot: string): Promise<void> {
    this.getStorage().removeItem(storageKey(gameId, slot));
  }

  private getStorage(): Storage {
    if (typeof globalThis.localStorage === "undefined") {
      throw new Error("Le stockage local n'est pas disponible sur cette plateforme.");
    }
    return globalThis.localStorage;
  }
}
