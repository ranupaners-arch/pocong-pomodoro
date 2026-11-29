# Pocong Pomodoro

A spooky focus timer inspired by the **pocong**, a shrouded ghost from Indonesian folklore. Start a Pomodoro session, stay on the page, and the pocong keeps its distance. Switch tabs or leave the window during a focus session, and it slowly hops closer. Come back in time and it retreats. Let it arrive, and a subtle jump-scare marks the session as disturbed.

**Kiroween 2026** entry — category **Costume Contest** (Indonesian horror theme). Eligible for **Best Student Project: Costume Contest**.

> **Repo status:** the app is implemented (timer, settings, session counts, pocong approach and retreat, jump-scare, disturbed state). Remaining before submission: public deploy URL, demo video, and the Kiro write-up. Product details are in [`docs/PRD.md`](docs/PRD.md).

---

**ID:** Timer fokus bertema horor Indonesia. Selama sesi fokus, kalau kamu pindah tab atau window, pocong pelan-pelan mendekat. Balik fokus, dia mundur. Kalau sampai dekat: jump-scare halus + suara, sesi ditandai terganggu. App-nya sudah berjalan; sisa: URL publik, video demo, dan write-up.

## Features

- Pomodoro timer: **25 minutes** focus, **5 minutes** short break, **15 minutes** long break (long break after every 4 completed focus sessions)
- Start, pause, resume, and reset
- Adjustable durations, persisted in the browser
- Session counter (completed focus sessions; disturbed sessions are counted separately)
- Pocong visual in a screen corner
- During **focus** only: leaving the tab or window makes the pocong approach (after a 2 s grace period, about 30 s to arrive); returning makes it retreat (about 12 s)
- If the pocong reaches the user: subtle jump-scare (about 1.4 s), short synthesized sound, session marked **disturbed**
- `prefers-reduced-motion`: no hop, zoom, or shake; arrival is shown as a text card
- Dark UI, spooky but readable typography, smooth motion, mobile-friendly
- Client-side only — no backend, no accounts, no secrets

## Default stack

Default (documented in `.kiro/steering/tech.md`, changeable in Kiro if needed):

- Static web app: **vanilla HTML, CSS, and JavaScript**
- No build step and no dependencies. `npm` is only used for scripts
- Browser **Page Visibility API** (and focus/blur) for tab/window changes
- `localStorage` for settings and session counts
- Web Audio for the scare sound (no audio files)
- `node --test` for unit tests of the pure logic
- Static hosting (for example GitHub Pages)

Do not add a backend or commit secrets.

## What's in this repo

| Path | Purpose |
| --- | --- |
| `LICENSE` | MIT |
| `README.md` | Project overview and how to work in Kiro |
| `.gitignore` | Ignores `node_modules`, `.env`, `dist` / `build` — **does not** ignore `.kiro` |
| `.kiro/steering/` | Persistent product, stack, and structure guidance for Kiro |
| `.kiro/specs/pocong-pomodoro/` | Spec-driven plan: `requirements.md`, `design.md`, `tasks.md` |
| `.kiro/hooks/` | Example agent hook (spec-consistency reminder) |
| `index.html` | App entry |
| `src/` | `css/` theme and motion, `js/` modules (timer, visibility, pocong, settings, audio, main), `assets/` |
| `tests/` | Unit tests for timer, settings, visibility, and pocong logic |
| `docs/PRD.md` | Product requirements document |

**Do not add `.kiro` or its subfolders to `.gitignore`.** The `/.kiro` directory at the repo root must remain visible in the public GitHub repository. That is a Kiroween submission requirement.

## Getting started

### 1. Pull the template

```bash
git clone https://github.com/ranupaners-arch/pocong-pomodoro.git
cd pocong-pomodoro
```

If the folder already exists:

```bash
cd pocong-pomodoro
git pull
```

### 2. Open the project in Kiro

Open this folder in **Kiro IDE** or start a session with **Kiro CLI**. Build the app **in Kiro**, not in another coding agent — Kiroween requires that the project is planned and built with Kiro.

The workspace steering files in `.kiro/steering/` load automatically. Specs live under `.kiro/specs/pocong-pomodoro/`.

### 3. Implement from the spec

In Kiro, open the **Pocong Pomodoro** spec and execute tasks in `.kiro/specs/pocong-pomodoro/tasks.md` in order (or use Kiro's task runner). Follow:

1. [requirements.md](.kiro/specs/pocong-pomodoro/requirements.md) — what to build (EARS)
2. [design.md](.kiro/specs/pocong-pomodoro/design.md) — how to structure it
3. [tasks.md](.kiro/specs/pocong-pomodoro/tasks.md) — implementation checklist

A short prompt you can paste into Kiro:

```
Implement Pocong Pomodoro from the existing spec.
Follow .kiro/specs/pocong-pomodoro/ (requirements, design, tasks) and .kiro/steering/.
Work through tasks.md in order. Do not ignore or delete .kiro. Do not add a backend or secrets.
```

### 4. Run it locally

```bash
npm run serve      # python3 -m http.server 8000, then open http://localhost:8000
npm test           # unit tests, no dependencies to install
```

Use a local server (not `file://`) because the app uses ES modules.

Quick way to see the scare: start a focus session and switch to another tab for about 35 seconds.

### 5. Deploy (before submission)

Host the static build so there is a **public, working app URL** (for example GitHub Pages). Add that URL to the README and to the Kiroween submission form.

## How this project uses Kiro

This template is set up for Kiro's [spec-driven workflow](https://kiro.dev/docs/specs/), [steering](https://kiro.dev/docs/steering/), and [hooks](https://kiro.dev/docs/hooks/).

### Steering (`.kiro/steering/`)

Always-on project context:

- `product.md` — purpose, users, tone, and feature boundaries
- `tech.md` — default stack and constraints (static, no backend)
- `structure.md` — suggested file layout and naming

Foundation files use `inclusion: always`. If you change the stack in Kiro, update `tech.md` and `structure.md` first.

### Specs (`.kiro/specs/pocong-pomodoro/`)

Requirements → design → tasks, in [EARS](https://kiro.dev/docs/specs/feature-specs/) notation. Keep these files in git as you implement; they are part of the Kiroween write-up evidence.

### Hooks (`.kiro/hooks/`)

`spec-consistency.json` is an example **agent** hook in the official `.kiro/hooks/*.json` `v1` schema ([docs](https://kiro.dev/docs/hooks/)). It triggers on `PostFileSave` for app source files and asks Kiro to check the change against the spec and steering.

Notes you may need to adjust in Kiro:

- **Agent hooks consume Kiro credits.** If it feels noisy or expensive, set `"enabled": false` on the hook, tighten the `matcher`, or edit the prompt in the Hooks panel.
- File hooks fire on **agent** file changes, not necessarily every manual save. See [hook triggers](https://kiro.dev/docs/hooks/types/).
- You can add more hooks in Kiro (for example a command hook to lint on save) if you introduce a toolchain later.

## Kiroween 2026 submission checklist

Verify the latest rules on the official [Kiroween Devpost](https://kiroween.devpost.com/) page before you submit. At template creation, the project is expected to meet:

- [ ] Built **in Kiro** (IDE / CLI / Web). Other agents do not count as building with Kiro.
- [ ] GitHub repo is **public**, **open source**, and includes a **LICENSE** (this repo uses MIT).
- [ ] `/.kiro` is at the **repository root** and is **committed** (specs, steering, hooks). It is **not** in `.gitignore`.
- [ ] The app itself is implemented, and there is a **working public app URL**.
- [ ] Submission includes a project description and a **YouTube demo under 3 minutes**.
- [ ] Write-up explains how you used Kiro (specs, steering, hooks, and so on).
- [ ] Project is new and built during the hackathon window.
- [ ] If eligible, check **Best Student Project: Costume Contest**.
- [ ] Submit before the official deadline (**4 Dec 2026, 2:00 PM PT** / **5 Dec 2026, 05:00 WIB**). Confirm the live Devpost countdown.

Leftover Kiro credits after the hackathon stay in the Kiro account until they expire (see the official credit page).

## Assets and credits

- Pocong, kamboja, kawung-style pattern, and rope-tie icons are original drawings made for this project (MIT).
- Display font: [Almendra](https://fonts.google.com/specimen/Almendra) by Ana Sanfelippo, licensed under the SIL Open Font License 1.1. The license text is in `src/assets/fonts/OFL.txt`.
- Research notes on similar apps, the original Pomodoro technique, and the folklore are in [`docs/RESEARCH.md`](docs/RESEARCH.md).

## License

[MIT](LICENSE) © 2026 Ranupane Rimba Argana
