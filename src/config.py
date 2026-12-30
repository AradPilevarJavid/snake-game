import os
import sys
from pathlib import Path
import shutil

VERSION = "1.2.4"

CELL_SIZE = 31
GRID_WIDTH = 30
GRID_HEIGHT = 30
WINDOW_WIDTH = GRID_WIDTH * CELL_SIZE
WINDOW_HEIGHT = GRID_HEIGHT * CELL_SIZE + 60
FPS = 100
BASE_MOVE_DELAY = 120  # increase this number to slow the game down
FAST_MOVE_DELAY = BASE_MOVE_DELAY / 2
MYSTERY_BOX_INTERVAL = 10000
EFFECT_DURATION = 5000


def get_app_dir():
    if getattr(sys, "frozen", False):
        return os.path.dirname(sys.executable)
    return os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def get_data_dir():
    configured = os.environ.get("SNAKE_DATA_DIR")
    if configured:
        data_dir = Path(configured)
    elif getattr(sys, "frozen", False) and sys.platform == "win32" and os.environ.get("LOCALAPPDATA"):
        data_dir = Path(os.environ["LOCALAPPDATA"]) / "SnakeGame" / "data"
    elif getattr(sys, "frozen", False) and sys.platform == "darwin":
        data_dir = Path.home() / "Library" / "Application Support" / "SnakeGame"
    elif getattr(sys, "frozen", False) and sys.platform.startswith("linux"):
        data_home = Path(os.environ.get("XDG_DATA_HOME", ""))
        if not data_home.is_absolute():
            data_home = Path.home() / ".local" / "share"
        data_dir = data_home / "snake-game"
    else:
        data_dir = Path(get_app_dir()) / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    return data_dir


DATA_DIR = get_data_dir()
SCORE_FILE = str(DATA_DIR / "scores.json")


def migrate_legacy_scores():
    destination = Path(SCORE_FILE)
    if destination.exists():
        return
    candidates = [
        Path(get_app_dir()) / "scores.json",
        Path(sys.executable).resolve().parent / "scores.json",
    ]
    for candidate in candidates:
        if candidate.is_file() and candidate != destination:
            try:
                shutil.copy2(candidate, destination)
                return
            except OSError:
                continue


migrate_legacy_scores()
LIVES_OPTIONS = [None, 1, 2, 3, 5]


COLORS = {
    "bg": (30, 30, 30),
    "grid_line": (50, 50, 50),
    "snake1_head": (0, 200, 100),
    "snake1_body": (0, 150, 80),
    "snake2_head": (200, 100, 0),
    "snake2_body": (150, 80, 0),
    "fruit": (220, 50, 50),
    "fruit_leaf": (50, 180, 50),
    "mystery_box": (220, 180, 30),
    "obstacle": (120, 120, 120),
    "text": (240, 240, 240),
    "button": (80, 80, 80),
    "button_hover": (120, 120, 120),
    "button_text": (255, 255, 255),
    "info_bar_bg": (45, 45, 45),
}
