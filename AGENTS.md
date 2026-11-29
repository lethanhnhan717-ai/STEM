# AGENTS.md

## Commands

- **Run LAN Classroom Server (HTTP + WebSocket on port 8000)**:
  ```bash
  python server.py
  # or: uvicorn server:app --host 0.0.0.0 --port 8000
  ```
- **Run Streamlit Multi-Tab Simulation Viewer**:
  ```bash
  streamlit run demo.py
  ```
- **Validate Python syntax across backend and entrypoints**:
  ```bash
  python3 -B -m py_compile server.py demo.py backend/*.py
  ```

## Context Pointers

- **Architecture, simulation models, `LESSON_REGISTRY`, and `/ws` protocol**: read [CONTEXT.md](./CONTEXT.md) before modifying simulations, classroom sync logic, quiz scoring, or backend routes.
- **Workflow skills**: local skills live under `.agents/skills/` (including architecture, bug diagnosis, code review, and agent doc guidelines).

## Codebase Rules & Invariants

1. **Preserve all three runtime modes**:
   - Pages in `simulations/` must run standalone via `file:///`, over static HTTP / GitHub Pages (embedded by `index.html`), and inside Streamlit `srcdoc` iframes (`demo.py` via `backend/streamlit_loader.py`).
   - Load local stylesheets with `<link rel="stylesheet" href="../assets/css/...">` and scripts with classic `<script src="../assets/js/..."></script>` tags (avoid `type="module"` ES imports on frontend pages so `file:///` works without CORS errors and `inline_local_assets()` in `backend/streamlit_loader.py` can inline them cleanly).

2. **Keep UI event handlers in global script scope**:
   - HTML files bind interactive controls through inline attributes (`onclick`, `oninput`, `onchange`). Keep those handler functions top-level in `assets/js/...` rather than wrapping them inside closures unless you migrate every corresponding HTML attribute.

3. **Respect folder-relative asset depths**:
   - Root `index.html` references `./assets/...` and `./simulations/...`.
   - Files inside `simulations/` and `classroom/` sit one level below root and reference `../assets/...` and `../index.html`.

4. **Maintain lazy Starlette imports in `backend/__init__.py`**:
   - `demo.py` imports `backend.streamlit_loader` in environments that may only have `streamlit` installed (without `starlette` or `uvicorn`). Keep `starlette`-dependent imports (`http_routes`, `ws_handler`) lazy in `backend/__init__.py` and out of `config.py` / `streamlit_loader.py`.

5. **Keep Teacher & Student WebSocket `lesson` keys paired**:
   - `backend/ws_handler.py` defaults `client_lesson_id` to `"cooking"` when a message omits `"lesson"`. When editing or adding classroom lessons, ensure both `classroom/teacher_<lesson>.html` and `classroom/student_<lesson>.html` send the exact same `lesson` ID on `teacher_join`, `student_join`, and `submit_quiz`.

6. **Checklist for adding a new STEM simulation**:
   - Create markup in `simulations/<Name>.html`, styles in `assets/css/simulations/<name>.css`, and logic in `assets/js/simulations/<name>.js`.
   - Register the simulation in `SIMULATIONS` (`assets/js/portal.js`) and add its Hub card + nav button in `index.html`.
   - Register lesson metadata and `correct_answers` in `LESSON_REGISTRY` (`backend/config.py`).
   - Add a tab in `demo.py` if it should appear in the Streamlit showcase, and add `classroom/teacher_<name>.html` + `classroom/student_<name>.html` if enabling live LAN polling.
