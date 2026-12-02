import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC = path.resolve(__dirname);

function importsOf(layer: string): { file: string; specifier: string }[] {
  const dir = path.join(SRC, layer);
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file) && !file.includes(".test."))
    .flatMap((file) =>
      [...readFileSync(path.join(dir, file), "utf8").matchAll(/from\s+["']([^"']+)["']/g)].map(
        (match) => ({ file: `${layer}/${file}`, specifier: match[1] }),
      ),
    );
}

const violations = (layer: string, allowed: (specifier: string) => boolean) =>
  importsOf(layer).filter(({ specifier }) => !allowed(specifier));

describe("dependency rule", () => {
  it("keeps the domain free of frameworks, I/O and outer layers", () => {
    expect(violations("domain", (s) => s.startsWith("./"))).toEqual([]);
  });

  it("lets use cases depend only on the domain", () => {
    expect(violations("application", (s) => s.startsWith("./") || s.startsWith("@/domain/"))).toEqual(
      [],
    );
  });

  it("keeps interface adapters independent of frameworks and infrastructure", () => {
    expect(
      violations(
        "adapters",
        (s) => s.startsWith("./") || s.startsWith("@/domain/") || s.startsWith("@/application/"),
      ),
    ).toEqual([]);
  });
});
