import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { runSpecToShip } from "./pipeline.js";

const asText = (value: unknown) => ({
  content: [
    {
      type: "text" as const,
      text: JSON.stringify(value, null, 2)
    }
  ]
});

export const createSpecToShipServer = (): McpServer => {
  const server = new McpServer({
    name: "spec-to-ship",
    version: "0.1.0"
  });

  server.tool(
    "spec_to_ship_generate",
    "Generate task graph, branch plan, PR checklist, and progress dashboard from markdown spec.",
    {
      specPath: z.string().min(1),
      outDir: z.string().default(".spec-to-ship"),
      projectName: z.string().optional()
    },
    async ({ specPath, outDir, projectName }) => {
      const output = runSpecToShip({ specPath, outDir, projectName });

      return asText({
        project: output.result.taskGraph.project,
        taskCount: output.result.taskGraph.tasks.length,
        outputs: output.outputPaths
      });
    }
  );

  return server;
};
