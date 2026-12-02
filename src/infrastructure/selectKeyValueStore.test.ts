import { describe, expect, it } from "vitest";
import { selectKeyValueStore } from "./selectKeyValueStore";
import { InMemoryKeyValueStore } from "./inMemoryKeyValueStore";

describe("selectKeyValueStore", () => {
  it("uses Upstash when Upstash credentials are present", () => {
    const choice = selectKeyValueStore({
      UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
      UPSTASH_REDIS_REST_TOKEN: "token",
    });
    expect(choice).not.toBeInstanceOf(InMemoryKeyValueStore);
  });

  it("accepts the KV_* names that the Vercel marketplace integration sets", () => {
    const choice = selectKeyValueStore({
      KV_REST_API_URL: "https://example.upstash.io",
      KV_REST_API_TOKEN: "token",
    });
    expect(choice).not.toBeInstanceOf(InMemoryKeyValueStore);
  });

  it("falls back to memory during local development", () => {
    expect(selectKeyValueStore({ NODE_ENV: "development" })).toBeInstanceOf(InMemoryKeyValueStore);
  });

  it("refuses to run in production without a database", () => {
    expect(() => selectKeyValueStore({ NODE_ENV: "production" })).toThrow(/UPSTASH_REDIS_REST_URL/);
  });
});
