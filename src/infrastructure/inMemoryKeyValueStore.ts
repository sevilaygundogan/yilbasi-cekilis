import type { KeyValueStore } from "./keyValueStore";

/** Used for local development without a database. Data lives only as long as the process. */
export class InMemoryKeyValueStore implements KeyValueStore {
  private readonly entries = new Map<string, { value: string; ttlSeconds: number }>();

  async get(key: string): Promise<string | null> {
    return this.entries.get(key)?.value ?? null;
  }

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    this.entries.set(key, { value, ttlSeconds });
  }

  expiryOf(key: string): number | undefined {
    return this.entries.get(key)?.ttlSeconds;
  }
}
