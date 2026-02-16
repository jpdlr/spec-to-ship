# Spec-to-Ship

Turn a markdown spec into execution artifacts:

- Task graph (`task-graph.json`)
- Branch plan (`branch-plan.md`)
- PR checklist (`pr-checklist.md`)
- Progress dashboard (`progress-dashboard.html`)

It ships as both a CLI and an MCP server so Codex/Claude/Hydra can call it as a tool.

## Quick start (CLI)

```bash
npm install
npm run build
node dist/cli.js --spec ./spec.md --out ./.spec-to-ship --project "Hydra Vision"
```

## MCP mode

```bash
npm run dev:mcp
```

Exposed MCP tool:

- `spec_to_ship_generate`

Inputs:

- `specPath` (required)
- `outDir` (default: `.spec-to-ship`)
- `projectName` (optional override)

## Example spec

```md
# Hydra Vision

## MVP
- Capture screen and inspect text
- Add click and type actions
- Add action approval UI

## Delivery
- Add unit tests
- Publish docs
```

## Scripts

- `npm run dev` - run CLI in dev mode
- `npm run dev:mcp` - run MCP server over stdio
- `npm run typecheck` - TypeScript validation
- `npm test` - unit + flow tests
- `npm run build` - compile to `dist/`

## License

MIT
