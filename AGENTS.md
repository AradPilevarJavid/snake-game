# AGENTS.md

Instructions for AI agents working in the Snake repository. Read this file
before you touch code, then read the skill that matches the task (see
[Skills](#skills)).

## commit
after each task run tests. if they succeed make a commit. don't co-author.

## What this project is

A desktop Snake game written in Python with Pygame, plus a separate Windows
launcher that self-updates, plus a GitHub Pages showcase/download page.

- **Game:** single-player, two-player, and Player vs AI on a 30×30 grid.
  Selectable game difficulty (Normal / Hard), AI type (Easy greedy / Smart
  BFS), optional lives, mystery-box power-ups, procedural sound, and a local
  Hall of Fame.
- **Launcher:** `Launcher.exe` is a small stable bootstrap; `Snake.exe` is the
  PyInstaller `--onedir` payload. The launcher verifies and stages an update in
  a new immutable version directory, then atomically switches `active.json`,
  and rolls back when the new build fails its health check.
- **Site:** a static GitHub Pages page that presents the game and links to the
  latest download. It must look intentional and match the game, not like a
  template.

Runtime stack: CPython 3.14.x and `pygame-ce==2.5.8` (installed under that
name, imported as `pygame`). Windows builds use PyInstaller 6.22.3. There is no
web build system in this repository today; do not add one without being asked.

## Source of truth

Read in this order:

1. `README.md` — user-facing behavior, controls, update-server layout.
2. `src/config.py` — the tuning surface and the paths (`VERSION` currently
   `1.2.3`).
3. This file.
4. `skills/README.md` — the vendored skill index.

`project.md` is a generated snapshot of every file in the repository. Use it to
understand context quickly, but never edit it by hand and never treat it as
newer than the real files. The real files always win.

Known drift to expect: `README.md` still lists the updater/installer under
"Roadmap" even though `src/launcher.py`, `src/installer.py`, and
`src/update_checker.py` exist. Verify the code, not the checklist.

## Layout

```text
src/
  main.py            entry point; menu → game loop → score entry
  game.py            Snake and Game: movement, collisions, fruit, boxes, lives
  ai.py              EasyGreedyAI, SmartBfsAI, create_ai()
  config.py          constants, colors, data directory, VERSION
  ui.py              Renderer: every drawing operation and text input
  menu.py            main menu screen
  scoreboard.py      Hall of Fame read/write
  launcher.py        stable bootstrap: check, install, launch, roll back
  installer.py       transactional version-slot install and activation
  update_checker.py  manifest fetch/parse and update policy
  downloader.py      HTTPS download, retries, resume, size/hash checks
  hashing.py         SHA-256 helpers
  launcher_config.py launcher-config.json loading/validation
  logging_config.py  rotating launcher logs
  progress_ui.py     launcher progress and error windows
  updater_errors.py  exception hierarchy
  version.py         strict SemVer parsing and comparison
tests/test_updater.py
tools/build_manifest.py
assets/               tone.wav and bundled art
snake.gif             demo GIF used by the README and the Pages site
Snake.spec            PyInstaller spec for the game payload
Launcher.spec         PyInstaller spec for the launcher
launcher-config.example.json
skills/               vendored agent skills (see below)
```

`src/` is a flat script package: there is no `__init__.py` and no installed
package. Modules import siblings directly (`from config import *`,
`from game import Game`). Tests add `src/` to `sys.path` explicitly. Keep it
that way.

## Commands

```bash
python -m pip install -r requirements.txt
python src/main.py
python -m unittest discover -s tests -v
python -m compileall -q src
```

Windows release build (only meaningful on Windows):

```powershell
py -m pip install -r requirements.txt pyinstaller==6.22.3
pyinstaller --noconfirm --clean Snake.spec
pyinstaller --noconfirm --clean Launcher.spec
py tools/build_manifest.py --payload dist/Snake --output publish/stable/version.json --version 1.2.3 --channel stable --update-mode optional --release-notes "..."
```

There is no linter or formatter configured. Match the surrounding file.

## Gameplay and architecture rules

- `Game` owns state. `Renderer` (`src/ui.py`) owns pixels. `src/main.py` owns
  the event loop and screen transitions. Do not move drawing into `game.py` or
  game rules into `ui.py`; other tools and tests depend on `Game` being
  headless-ish.
- `src/ai.py` exposes `create_ai(ai_type)` and `AI_OPTIONS`. AI classes read
  game state through `game` methods and must never mutate it.
- Directions are the strings `"UP"`, `"DOWN"`, `"LEFT"`, `"RIGHT"` with
  `DIR_VECTORS` and `OPPOSITE` mappings. Reversal is rejected; a snake buffers
  `next_direction` and applies it on the next move.
- Snake segments are a `deque` with the head at index `0`. Growth is deferred
  through `grow_count` so a fruit eaten this tick does not shorten the tail.
- Timed effects (colour/invincibility and speed) store an **end timestamp** in
  `pygame.time.get_ticks()` milliseconds, not a remaining duration. Compare
  against `current_time`; never assume wall-clock seconds.
- Tunables belong in `src/config.py` (`GRID_WIDTH`, `GRID_HEIGHT`,
  `CELL_SIZE`, `FPS`, `BASE_MOVE_DELAY`, `MYSTERY_BOX_INTERVAL`,
  `EFFECT_DURATION`, `LIVES_OPTIONS`, `COLORS`). Prefer adding a named
  constant there over a new magic number. Existing `README.md` line-number
  references are illustrative; do not break the constants they name.
- Hard mode adds obstacles when fruit is eaten. Obstacles are plain cells in
  `game.obstacles` and must stay inside the grid and off snakes/fruit.
- Invincibility is asymmetric: an invincible player snake survives contact and
  the AI snake dies. Preserve that rule when touching collisions.
- Scores persist as JSON at `DATA_DIR/scores.json`, where `DATA_DIR` comes
  from `SNAKE_DATA_DIR`, else `%LOCALAPPDATA%/SnakeGame/data` when frozen, else
  `<app>/data`. `scoreboard.py` keeps the top 10. Never write mutable user data
  inside `versions/<version>/` or any other managed release directory.
- `main.py` accepts `--update-health-file` / `--update-health-token` and writes
  the token atomically. The launcher treats a missing health report as a failed
  start and rolls back. Do not remove this handshake.

## Launcher and updater invariants

This is the highest-risk part of the repository. Do not weaken any of these:

- HTTPS is required for the manifest and payload URLs. No plain HTTP fallback.
- Every staged file is checked for both declared `size` and `sha256`. Keep both
  checks; do not "optimise" the hash pass away for unchanged files without
  proving equivalence.
- Manifest paths are validated for traversal, drive paths, reserved Windows
  names, case-insensitive collisions, and emptiness before any filesystem
  write. Keep the validation ordering.
- Installs go to `versions/<version>` (immutable, version-named) and activation
  is an atomic replace of `active.json`. Never mutate an existing version
  directory in place.
- Mandatory releases and `minimum_supported_version` cannot be skipped;
  optional updates can. Preserve the policy in `update_checker.py`.
- Failed activation or failed health check must restore the previous
  `active.json` and start the previous release.
- Downloads use timeouts, bounded retries, `.part` files, and HTTP Range resume;
  a resumed file must still be fully size- and hash-checked.
- `launcher.log` rotates under `logs/`. Errors surface to the user through
  `progress_ui.py`; do not replace that with silent failures.
- `VERSION` in `src/config.py` is the game's version. Bump it for a release,
  then regenerate the manifest from the final built bytes.
- Publish order: upload the payload under `releases/<version>/` first, upload
  `version.json` last.

Any change here must keep `python -m unittest discover -s tests -v` green.
Add a focused test in `tests/test_updater.py` when you change update policy,
hashing, or install/rollback behavior.

## Code style

- Standard library first. `pygame-ce` is the only runtime dependency; do not
  add another without a concrete need and the user's approval.
- Match the file you are editing. Older game modules are plain, lightly
  annotated, and use `from config import *`. Updater modules use
  `from __future__ import annotations`, dataclasses, explicit type hints, and
  short module docstrings. Do not reformat a whole file to a different style.
- Prefer small pure helpers over widening an existing loop.
- Keep constants in `config.py`, error types in `updater_errors.py`, and
  user-visible strings near the screen that shows them.
- Do not leave debug `print()` calls, disabled tests, or broad
  `except Exception: pass` in shipped code.
- No secret belongs in the repository. `launcher-config.json` is generated
  from the example and stays untracked.

## The GitHub Pages site

When asked to build or change the showcase page:

- **Output:** publish from `docs/` on the `main` branch (GitHub Pages:
  "Deploy from a branch" → `main` / `/docs`). If the user asks for an Actions
  pipeline instead, keep it static and minimal. Add `docs/.nojekyll` only if
  you introduce paths Jekyll would swallow.
- **Stack:** hand-written HTML and CSS with local assets. No React/Next.js, no
  bundler, no CDN JavaScript, no CSS framework, unless explicitly requested.
  The site must work when opened from a plain static server.
- **Content:** use verified facts from `README.md` and the code — the three
  modes, both AI types, Normal/Hard, mystery boxes, lives, procedural audio,
  local Hall of Fame, Windows launcher with auto-updates, Python/Pygame
  requirements, MIT license. Label anything unfinished (online mode, sprites,
  Blender art, better sounds) as roadmap, never as a feature.
- **Download:** point at the GitHub Releases page for the repository
  (`https://github.com/AradPilevarJavid/snake-game/releases`), and say what the
  file is (Windows build, launcher included). Do not link to a nonexistent
  asset or invent a version number; take the current version from
  `src/config.py`.
- **Visuals:** reuse `snake.gif`, the palette in `COLORS`, and the 30×30 grid
  motif. The page should feel like this game — dark, restrained, one strong
  signature idea — not a generic gradient hero with floating cards. Prefer real
  screenshots over decorative illustration; do not fabricate screenshots.
- **Quality bar:** responsive from 320 px up, semantic landmarks and heading
  order, visible keyboard focus, AA contrast, reduced-motion support, no
  layout shift, no blocked main thread, sensible `<title>`/description/Open
  Graph tags. See the skill's references before writing markup.
- **Verification:** serve locally (`python -m http.server -d docs`) and check
  the page, every link, and the console. Report what you actually checked. A
  page you did not look at is unverified.

## Skills

Load exactly one primary skill per task, from `skills/`:

- **`skills/frontend-production-engineer/SKILL.md`** — the default for the
  Pages site, any HTML/CSS, accessibility, motion, performance, metadata, and
  copy work. Start with `SKILL.md`, then load only the relevant
  `references/*.md`. For this repository the most useful ones are
  `layout-and-typography`, `design-tokens-and-theming`,
  `component-styles-and-variants`, `semantics-and-accessible-names`,
  `keyboard-focus-and-live-regions`, `visual-and-motor-criteria`,
  `wcag-conformance-and-verification`, `motion-primitives-and-reduced-motion`,
  `image-and-video-delivery`, `performance-budgets-and-measurement`,
  `route-metadata-and-social-cards`, `structured-data-and-rich-results`,
  `crawl-and-index-control`, `served-content-and-downloads`,
  `interface-copy-and-voice`, and `error-and-empty-state-copy`.
- **`skills/git-authoring/SKILL.md`** — commits, commit messages, PR text,
  release notes, PR review, and repository operations. Its default is
  read-only: inspect and present commands. Only mutate git when the user
  explicitly asks you to stage, commit, push, or open/merge a PR.
- **`skills/claude_skills/`** — third-party skills for documents, PDFs,
  slides, spreadsheets, artifacts, MCP servers, and similar. Read the specific
  skill's `SKILL.md`; do not bulk-load the collection.

Precedence: **this file wins on project facts, versions, invariants, and
scope; the skill wins on craft and process.** The frontend skill is pinned to
Next.js 16 / React 19 / Django. That stack is not present here. Treat its
framework-specific instructions as inapplicable to a static page and apply its
principles, checklists, and quality bar instead. Never claim a version,
library, or API that is not actually in this repository.

## Scope discipline

- Do the task that was asked. Do not refactor the game loop, restyle unrelated
  screens, rename modules, or reorganise `src/` as a side effect.
- Roadmap items (online mode, snake head/hearts art, Blender assets, better
  sound, asset overhaul) need an explicit request; do not half-implement them.
- If a change would touch both gameplay and the updater, split it and say so.
- Leave the working tree free of build output (`build/`, `dist/`,
  `__pycache__/`, `publish/`) and local data (`data/`, `logs/`).
- Do not add AI or agent attribution to commits or pull requests unless the
  user asks for it in the session.

## Before you report done

1. The change compiles: `python -m compileall -q src` (and `tools/` if touched).
2. `python -m unittest discover -s tests -v` passes when you touched updater,
   installer, downloader, hashing, or version code.
3. The behavior you changed was actually exercised; for UI, say what you ran
   and what you could not see.
4. Links, paths, and version numbers you wrote exist.
5. Report limitations plainly — never present an unrun check as a pass.
