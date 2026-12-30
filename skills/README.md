# Skills

Agent skills available to this project. Each directory is a self-contained
skill: an entry point (`SKILL.md` or `AGENTS.md`), supporting reference files,
and the license it ships under.

## Index

| Directory | What it is for | Load when |
|---|---|---|
| `frontend-production-engineer/` | Production frontend craft: layout and typography, design tokens, accessibility, keyboard and focus, motion, media delivery, performance budgets, metadata and social cards, copy, observability, and the checks that gate a release. Written for a Next.js / React / Django stack, but its principle layer is framework-agnostic. | Any browser-facing work: the GitHub Pages showcase, HTML/CSS, accessibility reviews, visual or copy review of a page. |
| `git-authoring/` | Conventional Commits, commit and file selection, pull-request titles and descriptions, release notes, PR review, and repository operations (branch, rebase, squash, revert, conflict, reflog recovery). | The user is about to commit, asks for a message or PR text, asks for a release note, or asks for git operations. |
| `claude_skills/` | Third-party skill collection (Anthropic skills plus partners): documents, PDFs, slides, spreadsheets, artifact building, MCP servers, skill authoring, brand and theme work, and more. | A task matches a specific skill inside it; read that skill's `SKILL.md` first. See `claude_skills/README.md` and `claude_skills/THIRD_PARTY_NOTICES.md`. |

## How to load a skill

1. Read the skill's entry point in full: `SKILL.md` (frontend and git
   bundles also ship `AGENTS.md`, `GEMINI.md`, `README.md`, and
   `SELF-IMPROVEMENT.md`).
2. Follow its router to only the reference files the current task needs. Do
   not load a whole `references/` directory "just in case".
3. Prefer the skill's pinned commands and checks over memory. If the skill
   and the project's `AGENTS.md` disagree, `AGENTS.md` wins on project facts
   and scope; the skill wins on craft and process.

## Provenance and licensing

These bundles are vendored copies, not rewritten for this project.

- `frontend-production-engineer` — MIT, see its `LICENSE`.
- `git-authoring` — MIT, see its `LICENSE`.
- `claude_skills` — mixed licenses per skill; see each `LICENSE.txt` and
  `THIRD_PARTY_NOTICES.md`.

Keep the `LICENSE` / `LICENSE.txt` / notices files with the skills when you
copy or update them. When updating a bundle, replace the directory as a whole
so references and license files stay in sync.
