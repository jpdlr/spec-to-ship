import { describe, expect, it } from "vitest";
import { parseSpec } from "../src/parser.js";
import { buildBranchPlan, buildPrChecklist, buildTaskGraph } from "../src/planner.js";

describe("planner", () => {
  it("builds a task graph with dependency chaining", () => {
    const parsed = parseSpec(`# Platform\n\n## Build\n- Setup project\n- Add CI\n- Add tests`);
    const graph = buildTaskGraph(parsed);

    expect(graph.tasks).toHaveLength(3);
    expect(graph.tasks[1].dependsOn).toEqual(["T1"]);
    expect(graph.tasks[2].dependsOn).toEqual(["T2"]);
  });

  it("groups tasks into branch phases and emits checklist", () => {
    const parsed = parseSpec(`# Platform\n\n## Build\n- Setup project\n- Add CI\n- Add tests\n- Add docs`);
    const graph = buildTaskGraph(parsed);

    const branches = buildBranchPlan(graph);
    const checklist = buildPrChecklist(graph);

    expect(branches.length).toBeGreaterThan(1);
    expect(branches[0].branch).toContain("feat/platform-phase-1");
    expect(checklist).toContain("- [ ] T1 Setup project");
  });
});
