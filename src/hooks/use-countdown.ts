"use client";

import * as React from "react";

/**
 * Seconds left until a deadline. Follows the clock instead of counting ticks, so it stays
 * right when the phone pauses the page, e.g. while the user reads their email.
 */
export function useCountdown() {
  const [endsAt, setEndsAt] = React.useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = React.useState(0);

  const start = React.useCallback((seconds: number) => {
    setEndsAt(Date.now() + seconds * 1000);
    setSecondsLeft(seconds);
  }, []);

  React.useEffect(() => {
    if (endsAt === null) return;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [endsAt]);

  return { secondsLeft, start };
}
