import { readFileSync } from "node:fs";
import { parseSpec } from "./parser.js";
import { buildDashboardHtml } from "./dashboard.js";
import { buildBranchPlan, buildPrChecklist, buildTaskGraph } from "./planner.js";
import { writeOutputs } from "./output.js";
import type { OutputPaths, SpecToShipResult } from "./types.js";

export const generateFromMarkdown = (markdown: string, overrideProjectName?: string): SpecToShipResult => {
  const parsedSpec = parseSpec(markdown);
  if (overrideProjectName?.trim()) {
    parsedSpec.title = overrideProjectName.trim();
  }

  const taskGraph = buildTaskGraph(parsedSpec);
  const branchPlan = buildBranchPlan(taskGraph);
  const prChecklist = buildPrChecklist(taskGraph);
  const dashboardHtml = buildDashboardHtml(taskGraph);

  return {
    parsedSpec,
    taskGraph,
    branchPlan,
    prChecklist,
    dashboardHtml
  };
};

export const runSpecToShip = (params: {
  specPath: string;
  outDir: string;
  projectName?: string;
}): { result: SpecToShipResult; outputPaths: OutputPaths } => {
  const markdown = readFileSync(params.specPath, "utf8");
  const result = generateFromMarkdown(markdown, params.projectName);
  const outputPaths = writeOutputs({
    outDir: params.outDir,
    taskGraph: result.taskGraph,
    branchPlan: result.branchPlan,
    prChecklist: result.prChecklist,
    dashboardHtml: result.dashboardHtml
  });

  return {
    result,
    outputPaths
  };
};
