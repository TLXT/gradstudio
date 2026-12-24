import { M02Error, m02Route, rejectFields, requireObject } from '../lib/m02-request.mjs';

const studioOffset = 7 * 60 * 60 * 1000;
const halfHour = 30 * 60 * 1000;
const reservations = new Set(['booked', 'completed']);

export function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) && new Date(parsed).toISOString().slice(0, 10) === value;
}

function validTime(value) {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.test(value) &&
    validDate(value.slice(0, 10)) &&
    Number.isFinite(Date.parse(value))
  );
}

function studioTime(instant) {
  return new Date(instant + studioOffset).toISOString().replace(/(?:\.000)?Z$/, '+07:00');
}

function interval(startsAt, endsAt) {
  return { startsAt, endsAt };
}

function overlaps(first, second) {
  return (
    Date.parse(first.startsAt) < Date.parse(second.endsAt) && Date.parse(second.startsAt) < Date.parse(first.endsAt)
  );
}

function resourceEntries(availability, schedule) {
  return [
    ...(schedule.makeup === null
      ? []
      : [
          {
            slot: schedule.makeup,
            resource: availability.makeupStaff.find((item) => item.id === schedule.makeup.staffId),
            type: 'staff',
            label: 'makeup',
          },
        ]),
    {
      slot: schedule.shoot,
      resource: availability.photographers.find((item) => item.id === schedule.shoot.staffId),
      type: 'staff',
      label: 'chụp',
    },
    {
      slot: schedule.shoot,
      resource: availability.rooms.find((item) => item.id === schedule.shoot.roomId),
      type: 'room',
      label: '',
    },
  ];
}

export function validateSchedule(state, value) {
  const input = requireObject(value, 'schedule');
  const makeup = input.makeup === null ? null : requireObject(input.makeup, 'schedule.makeup');
  const shoot = requireObject(input.shoot, 'schedule.shoot');
  const resources = state.availability;
  const checkSlot = (slot, name, staffOptions) => {
    const start = validTime(slot.startsAt);
    const end = validTime(slot.endsAt);
    return {
      [`schedule.${name}.staffId`]: !staffOptions.some((item) => item.id === slot.staffId) && 'Chọn nhân sự phù hợp.',
      [`schedule.${name}.startsAt`]: !start && 'Giờ bắt đầu cần có ngày và múi giờ hợp lệ.',
      [`schedule.${name}.endsAt`]: !end
        ? 'Giờ kết thúc cần có ngày và múi giờ hợp lệ.'
        : start && Date.parse(slot.endsAt) <= Date.parse(slot.startsAt) && 'Giờ kết thúc phải sau giờ bắt đầu.',
    };
  };
  rejectFields({
    ...(makeup ? checkSlot(makeup, 'makeup', resources.makeupStaff) : {}),
    ...checkSlot(shoot, 'shoot', resources.photographers),
    'schedule.shoot.roomId': !resources.rooms.some((item) => item.id === shoot.roomId) && 'Chọn phòng hợp lệ.',
  });
  rejectFields({
    'schedule.makeup.endsAt':
      makeup !== null &&
      Date.parse(makeup.endsAt) > Date.parse(shoot.startsAt) &&
      'Makeup phải kết thúc trước hoặc đúng giờ chụp.',
  });
  return {
    makeup: makeup && {
      staffId: makeup.staffId,
      ...interval(studioTime(Date.parse(makeup.startsAt)), studioTime(Date.parse(makeup.endsAt))),
    },
    shoot: {
      staffId: shoot.staffId,
      roomId: shoot.roomId,
      ...interval(studioTime(Date.parse(shoot.startsAt)), studioTime(Date.parse(shoot.endsAt))),
    },
  };
}

function busyTimes(state, type, resource, excludeBookingId) {
  const booked = state.bookings.filter((item) => item.id !== excludeBookingId && reservations.has(item.status));
  const busy = [...resource.busy];
  for (const { schedule } of booked) {
    if (type === 'room' && schedule.shoot.roomId === resource.id) {
      busy.push(interval(schedule.shoot.startsAt, schedule.shoot.endsAt));
    }
    if (type === 'staff') {
      for (const slot of [schedule.makeup, schedule.shoot]) {
        if (slot?.staffId === resource.id) busy.push(interval(slot.startsAt, slot.endsAt));
      }
    }
  }
  return busy;
}

export function findScheduleConflicts(state, schedule, excludeBookingId) {
  const { opensAt, closesAt } = state.settings.openingHours;
  const outsideHours = [schedule.makeup, schedule.shoot].filter(Boolean).find((slot) => {
    const date = slot.startsAt.slice(0, 10);
    return (
      slot.endsAt.slice(0, 10) !== date ||
      Date.parse(slot.startsAt) < Date.parse(`${date}T${opensAt}:00+07:00`) ||
      Date.parse(slot.endsAt) > Date.parse(`${date}T${closesAt}:00+07:00`)
    );
  });
  if (outsideHours) {
    const day = outsideHours.startsAt.slice(0, 10);
    return [
      {
        resourceType: 'studio',
        resourceId: 'studio',
        ...interval(`${day}T${opensAt}:00+07:00`, `${day}T${closesAt}:00+07:00`),
        reason: `Studio mở cửa từ ${opensAt} đến ${closesAt}.`,
      },
    ];
  }
  return resourceEntries(state.availability, schedule).flatMap(({ slot, resource, type, label }) => {
    return busyTimes(state, type, resource, excludeBookingId)
      .filter((busy) => overlaps(slot, busy))
      .map(({ startsAt, endsAt }) => {
        const start = studioTime(Date.parse(startsAt));
        const end = studioTime(Date.parse(endsAt));
        const task = label ? ` ${label}` : '';
        return {
          resourceType: type,
          resourceId: resource.id,
          startsAt: start,
          endsAt: end,
          reason: `${resource.name} bận${task} từ ${start.slice(11, 16)} đến ${end.slice(11, 16)}.`,
        };
      });
  });
}

export function requireAvailableSchedule(state, schedule, excludeBookingId) {
  const conflicts = findScheduleConflicts(state, schedule, excludeBookingId);
  if (conflicts.length) throw new M02Error(409, conflicts[0].reason, { conflicts });
}

export function scheduleLabels(state, schedule) {
  const { makeupStaff, photographers, rooms } = state.availability;
  return {
    makeupStaff: makeupStaff.find((item) => item.id === schedule.makeup?.staffId)?.name ?? null,
    photographer: photographers.find((item) => item.id === schedule.shoot.staffId)?.name ?? null,
    room: rooms.find((item) => item.id === schedule.shoot.roomId)?.name ?? null,
  };
}

function resourcesForDay({ state, query }) {
  const date = query.get('date');
  rejectFields({ date: !validDate(date) && 'Nhập ngày hợp lệ theo YYYY-MM-DD.' });
  const nextDay = studioTime(Date.parse(`${date}T00:00:00+07:00`) + 24 * 3600000).slice(0, 10);
  const day = interval(`${date}T00:00:00+07:00`, `${nextDay}T00:00:00+07:00`);
  const read = (list, type) =>
    list.map((resource) => ({
      id: resource.id,
      name: resource.name,
      busy: busyTimes(state, type, resource).filter((slot) => overlaps(slot, day)),
    }));
  return {
    status: 200,
    body: {
      date,
      makeupStaff: read(state.availability.makeupStaff, 'staff'),
      photographers: read(state.availability.photographers, 'staff'),
      rooms: read(state.availability.rooms, 'room'),
    },
  };
}

function suggestSchedule(state, schedule) {
  const shootStart = Date.parse(schedule.shoot.startsAt);
  const day = schedule.shoot.startsAt.slice(0, 10);
  const end = Date.parse(`${day}T${state.settings.openingHours.closesAt}:00+07:00`);
  const shift = (slot, delta) =>
    slot && {
      ...slot,
      startsAt: studioTime(Date.parse(slot.startsAt) + delta),
      endsAt: studioTime(Date.parse(slot.endsAt) + delta),
    };
  const candidates = (state.availability.preferredShootStarts ?? [])
    .filter((time) => time.startsWith(day))
    .map((time) => Date.parse(time));
  for (let at = shootStart + halfHour; at < end; at += halfHour) candidates.push(at);
  for (const at of new Set(candidates)) {
    const moved = { makeup: shift(schedule.makeup, at - shootStart), shoot: shift(schedule.shoot, at - shootStart) };
    if (!findScheduleConflicts(state, moved).length) return [moved];
  }
  return [];
}

function checkSchedule({ state, body }) {
  const schedule = validateSchedule(state, requireObject(body).schedule);
  const conflicts = findScheduleConflicts(state, schedule);
  return {
    status: 200,
    body: {
      available: !conflicts.length,
      conflicts,
      alternatives: conflicts.length ? suggestSchedule(state, schedule) : [],
    },
  };
}

export const scheduleRoutes = [
  m02Route('GET', '/api/schedule/resources', ['admin'], resourcesForDay),
  m02Route('POST', '/api/schedule/check', ['admin'], checkSchedule),
];
