import { InMemoryKeyValueStore } from "./inMemoryKeyValueStore";
import type { KeyValueStore } from "./keyValueStore";
import { upstashKeyValueStore } from "./upstashKeyValueStore";

type Environment = Record<string, string | undefined>;

export function selectKeyValueStore(env: Environment): KeyValueStore {
  const url = env.UPSTASH_REDIS_REST_URL ?? env.KV_REST_API_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN ?? env.KV_REST_API_TOKEN;

  if (url && token) return upstashKeyValueStore(url, token);

  if (env.NODE_ENV === "production") {
    throw new Error(
      "Veritabanı ayarlı değil: UPSTASH_REDIS_REST_URL ve UPSTASH_REDIS_REST_TOKEN (veya KV_REST_API_URL / KV_REST_API_TOKEN) gerekli.",
    );
  }
  return new InMemoryKeyValueStore();
}
