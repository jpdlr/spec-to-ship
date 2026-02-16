import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { BranchPlanItem, OutputPaths, TaskGraph } from "./types.js";

const buildBranchPlanMarkdown = (plan: BranchPlanItem[]): string => {
  const lines = ["# Branch Plan", ""];

  for (const item of plan) {
    lines.push(`## ${item.branch}`);
    lines.push(`- Goal: ${item.goal}`);
    lines.push(`- Tasks: ${item.taskIds.join(", ")}`);
    lines.push("");
  }

  return lines.join("\n");
};

export const writeOutputs = (params: {
  outDir: string;
  taskGraph: TaskGraph;
  branchPlan: BranchPlanItem[];
  prChecklist: string;
  dashboardHtml: string;
}): OutputPaths => {
  const outDir = resolve(params.outDir);
  mkdirSync(outDir, { recursive: true });

  const taskGraphPath = join(outDir, "task-graph.json");
  const branchPlanPath = join(outDir, "branch-plan.md");
  const checklistPath = join(outDir, "pr-checklist.md");
  const dashboardPath = join(outDir, "progress-dashboard.html");

  writeFileSync(taskGraphPath, `${JSON.stringify(params.taskGraph, null, 2)}\n`, "utf8");
  writeFileSync(branchPlanPath, `${buildBranchPlanMarkdown(params.branchPlan)}\n`, "utf8");
  writeFileSync(checklistPath, `${params.prChecklist}\n`, "utf8");
  writeFileSync(dashboardPath, params.dashboardHtml, "utf8");

  return {
    taskGraphPath,
    branchPlanPath,
    checklistPath,
    dashboardPath
  };
};
