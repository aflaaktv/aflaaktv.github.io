// The day of "Guess the Artifact". It changes at midnight where the visitor is. Day 1 is 25 December 2026.
const first = Date.UTC(2026, 11, 25);
export const today = (now = new Date()) => Math.max(1, Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - first) / 864e5) + 1);
export const dateOf = (n) => new Date(first + (n - 1) * 864e5);
export const pick = (list, n) => list[(n - 1) % list.length];
export const midnight = (now = new Date()) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now;
