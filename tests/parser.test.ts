import { describe, expect, it } from "vitest";
import { parseSpec } from "../src/parser.js";

describe("parseSpec", () => {
  it("extracts title and section bullets", () => {
    const spec = parseSpec(`# Ship Search\n\n## Requirements\n- Add search endpoint\n- Add caching\n\n## UX\n- Add empty state`);

    expect(spec.title).toBe("Ship Search");
    expect(spec.sections).toHaveLength(2);
    expect(spec.sections[0].bullets).toEqual(["Add search endpoint", "Add caching"]);
  });

  it("falls back to sentence extraction when bullets are missing", () => {
    const spec = parseSpec(`# Tooling\n\n## Scope\nBuild parser. Add tests. Create docs.`);

    expect(spec.sections[0].bullets.length).toBeGreaterThan(0);
  });
});
