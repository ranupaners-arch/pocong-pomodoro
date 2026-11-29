# Design: Pocong Pomodoro

## Overview

Implement a single-page static app. One HTML entry, CSS for the costume and motion, and small JavaScript modules for the timer, visibility, pocong proximity, and settings. There is no server. The design below is the recommended shape for the default vanilla stack in `.kiro/steering/tech.md`. If the stack changes, keep the same state machine and behavior.

This document is a plan, not the implementation. Do not treat the placeholder `index.html` as a finished UI.

## Architecture

```text
                    ┌─────────────────────────┐
                    │          UI             │
                    │  timer, controls,       │
                    │  counts, pocong stage   │
                    └───────────┬─────────────┘
                                │
         ┌──────────────┬───────┴────────┬──────────────┐
         ▼              ▼                ▼              ▼
    Timer engine   Visibility       Pocong          Settings
    (phases,       (hidden tab /    (proximity      (durations,
     countdown,     window blur)     0..1, scare)    counts)
     pause)
         │              │                │              │
         └──────────────┴───────┬────────┴──────────────┘
                                ▼
                         localStorage
```

- **Timer engine:** owns phase (`idle` | `focus` | `shortBreak` | `longBreak`), `running` / `paused`, remaining milliseconds, successful focus streak for long-break scheduling, and whether the current focus session is already disturbed.
- **Visibility:** emits `leave` and `return` based on `document.visibilityState` and window `blur` / `focus`. Be careful not to double-count a single action that fires both `visibilitychange` and `blur`.
- **Pocong:** stores proximity in the range `0` (resting, far / in the corner) to `1` (arrived). While `leave` is true and the timer is in a running focus session, proximity increases over time. On `return`, it decreases. At `1`, trigger scare once and notify the timer.
- **Settings:** read and write durations and counts. Validate before save.

### Session state machine

```text
                  start
   idle ─────────────────────► focus (running)
     ▲                          │  │
     │                     pause│  │leave (pocong approaches)
     │ resume / expire          │  │
     │                          ▼  │
     │                       paused│
     │                          │  │
     │                     resume  │arrival
     │                          ▼  ▼
     │               focus running / disturbed
     │                          │
     │         success expire   │  disturbed (user starts next)
     │                          ▼
     └── shortBreak or longBreak (then back to idle or next focus)
```

Long break after 4 **successful** focus sessions since the last long break. Disturbed sessions do not increment that streak (Requirement 2.5).

## Clock accuracy

Do not use “tick minus one second” as the only source of truth. Store a target end timestamp (`Date.now() + remaining`) when starting or resuming. On each animation or tick, set remaining to `max(0, endAt - Date.now())`. When the tab becomes visible again, recalculate immediately so background throttling does not stall the clock.

## Pocong proximity

Constants (named, in `pocong.js`): `GRACE_MS = 2000` before approach starts, `APPROACH_MS = 30000` for 0 to 1, `RETREAT_MS = 12000` for 1 to 0. Retreat is faster than approach.

Proximity is derived from timestamps (when the user left, when they returned, and the proximity at those moments), not from per-frame steps. This keeps it correct while `requestAnimationFrame` is paused in a hidden tab. If arrival time passed while hidden, process the arrival when the tab becomes visible. Advance proximity on a `requestAnimationFrame` or equivalent clock, based on elapsed time, not on a fixed step per frame only (so it stays consistent if the frame rate changes).

On arrival (`proximity === 1` during running focus):

1. Play the visual sting and sound once.
2. Mark the session disturbed, increment the disturbed count, stop the focus countdown (do not also count it as success).
3. Stay at proximity 1 until the user resets or starts a new session, which returns the pocong to 0.

Suggested presentation: the pocong starts small or distant in a corner and grows / hops closer toward the timer or the center. Keep it readable on a phone (never off-screen).

## UI layout

- Dark background, limited accent color (for example faded cloth-white, aged gold, or deep crimson — pick one palette and use it consistently)
- Large remaining time
- Primary controls: Start / Pause / Resume / Reset
- Visible phase label (Focus, Short break, Long break, Disturbed)
- Successful and disturbed counts
- Settings for the three durations
- Pocong stage that does not cover the primary controls

Copy may be English, Indonesian, or bilingual. Labels must stay short and clear.

## Persistence

Suggested `localStorage` keys (adjust names if needed, keep them namespaced):

- `pocong-pomodoro.durations` — `{ focus, shortBreak, longBreak }` in minutes or milliseconds
- `pocong-pomodoro.counts` — `{ successful, disturbed }`

Do not persist secrets. In-progress countdown may reset on reload (allowed by Requirement 9.4).

## Audio and motion

- `audio.js` owns sound. Default is a synthesized Web Audio sting (no asset file). Create or resume the `AudioContext` on the first Start click.
- Keep the scare sting short (well under two seconds).
- If `prefers-reduced-motion: reduce`, skip or soften the jump-scare animation; still update text state and try the sound if already unlocked.
- Avoid rapid full-screen flashing.

## Error handling

- Invalid settings: reject and keep the last valid value; show a short inline message.
- Missing audio file or autoplay block: log nothing noisy to the user; show the visual + disturbed label.
- Corrupted `localStorage`: fall back to defaults without crashing.

## Testing strategy

Pure logic (`timer.js`, `settings.js`, proximity math) takes time as an injected argument and is unit-tested with `node --test` (no dependencies), under `tests/`. Before calling the app done, also manually verify:

- Start, pause, resume, reset, and expire for focus and both breaks
- Long break appears after 4 successful focuses; a disturbed session does not count
- Leaving the tab during focus approaches the pocong; returning retreats it
- Leaving during a break or while paused does not approach
- Arrival triggers one scare, marks disturbed, and does not loop
- Reload restores durations and counts
- Phone-width layout remains usable
- Reduced-motion path still communicates disturbed state

Also verify: a blur shorter than the grace period does nothing; arrival while the tab is hidden shows the scare on return.

## Deployment

Ship static files. GitHub Pages (or any static host) is enough. After deploy, put the live URL in the README and the Kiroween form.

## Requirements traceability

| Area | Requirements |
| --- | --- |
| Costume, layout, motion | 1, 8 |
| Phases, defaults, long break | 2, 3 |
| Settings | 4, 9 |
| Counts | 5 |
| Visibility + proximity | 6 |
| Scare and disturbed | 7 |
| Client-only, no secrets | 9 |
| Keep `.kiro` and MIT | 10 |
