---
inclusion: always
---

# Technology

## Default stack

This is the default, not a hard lock. If the owner changes direction in Kiro (for example a light framework), update this file and `structure.md` before generating a lot of code.

- **Runtime:** static web app, runs entirely in the browser
- **Languages:** HTML, CSS, and vanilla JavaScript
- **Build (optional):** none required. A lightweight tool such as Vite may be added later for a dev server or if a framework is introduced
- **State and settings:** `localStorage` only
- **Tab / window leave detection:** Page Visibility API (`visibilitychange` / `document.hidden`). Also listen to `window` `blur` / `focus` so leaving the window without hiding the tab still counts
- **Motion:** CSS (and SVG if useful). A canvas is allowed if it stays maintainable; do not add a heavy game engine
- **Sound:** short static audio file or Web Audio sting, triggered only after a user gesture
- **Hosting:** static (GitHub Pages or equivalent). No server-side rendering required

## Constraints

- No backend, no database, no auth, no analytics SDKs that require secrets
- Never commit `.env`, API keys, tokens, or credentials
- Prefer zero dependencies. Add a package only when it clearly helps, and document it here
- Keep the bundle small and the app usable on a phone
- Do not rely on browser notifications as the only feedback (permission prompts are optional and not required)
- Target current evergreen browsers (recent Chrome, Firefox, Safari, Edge)

## Quality bar

- Semantic HTML, visible focus states, sufficient contrast on dark backgrounds
- Timer remains accurate while the tab is in the background (account for `visibilitychange`; do not trust only `setInterval` drift)
- Honor `prefers-reduced-motion`
- No secrets in client code (there should be nothing secret to put there)
