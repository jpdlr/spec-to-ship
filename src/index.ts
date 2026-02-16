import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createSpecToShipServer } from "./mcp.js";

const start = async (): Promise<void> => {
  const server = createSpecToShipServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
};

start().catch((error: unknown) => {
  const message = error instanceof Error ? error.stack || error.message : String(error);
  process.stderr.write(`[spec-to-ship-mcp] ${message}\n`);
  process.exit(1);
});
