# Ride Hailing

An in-memory ride-hailing core built as a TypeScript monorepo: a Deno 2 HTTP/WebSocket backend, three shared packages, and a React 19 frontend.

> **Status:** early prototype. The in-memory rider request → nearby driver search → parallel dispatch → accept path is implemented and the unit/integration tests pass, but persistence, driver offer delivery in the web app, full ride lifecycle transitions, and several operational scripts are unfinished. See [Current State](#current-state).

## Architecture

```
apps/
  server/     Deno HTTP + WebSocket server (port 31102)
  web/        React 19 + Zustand UI (port 31103)
packages/
  types/      Shared domain types and states
  geo-index/  Grid-based nearby-driver index (500 m cells)
  matching-engine/  Driver store, ranking, CAS assignment, dispatch timeout
scripts/      Dev, seed, migration, and load-test helpers
tests/        Unit and integration tests
docs/         Architecture, API, scaling, decisions, and agent notes
```

The packages are the seams of the system:

- **`geo-index`** is a small spatial module: `upsertDriver`, `removeDriver`, `findNearby`, with an in-memory grid adapter behind it.
- **`matching-engine`** hides ranking and concurrency control behind `findAndDispatch`, `acceptRide`, and `rejectRide`. Driver assignment uses compare-and-set transitions (`IDLE → ASSIGNED → BUSY`) so only one ride can claim a driver.
- **`apps/server`** composes those modules with in-memory services and exposes the REST and WebSocket interfaces. State lives in process memory and is lost on restart.

To swap the current in-memory adapters for Redis/PostgreSQL, the seams already exist at `GeoIndex`, `DriverStore`, and the service interfaces in `apps/server/services/`.

## Quick Start

Prerequisites: Deno 2.9+ and Node.js 22.22.2+.

Run the backend:

```sh
deno task dev        # http://localhost:31102, file watching
```

Run the frontend in a second terminal:

```sh
cd apps/web
npm install
npm run dev          # http://localhost:31103
```

Or start the whole stack with Docker:

```sh
docker compose up --build --detach
```

PostgreSQL is included in `docker-compose.yml` on port `31101`, but no backend code connects to it yet.

### Ports

| Service | Port |
|---|---|
| PostgreSQL | 31101 |
| Deno backend | 31102 |
| Vite frontend | 31103 |

## Testing

```sh
deno task test              # unit + integration
deno task test:unit         # geo index and matching primitives
deno task test:integration  # HTTP ride lifecycle against createApp()
```

The integration test starts its own server on port 32102; it does not require `deno task dev` to be running.

## API

See [`docs/api.md`](docs/api.md) for request/response details.

**Rides (implemented):**

- `POST /rides/request`
- `GET /rides/:id`
- `GET /rides/rider/:riderId`
- `POST /rides/:id/cancel`

**Drivers:**

- `POST /drivers`
- `GET /drivers/:id`
- `POST /drivers/location`
- `POST /drivers/state`
- `POST /drivers/:id/accept` and `POST /drivers/:id/reject` — currently return a stub success response; use WebSocket `accept_ride` / `reject_ride` instead.

**WebSocket:** connect to `ws://localhost:31102/ws`, then send `{ "type": "subscribe", "channel": "rider:<id>" }`. Supported message types are listed in [`docs/api.md`](docs/api.md).

## Scripts

| Command | Purpose |
|---|---|
| `deno task dev` | Start the backend with watch mode |
| `deno task start` | Start the backend once |
| `deno run --allow-all scripts/seed.ts` | Seed five in-memory drivers (process-local; not visible to a running server) |
| `deno run --allow-all scripts/load_test.ts` | Micro-benchmark geo lookup and matching |
| `deno run --allow-all scripts/migrate.ts` | Placeholder for future PostgreSQL migrations |

## Current State

### Working

- Shared domain types and state unions (`packages/types`)
- In-memory grid geo index with cell transitions and radius expansion (`packages/geo-index`)
- In-memory driver store with compare-and-set state transitions and matching/ranking (`packages/matching-engine`)
- Ride request, lookup, rider lookup, and cancellation over REST, using in-memory state
- WebSocket endpoint with channel subscription and ride create/cancel/accept message handling
- Basic rider and driver React views wired to the backend
- Unit tests (6 passing) and one integration lifecycle test (passing)

### Incomplete / Known Gaps

- **Persistence:** PostgreSQL is provisioned in Docker Compose but unused; migrations, schema, and DB-backed adapters are missing.
- **Driver offer delivery:** the frontend driver view listens for `new_ride_offer`, but the server never broadcasts it, so a web driver cannot receive or accept an offered ride. The matching engine's `onAssignment` callback is also never invoked.
- **Driver REST actions:** `/drivers/:id/accept` and `/drivers/:id/reject` are placeholders.
- **Ride lifecycle:** only `SEARCHING`, `DRIVER_ASSIGNED`, `ACCEPTED`, and `CANCELLED` are reached. `PICKUP`, `IN_PROGRESS`, and `COMPLETED` have no transitions, and accepting a ride does not resolve the pending dispatch search or release the driver afterward.
- **WebSocket details:** connection channels are global and subscriptions are not cleaned up per channel on close; location updates are not broadcast to riders; cancellations are not broadcast to riders; the `channel` query parameter is ignored.
- **Scaling features:** stale-driver TTL eviction, idle-time updates, and idle-time ranking are not implemented; the server is single-process with in-memory state.
- **Frontend:** Tailwind/PostCSS config is missing, so the utility classes are not compiled; the driver online toggle only changes local state; the web build currently requires `npm install` (dependencies are not vendored).
- **Tests and scripts:** no E2E/Playwright tests, no `scripts/cleanup.ts`, and `seed.ts`/`dev.ts` do not interact with a running server.
- **Docs and observability:** `docs/ai/state.md` and `docs/ai/prompts.md` (referenced by `memory.md`) are missing; there are no structured logs, request IDs, or error-tracking hooks.

## Documentation

- [`docs/architecture.md`](docs/architecture.md) — system overview and data flow
- [`docs/api.md`](docs/api.md) — REST and WebSocket reference
- [`docs/scaling.md`](docs/scaling.md) — bottlenecks and scaling plan
- [`docs/decisions.md`](docs/decisions.md) — design trade-offs
- [`docs/ai/memory.md`](docs/ai/memory.md) — persisted vs. ephemeral agent context
- [`prompt.md`](prompt.md) — original build specification
