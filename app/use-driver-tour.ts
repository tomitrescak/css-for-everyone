"use client";

import { useCallback, useEffect, useRef } from "react";
import type { DriveStep, Driver } from "driver.js";

export type GameTourType = "run" | "quiz" | "builder" | "quiz-source-switch";

type FollowUpTour = {
  type: GameTourType;
  target: string;
  steps: DriveStep[];
  enabled: boolean;
};

const TOUR_STORAGE_PREFIX = "gem-runner-tour-launched:";

function hasLaunchedTour(type: GameTourType) {
  try {
    return (
      window.localStorage.getItem(`${TOUR_STORAGE_PREFIX}${type}`) === "true" ||
      (type === "builder" && window.localStorage.getItem(`${TOUR_STORAGE_PREFIX}boss`) === "true")
    );
  } catch {
    return true;
  }
}

function recordTourLaunch(type: GameTourType) {
  try {
    window.localStorage.setItem(`${TOUR_STORAGE_PREFIX}${type}`, "true");
  } catch {
    // The current session can still use the tour when storage is unavailable.
  }
}

export default function useDriverTour(
  type: GameTourType,
  steps: DriveStep[],
  enabled = true,
  followUp?: FollowUpTour,
  lifecycle?: { onStart?: () => void; onEnd?: () => void },
) {
  const driverRef = useRef<Driver | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const targetRef = useRef<Element | null>(null);
  const frameRef = useRef<number | null>(null);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  const followUpRef = useRef(followUp);
  followUpRef.current = followUp;
  const lifecycleRef = useRef(lifecycle);
  lifecycleRef.current = lifecycle;
  const launchingRef = useRef(false);
  const initialTourPendingRef = useRef(false);
  const mountedRef = useRef(true);
  const tryFollowUpRef = useRef<() => void>(() => {});

  const syncSpotlight = useCallback(() => {
    if (frameRef.current !== null)
      window.cancelAnimationFrame(frameRef.current);
    frameRef.current = window.requestAnimationFrame(() => {
      const target = targetRef.current;
      const ring = spotlightRef.current;
      if (!target?.isConnected || !ring) {
        if (ring) ring.style.display = "none";
        return;
      }

      const rect = target.getBoundingClientRect();
      let left = Math.max(0, rect.left);
      let top = Math.max(0, rect.top);
      let right = Math.min(window.innerWidth, rect.right);
      let bottom = Math.min(window.innerHeight, rect.bottom);
      for (
        let parent = target.parentElement;
        parent && parent !== document.body;
        parent = parent.parentElement
      ) {
        const style = window.getComputedStyle(parent);
        const parentRect = parent.getBoundingClientRect();
        if (/(auto|scroll|hidden|clip)/.test(style.overflowX)) {
          left = Math.max(left, parentRect.left + parent.clientLeft);
          right = Math.min(
            right,
            parentRect.left + parent.clientLeft + parent.clientWidth,
          );
        }
        if (/(auto|scroll|hidden|clip)/.test(style.overflowY)) {
          top = Math.max(top, parentRect.top + parent.clientTop);
          bottom = Math.min(
            bottom,
            parentRect.top + parent.clientTop + parent.clientHeight,
          );
        }
      }

      if (right <= left || bottom <= top) {
        ring.style.display = "none";
        return;
      }
      const padding = 8;
      const edgeGap = 3;
      const ringLeft = Math.max(edgeGap, left - padding);
      const ringTop = Math.max(edgeGap, top - padding);
      const ringRight = Math.min(window.innerWidth - edgeGap, right + padding);
      const ringBottom = Math.min(
        window.innerHeight - edgeGap,
        bottom + padding,
      );
      ring.style.display = "block";
      ring.style.left = `${ringLeft}px`;
      ring.style.top = `${ringTop}px`;
      ring.style.width = `${Math.max(0, ringRight - ringLeft)}px`;
      ring.style.height = `${Math.max(0, ringBottom - ringTop)}px`;
    });
  }, []);

  const clearSpotlight = useCallback(() => {
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    window.removeEventListener("scroll", syncSpotlight, true);
    window.removeEventListener("resize", syncSpotlight);
    targetRef.current = null;
    spotlightRef.current?.remove();
    spotlightRef.current = null;
  }, [syncSpotlight]);

  const launchTour = useCallback(async (tourType: GameTourType, tourSteps: DriveStep[]) => {
    if (!enabled || typeof window === "undefined") return;
    launchingRef.current = true;
    const { driver } = await import("driver.js");
    const nextTour = followUpRef.current;
    if (!mountedRef.current || !enabledRef.current ||
      (tourType !== type && (!nextTour?.enabled || nextTour.type !== tourType ||
        hasLaunchedTour(tourType) || !document.querySelector(nextTour.target)))) {
      launchingRef.current = false;
      return;
    }
    driverRef.current?.destroy();
    clearSpotlight();
    if (tourType === type) lifecycleRef.current?.onStart?.();
    recordTourLaunch(tourType);

    const spotlight = document.createElement("div");
    spotlight.className = "runner-tour-spotlight-ring";
    spotlight.setAttribute("aria-hidden", "true");
    spotlight.style.display = "none";
    document.body.append(spotlight);
    spotlightRef.current = spotlight;
    window.addEventListener("scroll", syncSpotlight, true);
    window.addEventListener("resize", syncSpotlight);

    driverRef.current = driver({
      steps: tourSteps,
      showProgress: true,
      progressText: "{{current}} of {{total}}",
      animate: true,
      duration: 350,
      smoothScroll: true,
      overlayColor: "#050b16",
      overlayOpacity: tourType === "builder" ? 0.25 : 0.72,
      stagePadding: 8,
      stageRadius: 9,
      popoverClass: "runner-tour-popover",
      allowClose: true,
      overlayClickBehavior: "close",
      skipMissingElement: true,
      nextBtnText: "Next",
      prevBtnText: "Back",
      doneBtnText: "Got it",
      onHighlightStarted: (element) => {
        targetRef.current = element ?? null;
        syncSpotlight();
        window.requestAnimationFrame(syncSpotlight);
      },
      onHighlighted: (element) => {
        targetRef.current = element ?? null;
        syncSpotlight();
        window.requestAnimationFrame(syncSpotlight);
        const nextTour = followUpRef.current;
        if (tourType === type && nextTour && element?.matches(nextTour.target)) {
          recordTourLaunch(nextTour.type);
        }
      },
      onDestroyed: () => {
        clearSpotlight();
        driverRef.current = null;
        if (tourType === type) lifecycleRef.current?.onEnd?.();
        window.setTimeout(() => tryFollowUpRef.current(), 0);
      },
    });
    driverRef.current.drive();
    launchingRef.current = false;
  }, [clearSpotlight, enabled, syncSpotlight, type]);

  const startTour = useCallback(() => launchTour(type, steps), [launchTour, steps, type]);

  const startTourRef = useRef(startTour);
  startTourRef.current = startTour;
  tryFollowUpRef.current = () => {
    const nextTour = followUpRef.current;
    if (!mountedRef.current || !enabled || !nextTour?.enabled || launchingRef.current ||
      initialTourPendingRef.current || driverRef.current?.isActive() ||
      hasLaunchedTour(nextTour.type) || !document.querySelector(nextTour.target)) return;
    void launchTour(nextTour.type, nextTour.steps);
  };

  useEffect(() => {
    if (!enabled || hasLaunchedTour(type)) return;
    initialTourPendingRef.current = true;
    const timer = window.setTimeout(() => {
      initialTourPendingRef.current = false;
      void startTourRef.current();
    }, 350);
    return () => {
      initialTourPendingRef.current = false;
      window.clearTimeout(timer);
    };
  }, [enabled, type]);

  useEffect(() => {
    if (!enabled || !followUp?.enabled) return;
    const timer = window.setTimeout(() => tryFollowUpRef.current(), 350);
    return () => window.clearTimeout(timer);
  }, [enabled, followUp?.enabled, followUp?.type, followUp?.target]);

  useEffect(() => {
    mountedRef.current = true;
    const handleStartTour = () => void startTourRef.current();
    window.addEventListener("gem-runner-start-tour", handleStartTour);
    return () => {
      mountedRef.current = false;
      window.removeEventListener("gem-runner-start-tour", handleStartTour);
      driverRef.current?.destroy();
    };
  }, []);

  return startTour;
}
