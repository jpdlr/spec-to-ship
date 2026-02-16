import type { BranchPlanItem, ParsedSpec, TaskGraph, TaskNode } from "./types.js";

const toSlug = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40) || "project";

const fallbackTask = (title: string): TaskNode[] => [
  {
    id: "T1",
    title: "Review and refine scope",
    description: `Clarify and de-risk execution for '${title}'.`,
    section: "General",
    dependsOn: [],
    status: "todo"
  }
];

export const buildTaskGraph = (spec: ParsedSpec): TaskGraph => {
  const tasks: TaskNode[] = [];
  let previousTaskId: string | null = null;

  for (const section of spec.sections) {
    for (const bullet of section.bullets) {
      const id = `T${tasks.length + 1}`;
      const dependsOn = previousTaskId ? [previousTaskId] : [];

      tasks.push({
        id,
        title: bullet,
        description: `Deliver '${bullet}' for section '${section.title}'.`,
        section: section.title,
        dependsOn,
        status: "todo"
      });

      previousTaskId = id;
    }
  }

  const safeTasks = tasks.length > 0 ? tasks : fallbackTask(spec.title);

  return {
    project: spec.title,
    generatedAt: new Date().toISOString(),
    tasks: safeTasks
  };
};

const chunk = <T>(values: T[], size: number): T[][] => {
  const output: T[][] = [];
  for (let index = 0; index < values.length; index += size) {
    output.push(values.slice(index, index + size));
  }
  return output;
};

export const buildBranchPlan = (taskGraph: TaskGraph): BranchPlanItem[] => {
  const projectSlug = toSlug(taskGraph.project);

  return chunk(taskGraph.tasks, 3).map((group, index) => ({
    branch: `feat/${projectSlug}-phase-${index + 1}`,
    taskIds: group.map((task) => task.id),
    goal: group.map((task) => task.title).join(" + ")
  }));
};

export const buildPrChecklist = (taskGraph: TaskGraph): string => {
  const taskLines = taskGraph.tasks.map((task) => `- [ ] ${task.id} ${task.title}`);

  return [
    "# PR Checklist",
    "",
    "## Scope",
    ...taskLines,
    "",
    "## Quality gates",
    "- [ ] Tests added or updated",
    "- [ ] Lint/type checks pass",
    "- [ ] Backward compatibility reviewed",
    "- [ ] Documentation updated"
  ].join("\n");
};
