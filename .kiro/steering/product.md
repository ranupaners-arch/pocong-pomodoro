---
inclusion: always
---

# Product: Pocong Pomodoro

Pocong Pomodoro is a client-side web app: a Pomodoro focus timer dressed in Indonesian horror folklore (the pocong). It is being built for **Kiroween 2026**, category **Costume Contest**.

## Purpose

Help students and anyone studying online stay on the current tab during a focus session. A normal timer is easy to ignore. Here, leaving the page has a visible consequence: the pocong slowly approaches. Returning in time makes it retreat. That metaphor should feel playful and a little haunting, never cruel or unusable.

## Target users

- Students who lose focus when studying in a browser
- Anyone who wants a short, atmospheric Pomodoro with a clear costume theme
- Hackathon judges who should immediately read "Indonesian folklore + focus timer"

## Key features (scope)

In scope:

- Timer with focus / short break / long break, pause, resume, reset, and editable durations
- Session counting, including sessions marked disturbed
- Pocong visual in a corner; approach on leave, retreat on return, only during an active **focus** session
- Subtle jump-scare + short sound when the pocong arrives; that focus session is marked disturbed
- Dark, spooky, readable, mobile-friendly UI

Out of scope for this submission (do not expand unless the owner asks):

- Accounts, sync, or any backend
- Social features, leaderboards, or accounts
- Native mobile apps
- Blocking or closing other tabs for the user
- Graphic or distressing horror; keep the scare stylized and brief

## Tone and UX

- Costume first: the pocong and a dark Indonesian-horror atmosphere should be obvious in the first seconds
- Spooky typography and palette, but text and timer digits must stay readable
- Blood is allowed as a stylized backdrop (dark drips and stains, static, behind content). No gore, wounds, or figures
- Motion is smooth; the approach is gradual, not a constant strobe
- The jump-scare is a short sting, not a long shock video
- Respect `prefers-reduced-motion`: reduce or skip violent motion, still communicate state in text
- Sound starts only after a user gesture (browser autoplay rules)
- Indonesian flavor is welcome in copy and visuals; UI chrome may be bilingual or English with Indonesian accents

## Success

A first-time visitor can start a focus session in one action, understands why the pocong moves when they leave, and can finish or reset without confusion. The repo keeps `/.kiro` committed and remains static-hostable.
