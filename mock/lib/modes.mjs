import { setTimeout } from 'node:timers/promises';

export const modes = ['normal', 'slow', 'error', 'empty'];

export async function waitForMode(mode) {
  await setTimeout(mode === 'slow' ? 2000 : 150);
}

function emptyArrays(value) {
  if (Array.isArray(value)) return [];
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, emptyArrays(item)]));
  }
  return value;
}

export function applyMode(value, mode) {
  return mode === 'empty' ? emptyArrays(value) : value;
}
