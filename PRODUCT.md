# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary players are people looking for a quick, familiar desktop arcade game they can replay. They can play solo, share a keyboard with someone nearby, or face the computer. The web showcase serves visitors deciding whether to download the game or run it from source.

## Product Purpose

Snake Game makes it easy to start a round and try again. The desktop game is the primary product. The web showcase gives visitors a real gameplay preview, enough information to choose how to play, and a path to the correct download.

## Positioning

A classic Snake game with three ways to play on the same 30×30 board: single player, local two-player, and Player vs AI. Players can keep the classic rules or vary each round through difficulty, AI behavior, optional lives, and mystery-box power-ups.

## Operating Context

The browser surface is a static showcase. The playable game runs on desktop and uses keyboard controls. Local multiplayer shares one keyboard. The Hall of Fame keeps the top ten scores on the player's machine.

GitHub Releases provides native Linux packages for Arch, Debian, and Fedora, a Linux Nix flake, a Windows build, and macOS builds for Apple silicon and Intel. The standalone Windows ZIP launches the game directly. An auto-update launcher package requires a configured HTTPS update host.

## Capabilities and Constraints

- Normal and Hard control the board challenge. Easy and Smart control the computer opponent in Player vs AI.
- Preserve the distinction between local two-player play and Player vs AI. Online multiplayer is a roadmap item.
- The showcase is plain HTML and CSS with local assets. It must work on a static server.

## Brand Commitments

Use the name Snake Game, the in-game names for modes and settings, and real gameplay when depicting the product.

## Evidence on Hand

- `README.md` describes play, controls, and installation. `src/config.py` and the game code define current behavior.
- `snake.gif` is the original recording. The showcase video, poster, and social card are in `docs/assets/`.

## Product Principles

- Make the first round easy to start and the next round easy to get into.
- Let players choose when they want more challenge or variation.
- Explain how to play and what to download in terms players see in the game and release assets.

## Accessibility & Inclusion

The showcase must work from 320 px wide, support keyboard navigation with visible focus, meet AA contrast, and respect reduced-motion preferences.
