'use strict';
const { AppError } = require('../../errors');
const config = require('../../config/env');
const { getReminderOffsetHours } = require('../settings/service');

const sameTime = (a, b) => new Date(a).getTime() === new Date(b).getTime();

// Booking-side adapter for Tan's published tables. Caller owns transaction and
// holds studio/booking locks. Never creates peer schema or calls SMTP here.
async function syncBookingWork(client, previous, next) {
  try {
    const tables = (
      await client.query("select to_regclass('public.jobs') as jobs,to_regclass('public.reminders') as reminders")
    ).rows[0];
    if (!tables.jobs || !tables.reminders) throw new Error('Missing work schema');
    const jobs = (await client.query('select * from jobs where booking_id=$1 order by id for update', [next.id])).rows;
    const reminders = (
      await client.query('select * from reminders where booking_id=$1 order by id for update', [next.id])
    ).rows;
    const now = config.now();
    if (next.status === 'cancelled') {
      await client.query(
        "update jobs set status='cancelled',updated_at=$2 where booking_id=$1 and status in ('pending','in_progress')",
        [next.id, now],
      );
      await client.query("update reminders set email_status='cancelled' where booking_id=$1", [next.id]);
      return;
    }
    const resources = (
      await client.query('select id,user_id,name from studio_resources where id=any($1::text[])', [
        [next.makeup_id, next.photographer_id, next.room_id].filter(Boolean),
      ])
    ).rows;
    for (const type of ['makeup', 'shoot']) {
      const resourceId = type === 'makeup' ? next.makeup_id : next.photographer_id;
      if (!resourceId) {
        await client.query(
          "update jobs set status='cancelled',updated_at=$2 where booking_id=$1 and task_type='makeup'",
          [next.id, now],
        );
        continue;
      }
      const assignee = resources.find((r) => r.id === resourceId)?.user_id;
      if (!assignee) throw new Error('Missing staff user mapping');
      const canonical = `job-${next.id}-${type}`;
      const existing =
        jobs.find((j) => j.task_type === type && j.status !== 'cancelled') ||
        jobs.find((j) => j.id === canonical) ||
        jobs.find((j) => j.task_type === type);
      const starts = type === 'makeup' ? next.makeup_starts_at : next.shoot_starts_at;
      const ends = type === 'makeup' ? next.makeup_ends_at : next.shoot_ends_at;
      const location = type === 'makeup' ? 'Phòng trang điểm' : resources.find((r) => r.id === next.room_id)?.name;
      if (!location) throw new Error('Missing room');
      // Contract 08-jobs.md: progress is kept unless this job's own staff, time or place changed.
      // Times and room come from the previous booking, because seeded jobs have no times of their own.
      const unchanged =
        existing &&
        existing.status !== 'cancelled' &&
        existing.assignee_id === assignee &&
        (type === 'makeup' || previous.room_id === next.room_id) &&
        sameTime(type === 'makeup' ? previous.makeup_starts_at : previous.shoot_starts_at, starts) &&
        sameTime(type === 'makeup' ? previous.makeup_ends_at : previous.shoot_ends_at, ends);
      if (existing) {
        await client.query(
          `update jobs set assignee_id=$2,status=$7,starts_at=$3,ends_at=$4,location=$5,updated_at=$6 where id=$1`,
          [existing.id, assignee, starts, ends, location, now, unchanged ? existing.status : 'pending'],
        );
      } else {
        await client.query(
          `insert into jobs (id,booking_id,assignee_id,title,task_type,status,starts_at,ends_at,location,created_at,updated_at)
          values ($1,$2,$3,$4,$5,'pending',$6,$7,$8,$9,$9)`,
          [
            canonical,
            next.id,
            assignee,
            type === 'makeup' ? 'Trang điểm' : 'Chụp ảnh',
            type,
            starts,
            ends,
            location,
            now,
          ],
        );
      }
    }
    const milestone = new Date(next.makeup_starts_at || next.shoot_starts_at);
    const scheduled = new Date(milestone.getTime() - (await getReminderOffsetHours(client)) * 3600000);
    const when = new Intl.DateTimeFormat('vi-VN', {
      dateStyle: 'short',
      timeStyle: 'short',
      timeZone: 'Asia/Ho_Chi_Minh',
    });
    const message = `Lịch ${next.id}: ${next.makeup_starts_at ? 'trang điểm' : 'chụp ảnh'} lúc ${when.format(milestone)}.`;
    if (reminders.length) {
      await client.query(
        `update reminders set scheduled_at=$2,milestone_at=$3,message=$4,email_status='pending',sent_at=null where booking_id=$1`,
        [next.id, scheduled, milestone, message],
      );
    } else {
      await client.query(
        `insert into reminders (id,booking_id,scheduled_at,milestone_at,message) values ($1,$2,$3,$4,$5)`,
        [`rem-${next.id}`, next.id, scheduled, milestone, message],
      );
    }
  } catch {
    throw new AppError(
      503,
      'BOOKING_WORK_UNAVAILABLE',
      'Không thể đồng bộ công việc và nhắc lịch. Toàn bộ thay đổi đã được hủy.',
    );
  }
}
module.exports = { syncBookingWork };
