"use client";

import { useEffect } from "react";

let activeLocks = 0;
let originalOverflow: { document: string; body: string } | null = null;

export default function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;

    const root = document.documentElement;
    const body = document.body;
    if (activeLocks === 0) {
      originalOverflow = { document: root.style.overflow, body: body.style.overflow };
    }
    activeLocks += 1;
    root.style.overflow = "hidden";
    body.style.overflow = "hidden";

    return () => {
      activeLocks = Math.max(0, activeLocks - 1);
      if (activeLocks !== 0 || !originalOverflow) return;
      root.style.overflow = originalOverflow.document;
      body.style.overflow = originalOverflow.body;
      originalOverflow = null;
    };
  }, [locked]);
}
