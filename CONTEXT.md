# STEM Simulation Studio & Interactive Classroom — Codebase Context

## 1. Purpose & Runtime Modes

This repository powers a Vietnamese-language **STEM Interactive Simulation & Live Classroom Platform** combining browser-based 3D/2D physics and stochastic differential equation (SPDE) simulations with real-time teacher–student prediction polling.

The codebase supports **three distinct runtime modes** from the same HTML/CSS/JS source files:

1. **Static Studio Portal (GitHub Pages / Static HTTP / `file:///`)**
   - Entrypoint: `index.html` (backed by `assets/css/portal.css` and `assets/js/portal.js`).
   - Embeds any standalone simulation inside a responsive device preview (`Desktop`, `Tablet`, `Mobile`) via `<iframe id="simulation-frame">`, supports URL hash deep-linking (`#cooking`, `#drunk`, `#oil`, `#weather`, `#dust`, `#fire`), and works with zero backend.
2. **Local LAN Interactive Classroom (`python server.py`)**
   - Entrypoint: `server.py` (Starlette + Uvicorn on `0.0.0.0:8000`).
   - Teachers open `classroom/teacher_<lesson>.html`, project a LAN QR code pointing to `classroom/student_<lesson>.html`, broadcast live simulation states to student devices, lock/unlock quiz submissions and answer keys, generate 25 synthetic students for live demos, and export class results to CSV.
3. **Streamlit Multi-Tab Showcase (`streamlit run demo.py`)**
   - Entrypoint: `demo.py` + `backend/streamlit_loader.py`.
   - Renders standalone simulations inside Streamlit `components.html` `srcdoc` iframes by resolving and inlining local `../assets/css/...` and `../assets/js/...` files at read time.

---

## 2. Directory Structure

```text
STEM/
├── index.html                        # Root STEM Simulation Studio portal (GitHub Pages & /)
├── simulations/                      # Standalone interactive STEM simulations
│   ├── Cooking.html                  # Heat transfer, boiling water & 3D Brownian motion
│   ├── Drunk.html                    # 1D/2D/3D Discrete Random Walk & Gaussian diffusion
│   ├── Dust.html                     # Ho Chi Minh City PM2.5 urban SPDE dispersion (GIS)
│   ├── Fire.html                     # 2D & 3D wildfire ADR SPDE + firebrand spotting
│   ├── Oil.html                      # Marine oil spill advection-diffusion SPDE (3D/2D)
│   └── WeatherForecast.html          # 3D Globe Monte Carlo super-typhoon SPDE forecast
├── classroom/                        # Real-time LAN Teacher Dashboards & Student Views
│   ├── teacher_cooking.html          # Teacher dashboard & 3D broadcaster for Cooking
│   ├── student_cooking.html          # Student mobile quiz & synced viewer for Cooking
│   ├── teacher_drunk.html            # Teacher dashboard & Plotly broadcaster for Drunk
│   └── student_drunk.html            # Student mobile quiz & synced viewer for Drunk
├── assets/
│   ├── css/
│   │   ├── design-system.css         # Shared Light/Dark theme variables & editorial UI components
│   │   ├── portal.css                # Styles for index.html
│   │   ├── simulations/              # Per-simulation stylesheets (cooking, drunk, dust, fire, oil, weather)
│   │   └── classroom/                # Shared classroom.css + teacher & student stylesheets
│   └── js/
│       ├── theme.js                  # Light/Dark theme manager, postMessage iframe sync & plot palette helper
│       ├── portal.js                 # Studio switcher, smart path detector, device preview, hash router
│       ├── simulations/              # Simulation physics/SPDE engines & standalone quiz logic
│       └── classroom/                # WebSocket sync, QR generator, Plotly analytics, CSV export
├── backend/
│   ├── __init__.py                   # Package exports (lazy-loads Starlette modules)
│   ├── config.py                     # ROOT_DIR, DEFAULT_PORT, LESSON_REGISTRY, SAMPLE_NAMES
│   ├── models.py                     # LessonSession, MasterClassroom, classroom singleton
│   ├── network.py                    # LAN IP detection, WebSocket broadcast helpers, CLI banner
│   ├── ws_handler.py                 # /ws real-time classroom WebSocket state dispatcher
│   ├── http_routes.py                # Starlette app, /, /api/info, LEGACY_REDIRECTS, StaticFiles
│   └── streamlit_loader.py           # HTML path resolver & local CSS/JS inliner for Streamlit
├── server.py                         # LAN Classroom Server CLI entrypoint (uvicorn server:app)
└── demo.py                           # Streamlit multi-tab simulation viewer entrypoint
```

---

## 3. Domain Glossary & STEM Modules

All registered modules live in `LESSON_REGISTRY` (`backend/config.py`) and `SIMULATIONS` (`assets/js/portal.js`):

| Module ID | Simulation File | Rendering Stack | Core Scientific Model | Quiz & Classroom Support |
| :--- | :--- | :--- | :--- | :--- |
| `cooking` | `simulations/Cooking.html` | Three.js `r128` + `OrbitControls` | 10-layer bottom-up thermal conduction & convection, kinetic theory ($v \propto 1/\sqrt{m}$), elastic particle-wall/particle-particle collisions, 10 tracked Brownian trajectories | Standalone 5-Q quiz + `classroom/teacher_cooking.html` & `classroom/student_cooking.html` |
| `drunk` | `simulations/Drunk.html` | Plotly.js `2.32.0` + HTML5 Canvas 2D | 1D/2D/3D lattice random walk, $\mathbb{E}[X]=0$, RMS distance $d \propto \sqrt{N}$, Pólya recurrence theorem (1D/2D recurrent vs. 3D transient ~34%), Gaussian limit | Standalone 5-Q quiz + `classroom/teacher_drunk.html` & `classroom/student_drunk.html` |
| `oil` | `simulations/Oil.html` | Three.js `r128` + `OrbitControls` | Surface buoyancy SPDE combining ocean current + wind advection vectors, Gaussian diffusion ($r \propto \sqrt{t}$), and FBM stochastic turbulence; 3D & 2D top-down camera modes | Registry metadata (`LESSON_REGISTRY["oil"]`); interactive click-to-spill |
| `weather` | `simulations/WeatherForecast.html` | `Globe.gl` | Spherical 3D Monte Carlo ensemble storm tracks driven by trade-wind drift, Coriolis poleward force, and atmospheric stochastic noise ($\sigma$) | Registry metadata (`LESSON_REGISTRY["weather"]`); click ocean to spawn cyclone |
| `dust` | `simulations/Dust.html` | Leaflet `1.9.4` + HTML5 Canvas 2D/3D | Ho Chi Minh City GIS map with 2D incompressible CFD building flow ($\nabla\cdot\mathbf{u}=0$, Venturi & wake eddies), finite-volume SPDE with Neumann/Robin walls, static + mobile traffic/ship sources (VIT & road resuspension), and extruded 3D skyscrapers | Built-in 5-Q urban air-quality prediction quiz (`assets/js/simulations/dust.js`) |
| `fire` | `simulations/Fire.html` | HTML5 Canvas 2D + Three.js `r128` (`OrbitControls`, `InstancedMesh`) | Coupled 2D temperature/fuel ADR SPDE (Rosseland $T^3$ radiation, Arrhenius reaction, slope virtual wind, 2D Karhunen–Loève noise, MUSCL TVD-Minmod, log-normal firebrand spotting) + Byram intensity & Froude diagnostics | Registry metadata (`LESSON_REGISTRY["fire"]`); 6 report presets & interactive 2D/3D brushes |

### Key Domain Terms
- **Prediction Quiz (`Phiếu Dự Đoán Hiện Tượng`)**: 5 multiple-choice questions (`q_id` `1..5`, 0-indexed option indices `0..3`) paired with optional free-text reasoning notes (`notes`) that students answer *before* running or observing the simulation to test scientific intuition.
- **`LessonSession` (`backend/models.py`)**: Isolated per-lesson classroom state holding connected teacher sockets (`teachers`), student records (`students`), answer-key visibility (`quiz_unlocked`), submission gate (`quiz_accepting`), and the most recent teacher simulation snapshot (`latest_sim`).
- **`MasterClassroom` (`backend/models.py`)**: In-memory registry mapping each `lesson_id` to its active `LessonSession`.
- **Mock Students (`generate_mock_students`)**: Generates up to 25 Vietnamese student profiles (`SAMPLE_NAMES`) with ~72% correct answer probability and realistic Vietnamese reasoning notes (`sample_notes`) so teachers can demonstrate live analytics without physical student phones.

---

## 4. WebSocket Classroom Protocol (`/ws`)

Endpoint: `ws://<host>:8000/ws` (`backend/ws_handler.py`). All frames are UTF-8 JSON objects discriminated by `"type"`.

### Client → Server Messages

| `type` | Sender | Key Fields | Behavior |
| :--- | :--- | :--- | :--- |
| `teacher_join` | Teacher | `lesson?` | Registers socket in `session.teachers`; replies with `init_teacher` (LAN IP, port, current stats, `latest_sim`, `available_lessons`). |
| `student_join` | Student | `lesson?`, `name` | Allocates `<lesson>_<n>` student ID; replies with `joined_ack` and broadcasts `stats_update` to teachers. |
| `submit_quiz` | Student | `lesson?`, `student_id?`, `answers`, `notes` | If `session.quiz_accepting` is true, scores answers against `LESSON_REGISTRY[lesson]["correct_answers"]`, replies `submit_ack`, and broadcasts `stats_update` to teachers. |
| `broadcast_sim` | Teacher | `lesson?`, `sim_state` | Saves `session.latest_sim` and broadcasts `sim_broadcast` to all students in that lesson. |
| `unlock_quiz` | Teacher | `lesson?`, `unlocked` | Toggles `session.quiz_unlocked`, broadcasts `quiz_unlocked_change` to students and `stats_update` to teachers. |
| `toggle_accepting` | Teacher | `lesson?`, `accepting` | Opens/closes quiz submission gate, broadcasts `quiz_accepting_change` to students and `stats_update` to teachers. |
| `generate_mock` | Teacher | `lesson?`, `count` (default `25`) | Populates synthetic student submissions and broadcasts `stats_update` to teachers. |
| `reset_session` | Teacher | `lesson?` | Removes mock/disconnected students, resets connected real students' scores/submissions, locks answer key, reopens submissions, and broadcasts `session_reset` + `stats_update`. |

> **Protocol Note**: `client_lesson_id` in `backend/ws_handler.py` defaults to `"cooking"` if `"lesson"` is omitted in client payloads. `teacher_cooking.js` and `student_cooking.js` pass `lesson: "cooking"`, whereas `teacher_drunk.js` and `student_drunk.js` currently omit `"lesson"` (so both pair on the default session unless updated together).

---

## 5. HTTP Endpoints & Legacy URL Compatibility

Defined in `backend/http_routes.py`:
- `GET /` → Redirects to `/index.html`.
- `GET /api/info` → Returns JSON containing `local_ip`, `port`, `portal_url`, and full `teacher_url` / `student_url` entries for every lesson in `LESSON_REGISTRY`.
- `GET /portal.html`, `/teacher*.html`, `/student*.html`, `/Cooking.html`, `/Drunk.html`, `/Dust.html`, `/Fire.html`, `/Oil.html`, `/WeatherForecast.html` → `LEGACY_REDIRECTS` 307-redirects old flat root URLs (preserving query strings) to `/index.html`, `/classroom/...`, and `/simulations/...`.
- `Mount /` → Serves `ROOT_DIR` (`index.html`, `simulations/`, `classroom/`, `assets/`) as static files.
