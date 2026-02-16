import { resolve } from "node:path";
import { runSpecToShip } from "./pipeline.js";

interface CliArgs {
  specPath: string;
  outDir: string;
  projectName?: string;
}

const parseArgs = (argv: string[]): CliArgs => {
  const get = (name: string): string | undefined => {
    const index = argv.indexOf(name);
    return index >= 0 ? argv[index + 1] : undefined;
  };

  const specPath = get("--spec");
  if (!specPath) {
    throw new Error("Missing required --spec <path> argument.");
  }

  return {
    specPath: resolve(specPath),
    outDir: resolve(get("--out") || ".spec-to-ship"),
    projectName: get("--project")
  };
};

const main = (): void => {
  const args = parseArgs(process.argv.slice(2));
  const { result, outputPaths } = runSpecToShip(args);

  process.stdout.write(`Generated ${result.taskGraph.tasks.length} tasks for '${result.taskGraph.project}'.\n`);
  process.stdout.write(`task-graph: ${outputPaths.taskGraphPath}\n`);
  process.stdout.write(`branch-plan: ${outputPaths.branchPlanPath}\n`);
  process.stdout.write(`pr-checklist: ${outputPaths.checklistPath}\n`);
  process.stdout.write(`dashboard: ${outputPaths.dashboardPath}\n`);
};

try {
  main();
} catch (error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`[spec-to-ship] ${message}\n`);
  process.exit(1);
}
