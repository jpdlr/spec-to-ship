export interface SpecSection {
  title: string;
  bullets: string[];
  body: string[];
}

export interface ParsedSpec {
  title: string;
  sections: SpecSection[];
}

export type TaskStatus = "todo" | "in_progress" | "done";

export interface TaskNode {
  id: string;
  title: string;
  description: string;
  section: string;
  dependsOn: string[];
  status: TaskStatus;
}

export interface TaskGraph {
  project: string;
  generatedAt: string;
  tasks: TaskNode[];
}

export interface BranchPlanItem {
  branch: string;
  taskIds: string[];
  goal: string;
}

export interface SpecToShipResult {
  parsedSpec: ParsedSpec;
  taskGraph: TaskGraph;
  branchPlan: BranchPlanItem[];
  prChecklist: string;
  dashboardHtml: string;
}

export interface OutputPaths {
  taskGraphPath: string;
  branchPlanPath: string;
  checklistPath: string;
  dashboardPath: string;
}
