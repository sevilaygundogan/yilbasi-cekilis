import { Redis } from "@upstash/redis";
import type { KeyValueStore } from "./keyValueStore";

export function upstashKeyValueStore(url: string, token: string): KeyValueStore {
  const redis = new Redis({ url, token, automaticDeserialization: false });
  return {
    get: (key) => redis.get<string>(key),
    set: async (key, value, ttlSeconds) => {
      await redis.set(key, value, { ex: ttlSeconds });
    },
  };
}
