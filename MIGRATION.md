# React/Vite and NestJS migration

## Run locally

```bash
npm --prefix web ci
npm --prefix server ci
npm run build
npm run build:api
npm run start:api
```

NestJS serves the React build, standalone simulation pages, classroom pages, `/api/info`, and `/ws` on port 8000. For frontend development, run `npm run dev` and open the Vite URL. The classroom pages need the NestJS server on their own origin for WebSocket access.

## Deploy

The root `vercel.json` builds the React/Vite frontend and the six standalone simulations. It does **not** run the NestJS WebSocket server in `server/`. Run that server on a persistent Node host, set `PORT` and `PUBLIC_URL`, then open the classroom pages on that host. A later Vercel Functions deployment would require shared session state and cross-instance messaging.

The classroom state is currently in memory. Restarting the NestJS process clears students, submissions and the latest simulation snapshot. A database is required for persistence or multiple server instances.

## Migration status

- Portal navigation and simulation launcher: React/TypeScript.
- Weather simulation: React/TypeScript UI and TypeScript Monte Carlo model. The 3D globe is loaded on demand.
- Classroom session state, quiz scoring, statistics, `/api/info`, `/ws`: TypeScript/NestJS.
- Five scientific simulation engines and classroom page UIs: existing standalone JavaScript/HTML, copied into Vite's build by `web/scripts/sync-legacy.ts`. React routes now mount these pages directly through `LegacySimulationHost.tsx`, without an iframe. Their internal handlers and scientific engines still require TypeScript conversion. The original standalone weather page is retained for the three existing runtime modes.
- The former Python backend and Streamlit entrypoint remain in the repository for compatibility; NestJS is the replacement server for the React build.
