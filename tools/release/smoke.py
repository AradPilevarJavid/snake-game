"""Check that a packaged game initializes its renderer and reports healthy."""

import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import time


def main(command):
    with TemporaryDirectory() as directory:
        root = Path(directory)
        health = root / "health"
        environment = dict(
            os.environ,
            SDL_VIDEODRIVER="dummy",
            SDL_AUDIODRIVER="dummy",
            SNAKE_DATA_DIR=str(root / "data"),
        )
        with subprocess.Popen(
            [*command, "--update-health-file", str(health), "--update-health-token", "ready"],
            env=environment,
        ) as game:
            try:
                deadline = time.monotonic() + 45
                while time.monotonic() < deadline:
                    if health.is_file() and health.read_text(encoding="utf-8") == "ready":
                        print("Game reported healthy startup.")
                        return
                    if game.poll() is not None:
                        raise SystemExit(f"Game exited before reporting health ({game.returncode}).")
                    time.sleep(0.1)
                raise SystemExit("Game did not report healthy startup within 45 seconds.")
            finally:
                if game.poll() is None:
                    game.terminate()
                    try:
                        game.wait(timeout=5)
                    except subprocess.TimeoutExpired:
                        game.kill()


if __name__ == "__main__":
    main(sys.argv[1:])
