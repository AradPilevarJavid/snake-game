"""JSON-line adapter between the desktop interface and the Python game."""

import json
import os
import sys
import time
from types import SimpleNamespace

os.environ["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"

import scoreboard
from ai import AI_OPTIONS
from config import BASE_MOVE_DELAY, FAST_MOVE_DELAY, GRID_HEIGHT, GRID_WIDTH, LIVES_OPTIONS, VERSION
from game import DIR_VECTORS, Game


class SoundEvent:
    def __init__(self, events, kind):
        self.events = events
        self.kind = kind

    def play(self):
        self.events.append(self.kind)


class DesktopSession:
    def __init__(self):
        self.game = None
        self.last_move = 0
        self.sounds = []
        self.saved_players = set()

    def handle(self, request):
        action = request.get("action")
        now = time.monotonic_ns() // 1_000_000
        game = self.game

        if action == "setup":
            return {
                "version": VERSION, "width": GRID_WIDTH, "height": GRID_HEIGHT,
                "lives": LIVES_OPTIONS, "ai": AI_OPTIONS,
            }
        if action == "scores":
            return scoreboard.load_scores()
        if action == "start":
            mode = request.get("mode")
            difficulty = request.get("difficulty")
            ai = request.get("ai")
            lives = request.get("lives")
            players = 1 if mode == "solo" else 2
            if (
                mode not in ("solo", "local", "ai")
                or difficulty not in ("normal", "hard")
                or ai not in {option["id"] for option in AI_OPTIONS}
                or not isinstance(lives, list)
                or len(lives) != players
                or any(life not in LIVES_OPTIONS for life in lives)
            ):
                raise ValueError("Invalid game settings.")
            sound = SimpleNamespace(
                sound_hit=SoundEvent(self.sounds, "hit"),
                sound_eat=SoundEvent(self.sounds, "eat"),
                sound_mystery=SoundEvent(self.sounds, "mystery"),
            )
            self.sounds.clear()
            self.saved_players.clear()
            self.game = Game(difficulty, players, sound, mode == "ai", ai, lives)
            self.game.last_mystery_box_time = now
            self.last_move = now
            return self.snapshot(now)

        if game is None:
            raise ValueError("Start a game first.")
        if action == "pause":
            game.pause_toggle(now)
        elif action == "save":
            self.save_score(request)
        elif action == "tick":
            if not game.paused and not game.game_over:
                for index, direction in enumerate(request.get("directions", [])[:2]):
                    if index < (1 if game.ai_enabled else game.players) and direction in DIR_VECTORS:
                        game.set_direction(index, direction)
                delay = FAST_MOVE_DELAY if game.snakes[0].is_fast(now) else BASE_MOVE_DELAY
                if now - self.last_move >= delay:
                    if game.ai_enabled:
                        game.set_direction(1, game.get_ai_direction(1, now))
                    game.update(now)
                    self.last_move = now
        else:
            raise ValueError("Unknown desktop command.")
        return self.snapshot(now)

    def save_score(self, request):
        game = self.game
        index = request.get("player")
        name = request.get("name")
        players = 1 if game.ai_enabled else game.players
        if not game.game_over or type(index) is not int or not 0 <= index < players:
            raise ValueError("This player cannot save a score yet.")
        if index in self.saved_players or game.snakes[index].score <= 0:
            raise ValueError("There is no new score to save.")
        if not isinstance(name, str) or not name.isprintable() or not 1 <= len(name.strip()) <= 15:
            raise ValueError("Enter a name between 1 and 15 characters.")
        scoreboard.add_score(
            name.strip(), game.snakes[index].score, game.players,
            game.get_result_for_snake(index), game.difficulty,
        )
        self.saved_players.add(index)

    def snapshot(self, now):
        game = self.game
        effective = game.get_effective_time(now)
        state = {
            "snakes": [{
                "segments": list(snake.segments),
                "direction": snake.direction,
                "score": snake.score,
                "alive": snake.alive,
                "lives": snake.lives_remaining,
                "fast": snake.is_fast(effective),
                "invincible": game.is_snake_invincible(snake, effective),
                "saved": index in self.saved_players,
                "result": game.get_result_for_snake(index),
            } for index, snake in enumerate(game.snakes)],
            "fruit": game.fruit,
            "box": game.mystery_box if game.mystery_box_active else None,
            "obstacles": sorted(game.obstacles),
            "paused": game.paused,
            "over": game.game_over,
            "win": game.win,
            "winner": game.winner,
            "popup": game.score_popup[0] if game.score_popup and effective < game.score_popup[1] else None,
            "sounds": list(self.sounds),
        }
        self.sounds.clear()
        return state


def main():
    session = DesktopSession()
    for line in sys.stdin:
        try:
            request = json.loads(line)
            if not isinstance(request, dict):
                raise ValueError("Invalid desktop request.")
            reply = {"data": session.handle(request)}
        except (ValueError, TypeError, OSError) as error:
            reply = {"error": str(error)}
        print(json.dumps(reply, separators=(",", ":"), ensure_ascii=True), flush=True)


if __name__ == "__main__":
    main()
