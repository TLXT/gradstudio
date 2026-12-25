import { createReminder } from '../handlers/reminders.mjs';

const jobTitles = { makeup: 'Trang điểm', shoot: 'Chụp ảnh', edit: 'Chỉnh ảnh' };
const scheduleFields = ['taskType', 'assigneeId', 'startsAt', 'endsAt', 'location'];

export function findJob(state, bookingId, taskType) {
  return state.jobs.find((job) => job.bookingId === bookingId && job.taskType === taskType);
}

function bookingJob(booking, taskType) {
  const isEdit = taskType === 'edit';
  const slot = booking.schedule[isEdit ? 'shoot' : taskType];
  return {
    id: `job-${booking.id}-${taskType}`,
    bookingId: booking.id,
    assigneeId: slot.staffId,
    title: jobTitles[taskType],
    taskType,
    status: 'pending',
    startsAt: isEdit ? null : slot.startsAt,
    endsAt: isEdit ? null : slot.endsAt,
    location: taskType === 'shoot' ? booking.resourceLabels.room : 'Studio',
  };
}

export function createEditJob(booking) {
  return bookingJob(booking, 'edit');
}

export function planBookingWork({ state, previous, next, reminderAt }) {
  const bookingId = next.id;
  if (next.status === 'cancelled') {
    return {
      jobs: state.jobs.map((job) =>
        job.bookingId === bookingId && job.status !== 'completed' ? { ...job, status: 'cancelled' } : job,
      ),
      reminders: state.reminders.map((reminder) =>
        reminder.bookingId === bookingId ? { ...reminder, emailStatus: 'cancelled' } : reminder,
      ),
    };
  }

  const oldJobs = state.jobs.filter((job) => job.bookingId === bookingId);
  const currentJobs = [bookingJob(next, 'shoot')];
  if (next.schedule.makeup) {
    currentJobs.push(bookingJob(next, 'makeup'));
  } else {
    const oldMakeup = oldJobs.find((job) => job.taskType === 'makeup');
    if (oldMakeup) currentJobs.push({ ...oldMakeup, status: 'cancelled' });
  }
  if (oldJobs.some((job) => job.taskType === 'edit')) currentJobs.push(createEditJob(next));

  const jobs = currentJobs.map((job) => {
    const old = oldJobs.find((item) => item.taskType === job.taskType);
    if (old && job.taskType !== 'shoot') job.location = old.location;
    if (previous.status !== 'booked' || !old || old.status === 'cancelled' || job.status === 'cancelled') {
      return job;
    }
    return scheduleFields.every((field) => old[field] === job[field]) ? { ...job, status: old.status } : job;
  });

  return {
    jobs: [...state.jobs.filter((job) => job.bookingId !== bookingId), ...jobs],
    reminders: [
      ...state.reminders.filter((reminder) => reminder.bookingId !== bookingId),
      createReminder(next, reminderAt),
    ],
  };
}
