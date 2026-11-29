// "Away" signal: the tab is hidden OR the window lost focus.
// A single user action can fire both `visibilitychange` and `blur`, so each event
// re-derives the state and only reports real changes. No event counting.

export function isAway(doc) {
  return doc.hidden || !doc.hasFocus();
}

// onChange(away, timestampMs) fires only when the away state flips.
// `doc`, `win`, and `now` are injectable for tests.
export function watchAway({ doc = document, win = window, onChange, now = Date.now }) {
  let away = isAway(doc);

  const check = () => {
    const next = isAway(doc);
    if (next === away) return;
    away = next;
    onChange(away, now());
  };

  doc.addEventListener('visibilitychange', check);
  win.addEventListener('blur', check);
  win.addEventListener('focus', check);

  return {
    isAway: () => away,
    stop() {
      doc.removeEventListener('visibilitychange', check);
      win.removeEventListener('blur', check);
      win.removeEventListener('focus', check);
    },
  };
}
