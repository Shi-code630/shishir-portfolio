"use client";

import { useEffect, useState } from "react";

export function useClock() {
  const [timestamp, setTimestamp] = useState<number | null>(null);

  useEffect(() => {
    setTimestamp(Date.now());
    const timer = window.setInterval(() => setTimestamp(Date.now()), 1000);

    return () => window.clearInterval(timer);
  }, []);

  return timestamp === null ? null : new Date(timestamp);
}
