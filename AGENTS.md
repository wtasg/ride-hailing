# Repository Guidelines

## Project Structure & Module Organization
This repository is split into a Deno backend and a React frontend. Core domain logic lives in `packages/`: `geo-index` for spatial lookup, `matching-engine` for driver selection, and `types` for shared types. The backend entrypoint is `apps/server/main.ts`, with route, service, and realtime code under `apps/server/routes`, `apps/server/services`, and `apps/server/realtime`. The frontend lives in `apps/web/src` with UI components in `components/` and Zustand state in `stores/`. Tests are separated into `tests/unit` and `tests/integration`. Utility scripts such as `scripts/seed.ts` and `scripts/migrate.ts` support local setup.

## Build, Test, and Development Commands
Use Deno tasks from the repo root for backend work:

- `deno task dev`: run the backend with file watching on port `31102`.
- `deno task start`: start the backend without watch mode.
- `deno task test`: run all Deno tests.
- `deno task test:unit`: run unit tests only.
- `deno task test:integration`: run integration tests against a running backend.

Use the frontend app directory for web work:

- `cd apps/web && npm run dev`: start Vite on port `31103`.
- `cd apps/web && npm run build`: type-check and build the frontend.
- `docker compose up --build --detach`: start PostgreSQL, backend, and frontend in the background for local runs.

## Coding Style & Naming Conventions
TypeScript is used throughout. Follow the existing style in each area: backend and tests currently use double quotes and Deno-style imports, while the web app uses single quotes in TSX. Keep indentation at 2 spaces. Use `PascalCase` for React components, `camelCase` for functions and variables, and descriptive filenames such as `ride_lifecycle_test.ts`. Prefer keeping shared logic in `packages/` instead of duplicating it across apps.

## Testing Guidelines
Write Deno tests with `Deno.test(...)` and `@std/assert`. Keep pure logic in `tests/unit`; place API and lifecycle flows in `tests/integration`. Name test files with the `_test.ts` suffix. Integration tests assume the backend is reachable at `http://localhost:31102`.

## Commit & Pull Request Guidelines
History currently contains a single `Initial commit`, so follow a simple imperative style for new commits, for example `Add ride cancellation validation`. Keep commits focused. PRs should describe the user-visible change, list commands run, reference related issues, and include screenshots or short recordings for frontend changes.

## Configuration Tips
Default local ports are `31101` for Postgres, `31102` for the backend, and `31103` for the frontend. In Docker, the backend uses `DATABASE_URL=postgresql://ride:ride@db:5432/ride`.
