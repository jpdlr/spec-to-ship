import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, describe, expect, it } from "vitest";
import { runSpecToShip } from "../src/pipeline.js";

const tempDirs: string[] = [];

const createTempDir = (): string => {
  const dir = mkdtempSync(join(tmpdir(), "spec-to-ship-test-"));
  tempDirs.push(dir);
  return dir;
};

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe("runSpecToShip", () => {
  it("generates all requested artifacts", () => {
    const dir = createTempDir();
    const specPath = join(dir, "spec.md");
    const outDir = join(dir, "output");

    writeFileSync(
      specPath,
      `# Agentic Planner

## Scope
- Build parser
- Build planner

## Delivery
- Add tests`,
      "utf8"
    );

    const output = runSpecToShip({ specPath, outDir, projectName: "Agentic Planner" });

    expect(output.result.taskGraph.tasks).toHaveLength(3);
    expect(readFileSync(output.outputPaths.taskGraphPath, "utf8")).toContain("Agentic Planner");
    expect(readFileSync(output.outputPaths.branchPlanPath, "utf8")).toContain("# Branch Plan");
    expect(readFileSync(output.outputPaths.checklistPath, "utf8")).toContain("# PR Checklist");
    expect(readFileSync(output.outputPaths.dashboardPath, "utf8")).toContain("Progress Dashboard");
  });
});
