---
inclusion: always
---

# Project structure

The repository currently holds the Kiro template (steering, specs, hooks), MIT license, README, `.gitignore`, and a **placeholder** `index.html`. Application modules below are the intended layout for implementation in Kiro. Create files as you execute `tasks.md`. Do not invent a large framework tree unless the stack in `tech.md` changes.

## Suggested layout (vanilla default)

```text
/
  index.html                 # entry (replace the placeholder)
  LICENSE
  README.md
  .gitignore
  .kiro/
    steering/                # product.md, tech.md, structure.md
    specs/pocong-pomodoro/   # requirements.md, design.md, tasks.md
    hooks/                   # *.json hook definitions
  src/
    css/                     # base theme, layout, motion
    js/
      main.js                # wire UI, timer, pocong, visibility
      timer.js               # pomodoro state machine
      visibility.js          # tab/window leave and return
      pocong.js              # proximity, approach/retreat, scare
      settings.js            # durations and persistence
      audio.js               # unlock on gesture, synthesized scare sting
    assets/
      pocong.svg             # or similar visual
      fonts/                 # self-hosted, OFL-licensed
  tests/                     # node --test unit tests for pure logic
  docs/
    PRD.md                   # product requirements
```

If Vite or a light framework is introduced, keep source under `src/`, keep `.kiro/` at the repo root, and put build output in `dist/` (already gitignored).

## Conventions

- Names: kebab-case for CSS files and assets; camelCase for JS modules and functions
- One concern per module (timer, visibility, pocong, settings, UI entry)
- Do not put application secrets or `.env` files in the repo
- Do not add `.kiro/` to `.gitignore`
- Keep comments short and in English (or bilingual) when they explain non-obvious behavior
- Placeholder or unfinished files should point back to the spec instead of hiding as fake implementations
