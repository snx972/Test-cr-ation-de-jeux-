/** Versioned save envelope. Each game owns its payload schema and migrations. */
export interface SaveEnvelope<TPayload> {
  readonly schemaVersion: number;
  readonly updatedAt: string;
  readonly payload: TPayload;
}

export interface SaveStore {
  read<TPayload>(gameId: string, slot: string): Promise<SaveEnvelope<TPayload> | null>;
  write<TPayload>(
    gameId: string,
    slot: string,
    save: SaveEnvelope<TPayload>,
  ): Promise<void>;
  remove(gameId: string, slot: string): Promise<void>;
}

export interface SaveMigration<TFrom = unknown, TTo = unknown> {
  readonly fromVersion: number;
  readonly toVersion: number;
  migrate(previous: TFrom): TTo;
}
