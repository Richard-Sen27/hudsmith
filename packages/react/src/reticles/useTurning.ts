import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from "react";

/** The turning keyframes last one minute, so the playback rate equals the turns per minute. */
const TURN_MS = 60_000;
/** Starting far into the endless animation leaves room to run backwards. */
const START_MS = TURN_MS * 1e6;
const RAMP_MS = 260;

const isNamed = (animation: Animation, prefix: string) =>
  (animation as Partial<CSSAnimation>).animationName?.startsWith(prefix) ?? false;

/**
 * Drives the endless CSS animations whose name starts with `prefix`, on the element or, with
 * `subtree`, inside it. Changing a CSS duration makes a running animation jump; changing its
 * playback rate does not, so speed changes ease the rate. Animations that appear later take over the
 * time of the running ones, which keeps all of them in phase. Pass a new `revision` when that may
 * have happened.
 */
export function useTurning(
  ref: RefObject<Element | null>,
  turnsPerMinute: number,
  { prefix, subtree = false, revision }: { prefix: string; subtree?: boolean; revision?: unknown },
): void {
  const rate = useRef(turnsPerMinute);
  const known = useRef(new WeakSet<Animation>());

  /** Returns false if nothing is animated, as with reduced motion. */
  const sync = useCallback(() => {
    // Missing in DOM emulations used for tests.
    const running = (ref.current?.getAnimations as Element["getAnimations"] | undefined)
      ?.call(ref.current, { subtree })
      .filter((animation) => isNamed(animation, prefix));
    if (!running?.length) return false;

    const time = running.find((animation) => known.current.has(animation))?.currentTime;
    for (const animation of running) {
      const isNew = !known.current.has(animation);
      if (isNew) animation.currentTime = time ?? START_MS;
      if (animation.playbackRate !== rate.current) animation.playbackRate = rate.current;
      if (isNew) {
        // The stylesheet leaves them paused, so nothing turns at a wrong speed before hydration.
        animation.play();
        known.current.add(animation);
      }
    }
    return true;
  }, [ref, prefix, subtree]);

  useLayoutEffect(() => {
    sync();
  }, [sync, revision]);

  // The browser recreates the animations after display: none or a change of the motion setting.
  useEffect(() => {
    const element = ref.current;
    const onStart = (event: Event) => {
      if ((event as AnimationEvent).animationName.startsWith(prefix)) sync();
    };
    element?.addEventListener("animationstart", onStart);
    return () => element?.removeEventListener("animationstart", onStart);
  }, [ref, prefix, sync]);

  useEffect(() => {
    if (rate.current === turnsPerMinute) return;
    let frame = 0;
    let previous = performance.now();
    const step = (now: number) => {
      const elapsed = Math.max(0, now - previous);
      previous = now;
      const left = (turnsPerMinute - rate.current) * Math.exp(-elapsed / RAMP_MS);
      rate.current = Math.abs(left) < 0.05 ? turnsPerMinute : turnsPerMinute - left;
      if (!sync()) rate.current = turnsPerMinute;
      if (rate.current !== turnsPerMinute) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [turnsPerMinute, sync]);
}
