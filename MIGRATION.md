# React/Vite and NestJS migration

## Run locally

```bash
npm --prefix web ci
npm --prefix server ci
npm run build
npm run build:api
npm run start:api
```

NestJS serves the React build, `/api/info` and `/ws` on port 8000. For frontend development, run `npm run dev` and open the Vite URL; it proxies `/api` and `/ws` to port 8000 (override with `API_URL`), so start the API too when working on classroom pages.

## Deploy

The root `vercel.json` builds the React/Vite frontend and rewrites every route to its `index.html`. It does **not** run the NestJS WebSocket server in `server/`. Run that server on a persistent Node host, set `PORT` and `PUBLIC_URL`, then open the classroom pages on that host. A later Vercel Functions deployment would require shared session state and cross-instance messaging.

The classroom state is currently in memory. Restarting the NestJS process clears students, submissions and the latest simulation snapshot. A database is required for persistence or multiple server instances.

## Migration status

Every page is served by the React/Vite app in `web/`.

| Route | Page |
| --- | --- |
| `/` | Hub |
| `/studio/{cooking,drunk,dust,fire,oil,oil-n,weather}` | Simulations |
| `/classroom/{teacher,student}_{cooking,drunk}` | Classroom |

The old `.html` URLs still resolve to the same pages.

- Markup is TSX in `web/src/pages/`.
- The simulation, classroom, theme, logger and hub scripts are ES modules in `web/src/engines/`. Their logic is unchanged JavaScript that drives the DOM directly, so a page component that an engine owns must not keep React state that re-renders that markup. Each route is a full page load, which is why engines need no teardown.
- The weather page is a React component with a TypeScript model.
- three, Plotly, Leaflet, globe.gl and the QR library come from npm instead of CDNs.

Converting the engines to TypeScript and React state is not done.

### Legacy files

`index.html`, `simulations/`, `classroom/`, `assets/`, `backend/`, `server.py` and `demo.py` remain for the `file:///`, static and Streamlit modes. The React app holds its own copy, so **a change made there does not reach the React app, and the reverse**. Delete them once those modes are no longer needed.
