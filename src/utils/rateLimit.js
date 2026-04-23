const isBrowser = () => typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

const readState = (key) => {
  if (!isBrowser()) return { attempts: [], lockUntil: 0 };
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return { attempts: [], lockUntil: 0 };
    const parsed = JSON.parse(raw);
    return {
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts.filter(Number.isFinite) : [],
      lockUntil: Number(parsed.lockUntil) || 0,
    };
  } catch {
    return { attempts: [], lockUntil: 0 };
  }
};

const saveState = (key, state) => {
  if (!isBrowser()) return;
  window.localStorage.setItem(key, JSON.stringify(state));
};

const pruneAttempts = (attempts, now, windowMs) =>
  attempts.filter((ts) => now - ts <= windowMs);

export const getRateLimitStatus = (
  key,
  { windowMs = 10 * 60 * 1000, maxAttempts = 5 } = {}
) => {
  const now = Date.now();
  const state = readState(key);
  const attempts = pruneAttempts(state.attempts, now, windowMs);
  const isLocked = state.lockUntil > now;
  const remainingMs = isLocked ? state.lockUntil - now : 0;
  const attemptsRemaining = Math.max(0, maxAttempts - attempts.length);

  saveState(key, {
    attempts,
    lockUntil: isLocked ? state.lockUntil : 0,
  });

  return {
    isLocked,
    remainingMs,
    attemptsRemaining,
    attemptCount: attempts.length,
  };
};

export const recordRateLimitAttempt = (
  key,
  { windowMs = 10 * 60 * 1000, maxAttempts = 5, lockMs = 5 * 60 * 1000 } = {}
) => {
  const now = Date.now();
  const state = readState(key);
  const attempts = pruneAttempts(state.attempts, now, windowMs);
  attempts.push(now);

  let lockUntil = Number(state.lockUntil) || 0;
  if (attempts.length >= maxAttempts) {
    lockUntil = now + lockMs;
  }

  saveState(key, { attempts, lockUntil });
  return getRateLimitStatus(key, { windowMs, maxAttempts });
};

export const resetRateLimit = (key) => {
  if (!isBrowser()) return;
  window.localStorage.removeItem(key);
};

export const formatRemaining = (remainingMs) => {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
};

