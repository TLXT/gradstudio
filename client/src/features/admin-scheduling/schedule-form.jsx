import React, { useState } from 'react';
import { clock, formatDateTime, isoLocal } from '../m02/format.js';
import { useAction, useResource } from '../m02/state.js';
import { ConflictList, Field, FormNotice, ReadState, ScheduleSummary } from '../m02/ui.jsx';
import { resourcesPath } from './api.js';

const noResources = { makeupStaff: [], photographers: [], rooms: [] };

export function scheduleToDraft(schedule, preferred) {
  return {
    date: schedule?.shoot.startsAt.slice(0, 10) ?? preferred?.preferredDate ?? '',
    photoStart: clock(schedule?.shoot.startsAt) || preferred?.preferredTime || '',
    photoEnd: clock(schedule?.shoot.endsAt),
    photographer: schedule?.shoot.staffId ?? '',
    room: schedule?.shoot.roomId ?? '',
    needsMakeup: Boolean(schedule ? schedule.makeup : preferred?.extraIds.includes('makeup')),
    makeupStart: clock(schedule?.makeup?.startsAt),
    makeupEnd: clock(schedule?.makeup?.endsAt),
    makeupStaff: schedule?.makeup?.staffId ?? '',
  };
}

function validate(draft) {
  const fields = {};
  const exists = (name, value, message) => {
    if (!value) fields[name] = message;
  };
  exists('date', draft.date, 'Chọn ngày chụp.');
  exists('schedule.shoot.staffId', draft.photographer, 'Chọn người chụp.');
  exists('schedule.shoot.roomId', draft.room, 'Chọn phòng chụp.');
  exists('schedule.shoot.startsAt', draft.photoStart, 'Chọn giờ chụp bắt đầu.');
  exists('schedule.shoot.endsAt', draft.photoEnd, 'Chọn giờ chụp kết thúc.');
  if (draft.photoStart && draft.photoEnd <= draft.photoStart && draft.photoEnd) {
    fields['schedule.shoot.endsAt'] = 'Giờ kết thúc phải sau giờ bắt đầu.';
  }
  if (draft.needsMakeup) {
    exists('schedule.makeup.staffId', draft.makeupStaff, 'Chọn người makeup.');
    exists('schedule.makeup.startsAt', draft.makeupStart, 'Chọn giờ makeup bắt đầu.');
    exists('schedule.makeup.endsAt', draft.makeupEnd, 'Chọn giờ makeup kết thúc.');
    if (draft.makeupStart && draft.makeupEnd && draft.makeupEnd <= draft.makeupStart) {
      fields['schedule.makeup.endsAt'] = 'Giờ kết thúc phải sau giờ bắt đầu.';
    } else if (draft.makeupEnd && draft.photoStart && draft.makeupEnd > draft.photoStart) {
      fields['schedule.makeup.endsAt'] = 'Makeup phải kết thúc trước hoặc đúng giờ chụp.';
    }
  }
  return fields;
}

function buildSchedule(draft) {
  return {
    makeup: draft.needsMakeup
      ? {
          staffId: draft.makeupStaff,
          startsAt: isoLocal(draft.date, draft.makeupStart),
          endsAt: isoLocal(draft.date, draft.makeupEnd),
        }
      : null,
    shoot: {
      staffId: draft.photographer,
      roomId: draft.room,
      startsAt: isoLocal(draft.date, draft.photoStart),
      endsAt: isoLocal(draft.date, draft.photoEnd),
    },
  };
}

function Options({ items, placeholder }) {
  return (
    <>
      <option value="">{placeholder}</option>
      {items.map((item) => (
        <option key={item.id} value={item.id}>
          {item.name}
        </option>
      ))}
    </>
  );
}

function labelsFor(resources, schedule) {
  return {
    makeupStaff: resources.makeupStaff.find((item) => item.id === schedule.makeup?.staffId)?.name,
    photographer: resources.photographers.find((item) => item.id === schedule.shoot.staffId)?.name,
    room: resources.rooms.find((item) => item.id === schedule.shoot.roomId)?.name,
  };
}

function RosterSummary({ resource, date }) {
  if (!date) return null;
  return (
    <ReadState resource={resource} label="tài nguyên">
      {(data) => {
        const roster = [...data.makeupStaff, ...data.photographers, ...data.rooms];
        if (!roster.length) return <p className="m02-muted">Chưa có tài nguyên trong ngày đã chọn.</p>;
        return (
          <div className="m02-roster">
            <table>
              <caption>Lịch tài nguyên</caption>
              <thead>
                <tr>
                  <th scope="col">Tài nguyên</th>
                  <th scope="col">Khung giờ bận</th>
                </tr>
              </thead>
              <tbody>
                {roster.map((item) => (
                  <tr key={item.id}>
                    <th scope="row">{item.name}</th>
                    <td>
                      {item.busy.length
                        ? item.busy.map((slot) => (
                            <span key={slot.startsAt}>
                              <time dateTime={slot.startsAt}>{formatDateTime(slot.startsAt)}</time>–
                              <time dateTime={slot.endsAt}>{clock(slot.endsAt)}</time>
                            </span>
                          ))
                        : 'Chưa có lịch bận'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }}
    </ReadState>
  );
}

export function ScheduleForm({
  api,
  initialSchedule,
  preferred,
  checkFirst = false,
  submitLabel,
  onSave,
  onDraftChange,
  canSave = true,
  saveBlockedReason,
  afterSaveMessage,
  leadingFields,
}) {
  const [draft, setDraft] = useState(() => scheduleToDraft(initialSchedule, preferred));
  const [checked, setChecked] = useState(null);
  const action = useAction();
  const roster = useResource(api.read, draft.date ? resourcesPath(draft.date) : null);
  const resources = roster.data ?? noResources;
  const waitingForResources = roster.status !== 'ready';
  const hasRequiredResources =
    resources.photographers.length > 0 &&
    resources.rooms.length > 0 &&
    (!draft.needsMakeup || resources.makeupStaff.length > 0);

  function edit(key, value) {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setChecked(null);
    action.clear();
    onDraftChange?.();
  }

  function useAlternative(schedule) {
    setDraft(scheduleToDraft(schedule));
    setChecked({ available: true, conflicts: [], alternatives: [] });
    action.clear();
    onDraftChange?.();
  }

  function getSchedule() {
    const errors = validate(draft);
    if (Object.keys(errors).length) {
      action.invalidate(errors);
      return null;
    }
    return buildSchedule(draft);
  }

  function submit(event) {
    event.preventDefault();
    const schedule = getSchedule();
    if (!schedule) return;
    if (!checkFirst) {
      if (canSave) action.run(() => onSave(schedule), afterSaveMessage);
      return;
    }
    setChecked(null);
    action.run(async () => setChecked(await api.check(schedule)));
  }

  function saveChecked() {
    if (!checked?.available || !canSave || waitingForResources || !hasRequiredResources) return;
    const schedule = getSchedule();
    if (schedule) {
      action.run(async () => {
        await onSave(schedule);
        setChecked(null);
      }, afterSaveMessage);
    }
  }

  return (
    <form className="m02-form" noValidate onSubmit={submit}>
      <FormNotice action={action} />
      {leadingFields?.(action)}
      <Field
        label="Ngày chụp"
        name="date"
        type="date"
        required
        value={draft.date}
        error={action.error}
        disabled={action.pending}
        onChange={(event) => edit('date', event.target.value)}
      />
      <RosterSummary resource={roster} date={draft.date} />
      {!waitingForResources &&
        !hasRequiredResources &&
        resources.makeupStaff.length + resources.photographers.length + resources.rooms.length > 0 && (
          <p className="m02-muted">Chưa đủ nhân sự hoặc phòng cho lịch này.</p>
        )}
      <fieldset className="m02-schedule-fields" disabled={action.pending}>
        <legend>Công việc chụp</legend>
        <Field
          as="select"
          label="Người chụp"
          name="schedule.shoot.staffId"
          required
          value={draft.photographer}
          error={action.error}
          disabled={waitingForResources}
          onChange={(event) => edit('photographer', event.target.value)}
        >
          <Options items={resources.photographers} placeholder="Chọn người chụp" />
        </Field>
        <Field
          as="select"
          label="Phòng"
          name="schedule.shoot.roomId"
          required
          value={draft.room}
          error={action.error}
          disabled={waitingForResources}
          onChange={(event) => edit('room', event.target.value)}
        >
          <Options items={resources.rooms} placeholder="Chọn phòng" />
        </Field>
        <Field
          label="Bắt đầu chụp"
          name="schedule.shoot.startsAt"
          type="time"
          required
          value={draft.photoStart}
          error={action.error}
          onChange={(event) => edit('photoStart', event.target.value)}
        />
        <Field
          label="Kết thúc chụp"
          name="schedule.shoot.endsAt"
          type="time"
          required
          value={draft.photoEnd}
          error={action.error}
          onChange={(event) => edit('photoEnd', event.target.value)}
        />
      </fieldset>
      <label className="m02-check">
        <input
          type="checkbox"
          checked={draft.needsMakeup}
          disabled={action.pending}
          onChange={(event) => edit('needsMakeup', event.target.checked)}
        />
        Có makeup
      </label>
      {draft.needsMakeup && (
        <fieldset className="m02-schedule-fields" disabled={action.pending}>
          <legend>Makeup</legend>
          <Field
            as="select"
            label="Người makeup"
            name="schedule.makeup.staffId"
            required
            value={draft.makeupStaff}
            error={action.error}
            disabled={waitingForResources}
            onChange={(event) => edit('makeupStaff', event.target.value)}
          >
            <Options items={resources.makeupStaff} placeholder="Chọn người makeup" />
          </Field>
          <Field
            label="Bắt đầu makeup"
            name="schedule.makeup.startsAt"
            type="time"
            required
            value={draft.makeupStart}
            error={action.error}
            onChange={(event) => edit('makeupStart', event.target.value)}
          />
          <Field
            label="Kết thúc makeup"
            name="schedule.makeup.endsAt"
            type="time"
            required
            value={draft.makeupEnd}
            error={action.error}
            onChange={(event) => edit('makeupEnd', event.target.value)}
          />
        </fieldset>
      )}
      {checked && (
        <div className="m02-stack m02-feedback" aria-live="polite">
          <p>
            <strong>{checked.available ? 'Khung giờ còn trống' : 'Khung giờ bị trùng'}</strong>
          </p>
          <ConflictList conflicts={checked.conflicts} />
          {!checked.available && !checked.conflicts.length && <p>Khung giờ hiện không khả dụng.</p>}
          {checked.alternatives.length > 0 && (
            <ul className="m02-list">
              {checked.alternatives.map((schedule) => (
                <li className="m02-list-item" key={schedule.shoot.startsAt}>
                  <ScheduleSummary schedule={schedule} labels={labelsFor(resources, schedule)} />
                  <div>
                    <button
                      className="m02-button m02-button--quiet"
                      type="button"
                      onClick={() => useAlternative(schedule)}
                    >
                      Chọn giờ này
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {saveBlockedReason && <p className="m02-muted">{saveBlockedReason}</p>}
      <div className="m02-actions">
        <button
          type="submit"
          className="m02-button"
          disabled={
            action.pending ||
            Boolean(draft.date && (waitingForResources || !hasRequiredResources)) ||
            (!checkFirst && !canSave)
          }
        >
          {checkFirst ? 'Kiểm tra tài nguyên' : submitLabel}
        </button>
        {checkFirst && (
          <button
            type="button"
            className="m02-button m02-button--quiet"
            onClick={saveChecked}
            disabled={action.pending || !checked?.available || !canSave || waitingForResources || !hasRequiredResources}
          >
            {submitLabel}
          </button>
        )}
      </div>
    </form>
  );
}
