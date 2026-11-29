# Implementation plan: Pocong Pomodoro

Execute these tasks in Kiro, in order unless a later task is clearly unblocked. Check boxes off as you finish. This list is the implementation plan only — do not start by rewriting the already-committed template files unless a task says to update them.

The placeholder `index.html` is empty on purpose. Replace it with a real shell in task 1.

- [ ] 1. Replace the placeholder with an app shell
  - Turn `index.html` into a semantic, dark, mobile-friendly skeleton: timer display, phase label, Start / Pause / Resume / Reset, session counts, duration settings, and a pocong stage
  - Add CSS for the dark costume theme, readable type, and layout; no timer logic yet
  - Follow `.kiro/steering/structure.md` for file placement
  - _Requirements: 1.1, 1.2, 1.3, 8.1, 8.2, 8.4_

- [ ] 2. Implement the timer engine
  - Build the phase state machine (idle, focus, short break, long break) with default 25 / 5 / 15 durations
  - Support start, pause, resume, and reset
  - Drive remaining time from an end timestamp so background tabs stay accurate
  - After a successful focus, start a short break, or a long break after 4 successful focuses
  - Wire the engine to the UI digits and phase label
  - Add `node --test` unit tests for the pure timer logic (time is injected)
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

- [ ] 3. Persist durations and session counts
  - Let the user edit the three durations, validate input, and persist in `localStorage`
  - Count successful vs disturbed focus sessions, show both, persist them, and allow a reset of counts
  - Do not count a disturbed session as successful or toward the long-break streak
  - Restore durations and counts on reload
  - _Requirements: 2.5, 4.1, 4.2, 4.3, 4.4, 5.1, 5.2, 5.3, 5.4, 5.5, 9.4_

- [ ] 4. Detect tab and window leave / return
  - Use the Page Visibility API and window blur/focus
  - Deduplicate overlapping events
  - Expose a simple leave/return signal for the pocong module
  - _Requirements: 6.6_

- [ ] 5. Animate pocong proximity
  - Place a pocong visual in the stage (SVG or image is fine)
  - Map proximity 0..1 to a clear approach (position and/or scale)
  - Approach only while a focus session is running and the user is away; retreat on return; stop on pause; reset to 0 on session reset or a new session
  - Use elapsed time so motion is smooth and consistent; honor `prefers-reduced-motion`
  - Apply the 2 s grace period and freeze proximity on pause; add unit tests for proximity math
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.7, 6.8, 8.3, 7.5_

- [ ] 6. Handle arrival, scare, and disturbed state
  - When proximity hits 1 during focus: play a brief visual sting and a short sound once, mark the session disturbed, update counts, and prevent a retrigger loop
  - Put sound in `audio.js`: prime on Start (user gesture), play a synthesized sting; if sound fails, still show the visual and the disturbed label
  - If arrival happened while the tab was hidden, show the scare when it becomes visible
  - Keep the scare stylized and brief; no harsh flashing
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 5.4_

- [ ] 7. Polish, manual QA, and README run/deploy notes
  - Walk the manual test list in `design.md`
  - Confirm there is no backend and no secrets, and that `.kiro` is still tracked
  - Update the README with the actual run command and, when it exists, the public app URL
  - _Requirements: 8, 9, 10_
