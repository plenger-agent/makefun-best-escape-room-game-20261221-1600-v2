// hint-after-stall.js — help arrives only when the player is actually stuck:
// 45 seconds without progress, or three failed attempts in a row.
// Until then the hint button stays dim and refuses politely.

export const STALL_MS = 45000;
export const FAILS_TO_UNLOCK = 3;

export function createStallTracker(now = performance.now()) {
  return { lastProgressAt: now, failStreak: 0, hintsUsed: 0 };
}

export function noteProgress(t, now = performance.now()) {
  t.lastProgressAt = now;
  t.failStreak = 0;
}

export function noteFailure(t) { t.failStreak++; }

export function hintUnlocked(t, now = performance.now()) {
  return t.failStreak >= FAILS_TO_UNLOCK || (now - t.lastProgressAt) >= STALL_MS;
}

export function secondsUntilHint(t, now = performance.now()) {
  return Math.max(0, Math.ceil((STALL_MS - (now - t.lastProgressAt)) / 1000));
}
