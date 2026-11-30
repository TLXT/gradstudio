import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { m02Routes } from '../../../mock/lib/m02-routes.mjs';
import { reminderAtForBooking } from '../../../mock/lib/booking-transitions.mjs';

export const routes = m02Routes
  .map(route => ({ ...route, match: new RegExp('^' + route.path.replace(/\{(\w+)\}/g, '(?<$1>[^/]+)') + '$') }));
export const demo = {
  thao: { id: 'admin-thao', name: 'Thảo', email: 'thao@gradstudio.test', role: 'admin' },
  linh: { id: 'customer-linh', name: 'Nguyễn Thùy Linh', email: 'linh@gradstudio.test', role: 'customer' },
  other: { id: 'customer-check', name: 'Khách kiểm thử', email: 'other@gradstudio.test', role: 'customer' },
  superadmin: { id: 'user-superadmin', name: 'Superadmin', email: 'superadmin@gradstudio.test', role: 'superadmin' },
};

async function readSeed(name) {
  return JSON.parse(await readFile(new URL(`../../../mock/data/${name}.json`, import.meta.url), 'utf8'));
}

export async function createState() {
  const [settings, availability, conversations, bookings] = await Promise.all(
    ['settings', 'availability', 'conversations', 'bookings'].map(readSeed),
  );
  const state = {
    settings,
    availability,
    conversations,
    bookings,
    users: Object.values(demo).map(user => ({ ...user })),
    catalogue: {
      packages: [{ id: 'graduation-premium', name: 'Tốt nghiệp Premium', price: 1800000 }],
      shootTypes: [{ id: 'graduation-individual' }],
      extras: [{ id: 'makeup' }],
    },
    jobs: [],
    reminders: [],
  };
  for (const booking of bookings) {
    const { jobs, reminders } = planBookingWork({
      state, next: booking, reminderAt: reminderAtForBooking(booking, settings),
    });
    state.jobs = jobs;
    state.reminders = reminders;
  }
  return state;
}

// Test adapter for Tân's work planner. The integrated state will use his jobs/reminders schema.
export function planBookingWork({ state, next, reminderAt }) {
  const jobs = state.jobs.filter(item => item.bookingId !== next.id);
  const reminders = state.reminders.filter(item => item.bookingId !== next.id);
  if (next.status === 'booked') {
    for (const [type, slot] of Object.entries(next.schedule)) {
      if (slot) jobs.push({ bookingId: next.id, type, ...slot });
    }
    reminders.push({ bookingId: next.id, scheduledAt: reminderAt });
  }
  return { jobs, reminders };
}

export function dispatch(state, method, target, body, user, work = planBookingWork) {
  const url = new URL(target, 'http://localhost');
  const route = routes.find(item => item.method === method && item.match.test(url.pathname));
  assert(route, `Unmapped route ${method} ${target}`);
  return route.handle({
    state, query: url.searchParams, params: url.pathname.match(route.match).groups,
    body, user, planBookingWork: work,
  });
}
