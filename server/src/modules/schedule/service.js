'use strict';
const { AppError } = require('../../errors');
const { readSettings } = require('../settings/service');

const OFFSET = 7 * 60 * 60 * 1000;
const HALF_HOUR = 30 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const invalid = (fields) => new AppError(400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ.', fields);

function validDate(value) {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}

function validInstant(value) {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.test(value) &&
    validDate(value.slice(0, 10)) &&
    Number.isFinite(Date.parse(value))
  );
}

function studioTime(value) {
  return new Date(new Date(value).getTime() + OFFSET)
    .toISOString()
    .replace(/\.000Z$/, '+07:00')
    .replace(/Z$/, '+07:00');
}

function rejectExtra(input, allowed, prefix, errors) {
  for (const key of Object.keys(input)) {
    if (!allowed.includes(key)) errors[`${prefix}.${key}`] = 'Trường không được hỗ trợ.';
  }
}

async function resources(client) {
  return (await client.query('select id, name, kind, user_id from studio_resources order by id')).rows;
}

async function validateSchedule(client, value, roster) {
  const errors = {};
  if (!object(value)) throw invalid({ schedule: 'Lịch phải là object.' });
  rejectExtra(value, ['makeup', 'shoot'], 'schedule', errors);
  const available = roster || (await resources(client));
  for (const kind of ['makeup', 'shoot']) {
    const part = value[kind];
    const prefix = `schedule.${kind}`;
    if (kind === 'makeup' && part === null) continue;
    if (!object(part)) {
      errors[prefix] = kind === 'makeup' ? 'Nhập lịch makeup hoặc null.' : 'Nhập lịch chụp.';
      continue;
    }
    rejectExtra(
      part,
      kind === 'shoot' ? ['staffId', 'roomId', 'startsAt', 'endsAt'] : ['staffId', 'startsAt', 'endsAt'],
      prefix,
      errors,
    );
    const resourceKind = kind === 'shoot' ? 'photographer' : 'makeup';
    if (!available.some((row) => row.id === part.staffId && row.kind === resourceKind)) {
      errors[`${prefix}.staffId`] = 'Chọn nhân sự phù hợp.';
    }
    if (kind === 'shoot' && !available.some((row) => row.id === part.roomId && row.kind === 'room')) {
      errors[`${prefix}.roomId`] = 'Chọn phòng hợp lệ.';
    }
    for (const key of ['startsAt', 'endsAt']) {
      if (!validInstant(part[key])) errors[`${prefix}.${key}`] = 'Nhập thời điểm hợp lệ có múi giờ.';
    }
    if (
      validInstant(part.startsAt) &&
      validInstant(part.endsAt) &&
      Date.parse(part.endsAt) <= Date.parse(part.startsAt)
    ) {
      errors[`${prefix}.endsAt`] = 'Giờ kết thúc phải sau giờ bắt đầu.';
    }
  }
  if (
    value.makeup &&
    value.shoot &&
    validInstant(value.makeup.endsAt) &&
    validInstant(value.shoot.startsAt) &&
    Date.parse(value.makeup.endsAt) > Date.parse(value.shoot.startsAt)
  ) {
    errors['schedule.makeup.endsAt'] = 'Makeup phải kết thúc trước hoặc đúng giờ chụp.';
  }
  if (Object.keys(errors).length) throw invalid(errors);
  const normalize = (part) => part && { ...part, startsAt: studioTime(part.startsAt), endsAt: studioTime(part.endsAt) };
  return { makeup: normalize(value.makeup), shoot: normalize(value.shoot) };
}

async function readBusy(client, excludeBookingId = null) {
  return (
    await client.query(
      `select resource_id, starts_at, ends_at from resource_busy
     union all
     select photographer_id, shoot_starts_at, shoot_ends_at from bookings
       where status in ('booked','completed') and ($1::text is null or id<>$1)
     union all
     select room_id, shoot_starts_at, shoot_ends_at from bookings
       where status in ('booked','completed') and ($1::text is null or id<>$1)
     union all
     select makeup_id, makeup_starts_at, makeup_ends_at from bookings
       where status in ('booked','completed') and makeup_id is not null and ($1::text is null or id<>$1)`,
      [excludeBookingId],
    )
  ).rows;
}

function overlaps(start, end, otherStart, otherEnd) {
  return (
    new Date(start).getTime() < new Date(otherEnd).getTime() && new Date(otherStart).getTime() < new Date(end).getTime()
  );
}

function findConflicts(schedule, roster, busy, settings) {
  const conflicts = [];
  for (const part of [schedule.makeup, schedule.shoot].filter(Boolean)) {
    const day = studioTime(part.startsAt).slice(0, 10);
    const open = `${day}T${settings.openingHours.opensAt}:00+07:00`;
    const close = `${day}T${settings.openingHours.closesAt}:00+07:00`;
    if (Date.parse(part.startsAt) < Date.parse(open) || Date.parse(part.endsAt) > Date.parse(close)) {
      conflicts.push({
        resourceType: 'studio',
        resourceId: 'studio',
        startsAt: open,
        endsAt: close,
        reason: `Studio mở cửa từ ${settings.openingHours.opensAt} đến ${settings.openingHours.closesAt}.`,
      });
      break;
    }
  }
  const entries = [
    ...(schedule.makeup ? [{ id: schedule.makeup.staffId, part: schedule.makeup, task: 'makeup' }] : []),
    { id: schedule.shoot.staffId, part: schedule.shoot, task: 'chụp' },
    { id: schedule.shoot.roomId, part: schedule.shoot, task: '' },
  ];
  for (const entry of entries) {
    const resource = roster.find((row) => row.id === entry.id);
    // Two resource records belonging to the same person must share availability.
    const ids = roster
      .filter((row) => row.id === resource.id || (resource.user_id && row.user_id === resource.user_id))
      .map((row) => row.id);
    const seen = new Set();
    for (const slot of busy) {
      if (
        !ids.includes(slot.resource_id) ||
        !overlaps(entry.part.startsAt, entry.part.endsAt, slot.starts_at, slot.ends_at)
      )
        continue;
      const startsAt = studioTime(slot.starts_at);
      const endsAt = studioTime(slot.ends_at);
      const key = `${startsAt}/${endsAt}`;
      if (seen.has(key)) continue;
      seen.add(key);
      conflicts.push({
        resourceType: resource.kind === 'room' ? 'room' : 'staff',
        resourceId: resource.id,
        startsAt,
        endsAt,
        reason: `${resource.name} bận${entry.task ? ` ${entry.task}` : ''} từ ${startsAt.slice(11, 16)} đến ${endsAt.slice(11, 16)}.`,
      });
    }
  }
  return conflicts.sort((a, b) => a.resourceId.localeCompare(b.resourceId) || a.startsAt.localeCompare(b.startsAt));
}

function alternatives(schedule, roster, busy, settings) {
  const shootStart = Date.parse(schedule.shoot.startsAt);
  const day = studioTime(schedule.shoot.startsAt).slice(0, 10);
  const open = Date.parse(`${day}T${settings.openingHours.opensAt}:00+07:00`);
  const close = Date.parse(`${day}T${settings.openingHours.closesAt}:00+07:00`);
  const choices = [];
  const move = (part, delta) =>
    part && {
      ...part,
      startsAt: studioTime(Date.parse(part.startsAt) + delta),
      endsAt: studioTime(Date.parse(part.endsAt) + delta),
    };
  const consider = (at) => {
    const delta = at - shootStart;
    const candidate = { makeup: move(schedule.makeup, delta), shoot: move(schedule.shoot, delta) };
    if (!findConflicts(candidate, roster, busy, settings).length) choices.push(candidate);
  };
  for (let at = shootStart + HALF_HOUR; at < close && choices.length < 6; at += HALF_HOUR) {
    consider(at);
  }
  for (let at = shootStart - HALF_HOUR; at >= open && choices.length < 6; at -= HALF_HOUR) {
    if (at < close) consider(at);
  }
  return choices;
}

async function checkSchedule(client, value, { excludeBookingId = null, suggest = true } = {}) {
  const roster = await resources(client);
  const schedule = await validateSchedule(client, value, roster);
  const settings = await readSettings(client);
  const busy = await readBusy(client, excludeBookingId);
  const conflicts = findConflicts(schedule, roster, busy, settings);
  return {
    available: conflicts.length === 0,
    conflicts,
    alternatives: conflicts.length && suggest ? alternatives(schedule, roster, busy, settings) : [],
  };
}

async function resourcesForDay(client, date) {
  if (!validDate(date)) throw invalid({ date: 'Nhập ngày hợp lệ theo YYYY-MM-DD.' });
  const start = Date.parse(`${date}T00:00:00+07:00`);
  const roster = await resources(client);
  const busy = await readBusy(client);
  const list = (kind) =>
    roster
      .filter((row) => row.kind === kind)
      .map((row) => {
        const ids = roster
          .filter((other) => other.id === row.id || (row.user_id && other.user_id === row.user_id))
          .map((other) => other.id);
        const intervals = busy
          .filter(
            (slot) => ids.includes(slot.resource_id) && overlaps(start, start + DAY, slot.starts_at, slot.ends_at),
          )
          .map((slot) => ({ startsAt: studioTime(slot.starts_at), endsAt: studioTime(slot.ends_at) }))
          .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
        return { id: row.id, name: row.name, busy: intervals };
      });
  return { date, makeupStaff: list('makeup'), photographers: list('photographer'), rooms: list('room') };
}

module.exports = { validDate, studioTime, validateSchedule, checkSchedule, resourcesForDay };
