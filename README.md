<p align="center">
  <img src="desktop/src-tauri/icons/icon-256.png" width="128" height="128" alt="Snake Arcade icon">
</p>

<h1 align="center">Snake Game</h1>

<p align="center">
  A classic Snake game with pixel-art desktop polish, three game modes, and two AI opponents.
</p>

<p align="center">
  <a href="https://www.python.org/"><img src="https://img.shields.io/badge/Made%20with-Python-1f425f.svg" alt="Made with Python"></a>
  <a href="https://www.pygame.org/"><img src="https://img.shields.io/badge/library-pygame-brightgreen" alt="Pygame"></a>
  <a href="https://github.com/AradPilevarJavid/snake-game/releases"><img src="https://img.shields.io/github/v/release/AradPilevarJavid/snake-game" alt="GitHub release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT license"></a>
</p>

<p align="center">
  <strong>Snake Arcade gameplay demo (0:39)</strong>
</p>

https://github.com/user-attachments/assets/c661901e-e81c-4715-a898-1599fe562ad2

A classic Snake game on a 30×30 board. Play solo, share a keyboard with a
friend, or take on the AI. **Snake Arcade** is the pixel-art desktop frontend
introduced in v2.0.0; the original Pygame edition is still available and runs
from a single Python command.

## Features

- **Three modes:** single player, local two-player, and Player vs AI.
- **Two AI opponents:** Easy greedy AI, or Smart BFS AI that plans a route to
  the fruit and actively avoids an invincible player.
- **Normal and Hard difficulty:** Hard adds obstacles that reshuffle whenever a
  fruit is eaten.
- **Mystery boxes:** pick one up for a random effect — temporary invincibility
  with wall wrap, a +5 fruit pack, or double speed.
- **Lives:** optional respawns for each snake.
- **Invincibility rule:** while the player is invincible, the AI snake dies if
  it hits the player.
- **Hall of Fame:** the top 10 scores are stored locally on your computer.
- **Procedural sound:** every sound effect is generated, with no audio files to
  ship.
- **Responsive window:** the board scales uniformly and stays centered when
  resized.

## Install a release

Download the package for your platform from
[GitHub Releases](https://github.com/AradPilevarJavid/snake-game/releases).

### Snake Arcade desktop app

These installers include the Python game engine and need no separate Python
installation.

| Platform | Install and launch |
| --- | --- |
| Arch Linux (x86-64) | `sudo pacman -U ./snake-arcade-bin-*.pkg.tar.zst`, then open **Snake Arcade** under **Games** |
| Debian 13 (x86-64) | `sudo apt install ./SnakeArcade-*.deb`, then open **Snake Arcade** under **Games** |
| Fedora 44 (x86-64) | `sudo dnf install ./SnakeArcade-*.rpm`, then open **Snake Arcade** under **Games** |
| Windows (x64) | Run the `SnakeArcade-*-setup.exe` installer |
| macOS (Apple silicon or Intel) | Extract the matching `SnakeArcade` ZIP and open `Snake Arcade.app` |

The macOS app is ad hoc signed and has no Apple notarization.

### Original Pygame edition

| Platform | Install and launch |
| --- | --- |
| Arch Linux (x86-64) | `sudo pacman -U ./snake-game-*.pkg.tar.zst`, then run `snake-game` |
| Debian 13 (x86-64) | `sudo apt install ./snake-game_*.deb`, then run `snake-game` |
| Fedora 44 (x86-64) | `sudo dnf install ./snake-game-*.rpm`, then run `snake-game` |
| Nix with flakes (Linux x86-64 or ARM64) | `nix run github:AradPilevarJavid/snake-game` |
| Windows (x64) | Extract the Windows ZIP and run `Snake/Snake.exe`. Keep the extracted folder together. |
| macOS (Apple silicon or Intel) | Extract the ZIP for your processor and open `Snake.app`. |

## Run from source

### Pygame edition

Requires CPython 3.14.x and `pygame-ce==2.5.8` (imported as `pygame`):

```bash
python -m pip install -r requirements.txt
python src/main.py
```

### Snake Arcade desktop app

Install Rust, Node.js, Python 3.14, Make, and the
[Tauri system prerequisites](https://v2.tauri.app/start/prerequisites/). Then
from the repository root:

```bash
make snake
```

To set up manually with your Python environment active:

```bash
python -m pip install -r requirements.txt pyinstaller==6.22.3
cd desktop
npm ci
npm run dev
```

Use `npm run build` from `desktop/` to build an installer in
`desktop/src-tauri/target/release/bundle/`. The build embeds a PyInstaller
sidecar, so the installed app runs without a separate Python installation. Set
`SNAKE_PYTHON` to choose a different Python interpreter for the build.

On Arch Linux, run `npm run build -- --bundles pacman` and then
`makepkg --cleanbuild` from `desktop/src-tauri/target/release/bundle/pacman/`
to create the installable package.

## Controls

### Snake Arcade

| Key | Action |
| --- | --- |
| `W` `A` `S` `D` | Move Player 1 |
| Arrow keys | Move Player 2 in local two-player |
| `Enter` | Start game |
| `P` | Pause or resume |
| `Esc` | Pause an active round |

### Pygame edition

| Key | Action |
| --- | --- |
| `W` `A` `S` `D` | Move Player 1 |
| Arrow keys | Move Player 2 in two-player |
| `P` | Pause or resume |
| `Esc` | Return to main menu |
| `Enter` | Submit a score after game over |

In the Pygame main menu, click the mode, difficulty, AI, and lives labels to
change settings, or press `M` for mode, `D` for difficulty, `A` for AI, `N` for
new game, `S` for scoreboard, and `Q` to quit.

## How the AI works

- **Easy (greedy):** picks a safe move that minimizes Manhattan distance to the
  fruit. It occasionally ignores the fruit and moves randomly, so it stays
  beatable.
- **Smart (BFS):** treats the board as a graph and searches level by level to
  find the shortest route to the fruit. It avoids the player and changes
  direction when the player is invincible.

## Project layout

```text
src/                  Python game engine, AI, UI, launcher, and updater
desktop/              Snake Arcade Tauri frontend and bundled engine build
docs/                 Static GitHub Pages showcase site
assets/               Demo video and bundled game assets
tests/                Updater, installer, and UI scaling tests
tools/                Release packaging and manifest scripts
Snake.spec            PyInstaller spec for the Pygame edition
desktop/src-tauri/    Tauri configuration and Rust shell
```

## Hall of Fame and local data

Scores are stored as JSON in the per-user data directory: `SNAKE_DATA_DIR` when
set, else `%LOCALAPPDATA%/SnakeGame/data` on Windows, else
`~/Library/Application Support/SnakeGame` on macOS, else
`~/.local/share/snake-game` when frozen on Linux, else `<repo>/data` when
running from source. The top 10 scores are kept locally and are never written
inside a managed release directory.

## Windows launcher and updates

The original Windows release also includes `Launcher.exe`, a stable bootstrap
that verifies and stages updates in immutable `versions/<version>` directories
and atomically switches `active.json`. If a new build fails its startup health
check, the launcher restores the previous release and starts it instead.

- HTTPS is required for manifests and payload files.
- Downloads use timeouts, bounded retries, `.part` files, and HTTP range resume.
- Every staged file is checked for both declared size and SHA-256.
- Manifest paths are validated against traversal, drive paths, reserved Windows
  names, and case-insensitive collisions.
- Optional updates may be skipped; mandatory releases and
  `minimum_supported_version` cannot be skipped.
- Launcher logs rotate under `logs/launcher.log`.

See the [workflow configuration](.github/workflows/release.yml) and
`tools/build_manifest.py` for release publishing details.

## Website

Visit the [Snake Game showcase](https://aradpilevarjavid.github.io/snake/) for
an overview and gameplay demo. The static site lives in
[`docs/`](docs/) and can be previewed locally with:

```bash
python -m http.server --bind 127.0.0.1 -d docs
```

## License

This project is licensed under the MIT License — see the
[LICENSE](LICENSE) file for details.
