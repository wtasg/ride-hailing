# AI Agent Memory Model

## Persistent State

The following data persists across agent sessions:

- **ride-hailing codebase**: Source code in apps/, packages/
- **Documentation**: docs/ directory
- **Tests**: tests/ directory
- **Scripts**: scripts/ directory
- **Configuration**: deno.json, docker-compose.yml

## Ephemeral State

The following is NOT persisted:

- **Runtime data**: In-memory driver store, geo index
- **Active rides**: Current ride requests
- **WebSocket connections**: Live connections
- **Database**: PostgreSQL data (if used)

## Agent Context

When resuming work:

1. Check prompt.md for current task
2. Review docs/ for architectural context
3. Check tests/ for test patterns
4. Run scripts/ to verify system works

## Reusable Prompts

See docs/ai/prompts.md
