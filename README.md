# 🐍 Snake Game

[![Pygame](https://img.shields.io/badge/library-pygame-brightgreen)](https://www.pygame.org/)
[![Made with Python](https://img.shields.io/badge/Made%20with-Python-1f425f.svg)](https://www.python.org/)
[![GitHub last commit](https://img.shields.io/github/last-commit/AradPilevarJavid/snake-game)](https://github.com/AradPilevarJavid/snake-game)
[![Open Source Love](https://badges.frapsoft.com/os/v1/open-source.svg?v=103)](https://github.com/ellerbrock/open-source-badges/)

---

<p align="center">
  <a href="assets/gameplay.mp4">
    <img src="assets/gameplay-poster.webp" alt="Watch the Snake Game gameplay video" width="420"/>
  </a>
</p>

<p align="center">
  <strong><a href="assets/gameplay.mp4">▶ Watch the gameplay video</a></strong> (0:32, MP4)<br/>
  Player vs AI (Smart), three lives each, and a mystery box in play.
</p>

Have fun playing a classic Snake game built with Python and Pygame.  
It includes single‑player, two‑player, **Player vs AI** modes, selectable difficulty, smart AI options, mystery power‑ups, procedurally generated sound, and a persistent scoreboard.

## ✨ Features

- 👤👥🤖 **Game modes:** Single‑player, two‑player, and Player vs AI on a shared 30×30 grid
- 🧠 **AI difficulty:**
  - 🟢 **Easy** – greedy AI that sometimes moves randomly
  - 🔵 **Smart** – BFS‑based AI that actively avoids the invincible player
- ⚡ **Invincibility rule:** when you’re invincible, the AI snake **dies** if it hits you
- 🎮 **Game difficulty:**
  - 🟩 **Normal** – classic play
  - 🟥 **Hard** – reshuffling obstacles appear with each fruit eaten
- 🎁 **Mystery boxes** appear periodically and grant one of three random effects:
  - 🌈 **Colour change** – temporary invincibility + wall wrap
  - 🍎 **Fruit pack** – +5 length and +5 score
  - ⚡ **Speed boost** – move twice as fast
- 🏆 **Hall of Fame** – top 10 scores saved locally, with 🥇🥈🥉 medals and 1P/2P badges
- 🔊 **Procedural sound** – no external audio files needed
- 🖥️ **Responsive window** – the 930×990 logical game canvas scales uniformly and stays centered when the window is resized
- 🏁 Win by filling the entire board

## 📋 Requirements

- 🐍 CPython 3.14.7 (3.14.x)
- 🎮 pygame-ce 2.5.8

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

## 🚀 Running

```bash
python src/main.py
```

The dependency is installed as `pygame-ce` but is imported by the game as
`pygame`. Version 2.5.8 provides prebuilt wheels for CPython 3.14 on the
supported desktop platforms, so a compiler is not required.

## GitHub Pages showcase

Visit the [Snake Game website](https://aradpilevarjavid.github.io/snake/).

The static site lives in [`docs/`](docs/) and needs no build step. Preview it
with `python -m http.server --bind 127.0.0.1 -d docs` and open
`http://127.0.0.1:8000/`.

The site is published from
[`AradPilevarJavid/AradPilevarJavid.github.io`](https://github.com/AradPilevarJavid/AradPilevarJavid.github.io)
at `https://aradpilevarjavid.github.io/snake/`. The showcase is in the
repository-root `snake/` folder; Pages publishes `master` from the repository
root. After deployment, open the website and play the demo, check the social
image, and follow the Releases link.

The page links to the Releases list. Keep the displayed game version in sync
with `src/config.py`. The demo video, poster, and social card use the original
recording in `snake.gif`.

## Install a release

Download the package for your platform from the
[GitHub releases](https://github.com/AradPilevarJavid/snake-game/releases).
For the pixel-art desktop app, choose a **Snake Arcade** package. These
packages include the Python game engine.

| Platform | Install and launch |
| --- | --- |
| Arch Linux (x86-64) | `sudo pacman -U ./snake-arcade-bin-*.pkg.tar.zst`, then open **Snake Arcade** under **Games** |
| Debian 13 (x86-64) | `sudo apt install ./SnakeArcade-*.deb`, then open **Snake Arcade** under **Games** |
| Fedora 44 (x86-64) | `sudo dnf install ./SnakeArcade-*.rpm`, then open **Snake Arcade** under **Games** |
| Windows (x64) | Run the `SnakeArcade-*-setup.exe` installer |
| macOS (Apple silicon or Intel) | Extract the matching `SnakeArcade` ZIP and open `Snake Arcade.app` |

The original Pygame edition remains available as separate release assets:

| Platform | Install and launch |
| --- | --- |
| Arch Linux (x86-64) | `sudo pacman -U ./snake-game-*.pkg.tar.zst`, then run `snake-game` |
| Debian 13 (x86-64) | `sudo apt install ./snake-game_*.deb`, then run `snake-game` |
| Fedora 44 (x86-64) | `sudo dnf install ./snake-game-*.rpm`, then run `snake-game` |
| Nix with flakes (Linux x86-64 or ARM64) | `nix run github:AradPilevarJavid/snake-game/v2.0.0` |
| Windows (x64) | Extract the Windows ZIP and run `Snake/Snake.exe`. Keep the extracted folder together. |
| macOS (Apple silicon or Intel) | Extract the ZIP for your processor and open `Snake.app`. The app is ad hoc signed and has no Apple notarization. |

GitHub Actions builds and tests packages on pull requests and pushes to
`master`. A pushed `vMAJOR.MINOR.PATCH` tag must match the Python and Tauri
versions. The workflow publishes the GitHub release after both editions pass
their build and smoke tests.

On release tags, the Windows job also uploads a `snake-update-server-*`
workflow artifact for deployment to an HTTPS update host. Setting the
repository variable `UPDATE_BASE_URL` adds a Windows ZIP with the auto-update
launcher. For that ZIP, start `Launcher.exe`.

## 📦 Windows Launcher and Auto-Updates

The Windows release uses two independent programs:

- `Launcher.exe` is a small, stable bootstrap that checks and installs updates.
- `Snake.exe` is a PyInstaller `--onedir` game payload and never replaces itself.

Installed releases use immutable version directories:

```text
Game/
├── Launcher.exe
├── launcher-config.json
├── active.json
├── versions/
│   ├── 1.0.0/
│   │   ├── Snake.exe
│   │   ├── _internal/
│   │   └── assets/
│   └── 1.1.0/
├── data/
│   └── scores.json
├── logs/
└── .update/
```

This is safer than replacing files in the live game directory. The launcher
builds and verifies the new directory first, then atomically switches
`active.json`. If the new game does not report a healthy startup, the launcher
switches the pointer back and starts the previous release.

Only files whose SHA-256 differs are downloaded. Unchanged files are hard-linked
or copied from the installed release. New files are added automatically; files
removed from the new manifest do not appear in the new immutable directory.

### Reliability and Security

- HTTPS is required for manifests and payload files.
- Downloads use timeouts, bounded exponential retries, `.part` files, and HTTP
  `Range` resume when the server supports it.
- Every staged file is checked for both declared size and SHA-256.
- Manifest paths are validated against traversal, drive paths, reserved Windows
  names, and case-insensitive collisions.
- Installation is completed off to the side before an atomic activation.
- Launcher logs rotate under `logs/launcher.log`.
- Scores are kept under `data/` and are never part of a managed release.
- Optional updates may be skipped; mandatory releases and
  `minimum_supported_version` cannot be skipped.

HTTPS and hashes protect against transport errors, but hashes in an unsigned
manifest do not protect against a compromised update server. For higher-risk
distribution, add detached Ed25519 manifest signing and Authenticode-sign both
executables before generating the manifest.

### Build on Windows

Install the build dependencies:

```powershell
py -m pip install -r requirements.txt pyinstaller==6.22.3
```

Build with the checked-in specifications:

```powershell
pyinstaller --noconfirm --clean Snake.spec
pyinstaller --noconfirm --clean Launcher.spec
```

The game specification creates the complete onedir payload under
`dist/Snake/`. The launcher is a separate windowed executable. Copy
`launcher-config.example.json` to `launcher-config.json` and replace
`update_base_url` with the HTTPS base URL of the update channel.

Do not publish only `Snake.exe`: PyInstaller's `_internal/` files are part of the
managed release and must be uploaded and hashed too.

### Update Server Layout

For a stable channel hosted at `https://updates.example.com/snake/stable`:

```text
stable/
├── version.json
└── releases/
    ├── 1.0.0/
    │   ├── Snake.exe
    │   ├── _internal/
    │   └── assets/
    └── 1.1.0/
        ├── Snake.exe
        ├── _internal/
        └── assets/
```

Example manifest:

```json
{
  "schema_version": 1,
  "version": "1.1.0",
  "channel": "stable",
  "update_mode": "optional",
  "minimum_supported_version": null,
  "release_notes": "Improved AI and a new apple sprite.",
  "entrypoint": "Snake.exe",
  "files": {
    "Snake.exe": {
      "sha256": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
      "size": 123456
    }
  }
}
```

Generate it from a completed, signed game payload:

```powershell
py tools/build_manifest.py `
  --payload dist/Snake `
  --output publish/stable/version.json `
  --version 1.1.0 `
  --channel stable `
  --update-mode optional `
  --release-notes "Improved AI and a new apple sprite."
```

Upload the complete `dist/Snake/` directory to
`stable/releases/1.1.0/`. Upload `version.json` last so clients never see a
manifest before all referenced files are available. The server must support
normal HTTPS static-file hosting; byte-range support enables resume.

### Publishing Version 1.1 After 1.0

1. Change the game and update `VERSION` in `src/config.py` to `1.1.0`.
2. Build and test `Snake.spec` on Windows.
3. Authenticode-sign release executables if code signing is configured.
4. Generate `version.json` from the final signed `dist/Snake/` bytes.
5. Upload the payload to `releases/1.1.0/`.
6. Upload the new channel `version.json` last.
7. Keep `releases/1.0.0/` available while clients may still need rollback.

To force the release, use `--update-mode mandatory`. To require older clients
to update while leaving the release generally optional, also set
`--minimum-supported-version`, for example `1.0.1`.

The launcher itself is intentionally excluded from normal payload manifests.
A future launcher update should use a separate immutable bootstrap/helper,
because Windows cannot safely replace the running `Launcher.exe`.

### 🕹️ In‑Game Controls

| Key(s)          | Action                                      |
|-----------------|---------------------------------------------|
| **W A S D**     | Move Player 1                               |
| **Arrow keys**  | Move Player 2 (two‑player, human vs human) |
| **P**           | Pause / Resume                              |
| **Esc**         | Return to main menu                         |
| **Enter**       | Submit score after game over                |

### 📋 Menu Controls

| Key / Mouse                 | Action                                                       |
|-----------------------------|--------------------------------------------------------------|
| **Click `Mode` text**       | Cycle Single Player → Two Players → Player vs AI             |
| **Click `Difficulty` text** | Toggle Normal / Hard                                         |
| **Click `AI` text**         | Cycle Easy / Smart AI (Player vs AI mode)                    |
| **M**                       | Same as clicking Mode                                        |
| **D**                       | Same as clicking Difficulty                                 |
| **A**                       | Same as clicking AI (if visible)                             |
| **N** / **Click New Game**  | Start a new game                                             |
| **S** / **Click Scoreboard**| Open Scoreboard                                              |
| **Q** / **Click Quit**      | Quit                                                         |

In the scoreboard, click **Return** or press **Esc** to go back.

## 📁 Project Structure

```
├── LICENSE
├── README.md
├── assets/
│   └── tone.wav
├── launcher-config.example.json
├── requirements.txt
├── tests/
│   └── test_updater.py
├── tools/
│   └── build_manifest.py
└── src/
    ├── ai.py
    ├── config.py
    ├── game.py
    ├── downloader.py
    ├── hashing.py
    ├── installer.py
    ├── launcher.py
    ├── main.py
    ├── menu.py
    ├── scoreboard.py
    ├── ui.py
    ├── update_checker.py
    └── version.py
```

## ⚙️ For Pro Users

You can easily tweak the game’s behaviour by editing src/config.py:

Mystery box frequency – go to [line 9 of src/config.py](src/config.py#L9) and change the number (in milliseconds). Lower values = boxes spawn more often.

```
MYSTERY_BOX_INTERVAL = 10000
```

<a id="random-chance-tweak"></a>
Feel free to decrease the `random_chance` variable in [line 116 of src/ai.py](src/ai.py#L116) to make the greedy AI slightly stronger.
```
def __init__(self, random_chance=0.2):
```
To make the appearance of the mystery box completely random and different each time edit [line 348 of src/game.py](src/game.py#L348).
```
and current_time - self.last_mystery_box_time > MYSTERY_BOX_INTERVAL # You can change this to random.randint(500,15000)
```

Snake speed – edit [line 7 of src/config.py](src/config.py#L7) and decrease the value to make the snake move faster. You can also adjust FPS for smoother animation.
```
BASE_MOVE_DELAY = 120
```

Feel free to experiment! All changes are safe – just restart the game to see them in action.

## How the ai's work
1. Greedy: At each move the greedy AI calculates the Manhattan distance to the fruit and tries to dodge the human player. The AI makes a list of possible safe moves; if several are possible, it randomly chooses the one that minimizes the distance. At a fixed ratio addressed in [this section](#random-chance-tweak), it ignores the fruit entirely and picks a random safe move – making it playful, unpredictable, and beatable.

2. BFS (Smart): BFS turns the whole board into a graph where each node is connected to four other nodes.Every time the AI snake wants to make a move it searches one neighbor at a time.it goes so on so forth so it finds the fruit.Because it explores the grid level by level, the first time it hits the fruit is guaranteed to be the shortest route possible.

## Roadmap(TODO):
- [ ] Implement a online mode and deploy the project.
- [ ] better GUI(implement head of the snake and hearts)
- [ ] better and more realistic sounds
- [ ] use blender to inhance the gui
- [ ] updater and installer.
- [ ] improve the assets(sounds, sprites, music, fonts, etc)



## 📜 License

This project is licensed under the MIT License – see the [LICENSE](LICENSE) file for details.

## Snake Arcade desktop frontend

The Tauri app in `desktop/` uses a local JavaScript interface and the existing
Python game. It runs offline and uses the existing Hall of Fame format and
standalone game's per-user score directory. The original interface is available with
`python src/main.py`.

Build on the OS and architecture you intend to run. Install Rust, Node.js,
Python 3.14, Make, and the [Tauri system prerequisites](https://v2.tauri.app/start/prerequisites/).
From the repository root, run:

```bash
make snake
```

The first run installs the Python and npm dependencies in `desktop/`. To
choose an interpreter, run `make snake PYTHON=python3.14`.

To set up and launch manually with your Python environment active:

```bash
python -m pip install -r requirements.txt pyinstaller==6.22.3
cd desktop
npm ci
npm run dev
```

Use `npm run build` from `desktop/` to build an installer in
`desktop/src-tauri/target/release/bundle/`. The build embeds a PyInstaller
sidecar, so the installed app can run without a separate Python installation.
Set `SNAKE_PYTHON` to an interpreter path if the build should use a different
Python environment.

On Arch Linux, run `npm run build -- --bundles pacman`. Tauri writes a
`PKGBUILD` and its source archive in `desktop/src-tauri/target/release/bundle/pacman/`.
Run `makepkg --cleanbuild` from that directory to create the installable package. If you
already have the package, install it with:

```bash
sudo pacman -U ./snake-arcade-bin-*.pkg.tar.zst
```

The package installs the app icon and launcher entry. Open **Snake Arcade**
under **Games** in your application launcher.
