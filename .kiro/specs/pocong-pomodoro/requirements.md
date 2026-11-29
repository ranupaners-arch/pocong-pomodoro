# Requirements: Pocong Pomodoro

## Introduction

Pocong Pomodoro is a static, client-side web app: a Pomodoro focus timer with an Indonesian folklore costume. A pocong sits in a corner of the screen. During an active focus session, if the user leaves the tab or window, the pocong slowly approaches. If they return in time, it retreats. If it arrives, a subtle jump-scare and a short sound play, and that focus session is marked disturbed.

This document states required behavior in EARS notation. Implementation details live in `design.md`. Work items live in `tasks.md`.

## Requirements

### Requirement 1: Costume and first impression

**User Story:** As a visitor, I want the app to look like an Indonesian-horror focus timer at first glance, so that the Costume Contest theme is obvious.

#### Acceptance Criteria

1. WHEN the app loads THE SYSTEM SHALL present a dark, spooky interface with a visible timer area and a pocong visual in a screen corner (or an equally clear stage that remains visible on a phone).
2. WHEN the app is shown to a first-time user THE SYSTEM SHALL make it possible to start a focus session in one primary action, without an account or signup.
3. THE SYSTEM SHALL use typography and contrast that stay readable on a dark background, including timer digits and control labels.

### Requirement 2: Pomodoro phases and defaults

**User Story:** As a student, I want classic Pomodoro phases with sensible defaults, so that I can start focusing immediately.

#### Acceptance Criteria

1. THE SYSTEM SHALL provide three session types: focus, short break, and long break.
2. WHEN the user has not changed durations THE SYSTEM SHALL use 25 minutes for focus, 5 minutes for a short break, and 15 minutes for a long break.
3. WHEN a focus session completes successfully (the timer reaches zero without the pocong arriving) THE SYSTEM SHALL start the next appropriate break: a long break after every 4 successfully completed focus sessions since the last long break, otherwise a short break.
4. WHEN a short or long break reaches zero THE SYSTEM SHALL be ready to start the next focus session and SHALL communicate that the break ended.
5. IF a focus session is marked disturbed THE SYSTEM SHALL NOT count that session toward the 4 successful focuses required for a long break.

### Requirement 3: Timer controls

**User Story:** As a user, I want to start, pause, resume, and reset the timer, so that I stay in control of the session.

#### Acceptance Criteria

1. WHEN the user starts a session THE SYSTEM SHALL count down from the duration of the current session type and display the remaining time in minutes and seconds.
2. WHEN the user pauses an active session THE SYSTEM SHALL freeze the remaining time and keep the current session type.
3. WHEN the user resumes a paused session THE SYSTEM SHALL continue from the remaining time.
4. WHEN the user resets THE SYSTEM SHALL return the current session type to its full duration, clear in-progress pocong approach for that session, and leave the timer inactive until started again.
5. WHILE a session is running THE SYSTEM SHALL keep the remaining time reasonably accurate even if the tab is in the background (compensate for timer drift; do not rely only on an unadjusted `setInterval`).
6. WHEN remaining time reaches zero THE SYSTEM SHALL stop the countdown and clearly indicate that the session completed.

### Requirement 4: Duration settings

**User Story:** As a user, I want to change focus and break lengths, so that the timer matches how I study.

#### Acceptance Criteria

1. THE SYSTEM SHALL let the user edit the focus, short-break, and long-break durations.
2. WHEN the user saves valid durations THE SYSTEM SHALL persist them in the browser and use them for later sessions on the same browser.
3. IF the user enters a non-positive or non-numeric duration THE SYSTEM SHALL reject the change and keep the last valid value.
4. WHEN durations are changed during an active session THE SYSTEM SHALL apply the new duration from the next started session, or document and implement one consistent rule (do not silently change the remaining time without a clear UI).

### Requirement 4a: Duration presets

#### Acceptance Criteria

1. THE SYSTEM SHALL offer presets (25/5/15 and 50/10/20) that fill the duration fields without saving them.
2. THE SYSTEM SHALL NOT claim that any duration is scientifically proven.

### Requirement 5: Session counting

**User Story:** As a user, I want to see how many focus sessions I finished and how many were disturbed, so that I can tell whether I actually stayed focused.

#### Acceptance Criteria

1. THE SYSTEM SHALL display a count of successfully completed focus sessions.
2. THE SYSTEM SHALL display a count of disturbed focus sessions (pocong arrived before the timer reached zero).
3. WHEN a focus session reaches zero without the pocong arriving THE SYSTEM SHALL increment the successful count.
4. WHEN the pocong arrives during a focus session THE SYSTEM SHALL increment the disturbed count and SHALL NOT increment the successful count for that session.
5. THE SYSTEM SHALL persist these counts in the browser so they survive a reload, and SHALL offer a clear way to reset counts.

### Requirement 6: Pocong presence and movement

**User Story:** As a user, I want a pocong that reacts to whether I stay on the page during focus, so that leaving the session feels like the ghost is closing in.

#### Acceptance Criteria

1. THE SYSTEM SHALL show a pocong visual in a corner (or fixed stage) throughout the app, including on a narrow mobile viewport.
2. WHILE no focus session is active (idle, paused, or a break) THE SYSTEM SHALL NOT advance the pocong toward the user because of tab or window leave.
3. WHEN a focus session is active and the user leaves the tab or the window THE SYSTEM SHALL gradually increase the pocong's proximity (slow approach). The approach SHALL take a noticeable stretch of time — long enough to come back — not an instant teleport.
4. WHEN a focus session is active and the user returns before the pocong arrives THE SYSTEM SHALL gradually decrease proximity (retreat). Retreat may be faster than approach, but SHALL still be animated, not a pop.
5. WHEN the user pauses or resets during an approach THE SYSTEM SHALL stop approaching. On reset, proximity SHALL return to the resting position.
6. THE SYSTEM SHALL treat both a hidden tab (Page Visibility) and a lost window focus as "leave" events during focus.
7. WHEN the user leaves during a focus session THE SYSTEM SHALL wait a short grace period (2 seconds) before the pocong starts approaching, so a momentary blur does not trigger it. Returning within the grace period SHALL have no effect.
8. WHEN the user pauses a focus session while the pocong is approaching THE SYSTEM SHALL freeze proximity at its current value. WHEN the session is resumed and the user is on the page THE SYSTEM SHALL retreat the pocong.

### Requirement 7: Arrival, jump-scare, and disturbed state

**User Story:** As a user, I want a brief, stylized scare if the pocong reaches me, and I want that session marked as disturbed, so that the consequence is clear without wrecking the app.

#### Acceptance Criteria

1. WHEN pocong proximity reaches its maximum during a focus session THE SYSTEM SHALL play a subtle jump-scare (short visual sting) and a short sound, then mark that focus session as disturbed.
2. THE SYSTEM SHALL end or lock that focus session so the same arrival cannot retrigger the scare in a loop until the user starts a new session.
3. THE SYSTEM SHALL make the disturbed state visible in the UI (label or equivalent), not only in a console log.
4. THE SYSTEM SHALL start sound only after the user has gestured in the page (for example, pressing Start), so the scare is not blocked silently by autoplay policy. IF audio cannot play THE SYSTEM SHALL still show the visual scare and the disturbed state.
5. WHEN the user prefers reduced motion THE SYSTEM SHALL reduce or skip violent motion and still communicate arrival with text (and audio if allowed).
6. THE SYSTEM SHALL keep the scare stylized and brief (under about 1.5 seconds). It SHALL NOT use flashing patterns that are likely to be harmful.
7. IF the pocong's arrival time passes while the tab is hidden THE SYSTEM SHALL mark the session disturbed and show the scare when the page becomes visible again, not while it is hidden.
8. WHEN a focus session is disturbed THE SYSTEM SHALL return to a ready-to-start focus state (no automatic break) once the user presses Start or Reset.

### Requirement 8: Presentation and responsiveness

**User Story:** As a user on a laptop or a phone, I want a dark, readable, smooth interface, so that I can use the timer comfortably.

#### Acceptance Criteria

1. THE SYSTEM SHALL use a dark visual theme consistent with a horror costume, without hiding primary controls.
2. WHEN the viewport is a typical phone width THE SYSTEM SHALL keep the timer, primary controls, and pocong usable without requiring landscape mode.
3. THE SYSTEM SHALL animate proximity changes smoothly when motion is allowed.
4. THE SYSTEM SHALL provide visible focus states for interactive controls.

### Requirement 9: Client-only operation

**User Story:** As a user, I want the app to work from static hosting without an account, so that I can open a URL and start.

#### Acceptance Criteria

1. THE SYSTEM SHALL run entirely in the browser with no required backend.
2. THE SYSTEM SHALL NOT require the user to sign in.
3. THE SYSTEM SHALL NOT store or ship API keys, tokens, or other secrets.
4. WHEN the user reloads the page THE SYSTEM SHALL restore saved durations and session counts from `localStorage` (or an equivalent client store). An in-progress countdown may reset; if it is restored, the UI SHALL make that obvious.

### Requirement 10: Open implementation for Kiroween

**User Story:** As a hackathon judge or later contributor, I want the Kiro artifacts and license to stay in the public repo, so that the project meets submission rules and can be rebuilt.

#### Acceptance Criteria

1. THE SYSTEM'S repository SHALL keep a `/.kiro` directory at the root, including steering, this spec, and hooks, and SHALL NOT list `.kiro` in `.gitignore`.
2. THE SYSTEM'S repository SHALL remain public and licensed under MIT.

### Requirement 11: Intention (niat)

**User Story:** As a student, I want to name what I am working on before a focus session, so that the session has one clear task, as in the original Pomodoro technique.

#### Acceptance Criteria

1. THE SYSTEM SHALL offer an optional single-line intention field before a focus session starts.
2. IF the field is empty THE SYSTEM SHALL still start the session with one action.
3. WHEN a focus session is running or paused THE SYSTEM SHALL show the intention in the status text and SHALL NOT allow editing it.
4. WHEN a focus session completes successfully THE SYSTEM SHALL clear the field for the next session. WHEN a session is disturbed THE SYSTEM SHALL keep it so the same task can be retried.
5. THE SYSTEM SHALL limit the intention to 80 characters and SHALL render it as plain text.

### Requirement 12: Tali pocong (cycle tracker)

**User Story:** As a user, I want to see how far I am through the four-focus cycle as a part of the pocong's story, so that progress means more than a number.

#### Acceptance Criteria

1. THE SYSTEM SHALL show four items: three ties (head, neck, feet) and the shroud, drawn as tied or untied.
2. WHEN a focus session completes successfully THE SYSTEM SHALL untie the next item. WHEN the fourth is untied THE SYSTEM SHALL start the long break with all items untied.
3. THE SYSTEM SHALL NOT untie anything for a disturbed session.
4. WHEN the long break ends THE SYSTEM SHALL show all items tied again for the new cycle.
5. THE SYSTEM SHALL expose each item's tied or untied state to assistive technology as text, not only by color or shape.

### Requirement 13: Interruption note

**User Story:** As a student, I want to note why I left during focus, so that I can see whether my distractions come from me or from outside, as the original Pomodoro technique suggests.

#### Acceptance Criteria

1. WHEN the user returns during a running focus session after being away longer than the grace period THE SYSTEM SHALL offer two choices (own distraction, outside interruption) and a way to skip.
2. THE SYSTEM SHALL NOT block the timer or require an answer, and SHALL dismiss the prompt on its own after a short time.
3. WHEN the user answers THE SYSTEM SHALL add one to the matching tally and persist the tallies in `localStorage`.
4. THE SYSTEM SHALL include the tallies in the counts reset.
