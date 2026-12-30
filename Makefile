PYTHON ?= python
DESKTOP_VENV := desktop/.venv

ifeq ($(OS),Windows_NT)
DESKTOP_PYTHON := $(DESKTOP_VENV)/Scripts/python.exe
else
DESKTOP_PYTHON := $(DESKTOP_VENV)/bin/python
endif

.PHONY: snake
snake: export SNAKE_PYTHON = $(abspath $(DESKTOP_PYTHON))
snake: $(DESKTOP_VENV)/.ready desktop/node_modules/.ready
	npm --prefix desktop run dev

$(DESKTOP_PYTHON):
	"$(PYTHON)" -m venv "$(DESKTOP_VENV)"

$(DESKTOP_VENV)/.ready: requirements.txt Makefile | $(DESKTOP_PYTHON)
	"$(DESKTOP_PYTHON)" -m pip install -r requirements.txt pyinstaller==6.22.3
	"$(DESKTOP_PYTHON)" -c "from pathlib import Path; Path('$@').touch()"

desktop/node_modules/.ready: desktop/package.json desktop/package-lock.json
	npm --prefix desktop ci
	node -e "require('node:fs').closeSync(require('node:fs').openSync('$@', 'a'))"
