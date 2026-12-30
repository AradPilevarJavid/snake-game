"""Verify the bundled Snake Arcade engine starts and speaks the game protocol."""

import argparse
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("engine", type=Path)
    parser.add_argument("version")
    args = parser.parse_args()
    requests = (
        {"action": "setup"},
        {"action": "start", "mode": "ai", "difficulty": "hard", "ai": "smart", "lives": [None, 3]},
    )
    with TemporaryDirectory() as directory:
        process = subprocess.run(
            [str(args.engine.resolve())],
            input="".join(json.dumps(request) + "\n" for request in requests),
            text=True,
            encoding="utf-8",
            stdout=subprocess.PIPE,
            env=dict(os.environ, SNAKE_DATA_DIR=directory),
            timeout=45,
            check=True,
        )
        setup, match = (json.loads(line)["data"] for line in process.stdout.splitlines())
        if setup["version"] != args.version or (setup["width"], setup["height"]) != (30, 30):
            raise SystemExit(f"Unexpected game configuration: {setup}")
        if len(match["snakes"]) != 2 or not match["obstacles"] or match["snakes"][1]["lives"] != 3:
            raise SystemExit("Engine failed to start the configured round.")
        print(f"Snake Arcade {setup['version']} engine started a Hard round with Smart AI.")


if __name__ == "__main__":
    main()
