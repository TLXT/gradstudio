'use strict';
const { randomUUID } = require('node:crypto');
const { AppError } = require('../../errors');
const config = require('../../config/env');
const { studioTime, checkSchedule, validateSchedule, validDate } = require('../schedule/service');
const { hasFixedPrice, readPackage, validateOpeningChoices } = require('../bookings/catalogue');

const fail = (fields) => new AppError(400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ.', fields);
const plain = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
function fields(value, allowed, prefix) {
  if (!plain(value)) throw fail({ [prefix || 'body']: 'Nhập object JSON hợp lệ.' });
  const errors = Object.create(null);
  for (const key of Object.keys(value))
    if (!allowed.includes(key)) errors[prefix ? `${prefix}.${key}` : key] = 'Trường không được hỗ trợ.';
  if (Object.keys(errors).length) throw fail(errors);
}
async function opening(client, input) {
  fields(input, ['message', 'packageId'], '');
  fields(input.message, ['type', 'text', 'request'], 'message');
  if (!['text', 'booking_request'].includes(input.message.type))
    throw fail({ 'message.type': 'Chọn loại tin hợp lệ.' });
  if (
    input.packageId != null &&
    (typeof input.packageId !== 'string' || !input.packageId.trim() || input.packageId.length > 64)
  ) {
    throw fail({ packageId: 'Chọn mã gói hợp lệ.' });
  }
  const packageId = input.packageId ?? null;
  if (input.message.type === 'text') {
    fields(input.message, ['type', 'text'], 'message');
    const text = typeof input.message.text === 'string' ? input.message.text.trim() : '';
    if (!text || [...text].length > 3000) throw fail({ 'message.text': 'Nhập từ 1 đến 3.000 ký tự.' });
    if (packageId !== null) await readPackage(client, packageId);
    return { packageId, kind: 'text', text };
  }
  fields(input.message, ['type', 'request'], 'message');
  fields(input.message.request, ['shootTypeId', 'preferredDate', 'preferredTime', 'extraIds'], 'message.request');
  const request = input.message.request;
  const errors = Object.create(null);
  const validId = (value) => typeof value === 'string' && value.trim().length > 0 && [...value].length <= 64;
  if (!validId(request.shootTypeId)) errors['message.request.shootTypeId'] = 'Chọn loại buổi chụp hợp lệ.';
  if (!validDate(request.preferredDate)) errors['message.request.preferredDate'] = 'Nhập ngày hợp lệ theo YYYY-MM-DD.';
  if (typeof request.preferredTime !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(request.preferredTime)) {
    errors['message.request.preferredTime'] = 'Nhập giờ hợp lệ theo HH:mm.';
  }
  if (
    !Array.isArray(request.extraIds) ||
    request.extraIds.some((id) => !validId(id)) ||
    new Set(request.extraIds).size !== request.extraIds.length
  ) {
    errors['message.request.extraIds'] = 'Chọn danh sách mã dịch vụ thêm hợp lệ, không trùng lặp.';
  }
  if (Object.keys(errors).length) throw fail(errors);
  if (packageId !== null) await readPackage(client, packageId);
  await validateOpeningChoices(client, request);
  return {
    packageId,
    kind: 'booking_request',
    request: {
      shootTypeId: request.shootTypeId,
      preferredDate: request.preferredDate,
      preferredTime: request.preferredTime,
      extraIds: [...request.extraIds],
    },
  };
}
function summary(row) {
  return {
    id: row.id,
    customer: { id: row.customer_id, name: row.customer_name },
    packageId: row.package_id,
    status: row.status,
    bookingId: row.booking_id || null,
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}
async function conversation(client, id, user, lock = false) {
  const params = [id, user.role, user.id];
  const { rows } = lock
    ? await client.query(
        `select c.*,u.name as customer_name,b.id as booking_id from conversations c
      join users u on u.id=c.customer_id left join bookings b on b.conversation_id=c.id
      where c.id=$1 and ($2='admin' or c.customer_id=$3) for update of c`,
        params,
      )
    : await client.query(
        `select c.*,u.name as customer_name,b.id as booking_id from conversations c
      join users u on u.id=c.customer_id left join bookings b on b.conversation_id=c.id
      where c.id=$1 and ($2='admin' or c.customer_id=$3)`,
        params,
      );
  if (!rows[0]) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy hội thoại.');
  return rows[0];
}
async function proposalView(client, row) {
  const schedule = structuredClone(row.schedule);
  for (const part of [schedule.makeup, schedule.shoot].filter(Boolean)) {
    part.startsAt = studioTime(part.startsAt);
    part.endsAt = studioTime(part.endsAt);
  }
  const { rows } = await client.query('select id,name from studio_resources where id=any($1::text[])', [
    [schedule.makeup?.staffId, schedule.shoot.staffId, schedule.shoot.roomId].filter(Boolean),
  ]);
  const name = (id) => rows.find((item) => item.id === id)?.name || null;
  return {
    id: row.id,
    status: row.status,
    schedule,
    resourceLabels: {
      makeupStaff: name(schedule.makeup?.staffId),
      photographer: name(schedule.shoot.staffId),
      room: name(schedule.shoot.roomId),
    },
    createdAt: new Date(row.created_at).toISOString(),
    decidedAt: row.decided_at ? new Date(row.decided_at).toISOString() : null,
  };
}
function messageView(row) {
  return {
    id: row.id,
    type: row.kind,
    sender: { id: row.author_id, name: row.author_name, role: row.author_role },
    createdAt: new Date(row.created_at).toISOString(),
    ...(row.kind === 'text' ? { text: row.text } : row.kind === 'booking_request' ? { request: row.request_data } : {}),
  };
}
async function detail(client, id, user) {
  const row = await conversation(client, id, user);
  const proposals = (
    await client.query('select * from proposals where conversation_id=$1 order by created_at,id', [id])
  ).rows;
  const active = proposals.find((item) => item.is_active);
  const messages = (
    await client.query(
      `select m.*,u.name as author_name,u.role as author_role from messages m
    join users u on u.id=m.author_id where conversation_id=$1 order by ordinal`,
      [id],
    )
  ).rows;
  const views = [];
  for (const message of messages) {
    const view = messageView(message);
    if (message.kind === 'proposal') {
      const proposal = proposals.find((item) => item.id === message.request_data?.proposalId);
      if (proposal) {
        const value = await proposalView(client, proposal);
        Object.assign(view, {
          proposalId: proposal.id,
          schedule: value.schedule,
          resourceLabels: value.resourceLabels,
        });
      }
    }
    views.push(view);
  }
  return { ...summary(row), activeProposal: active ? await proposalView(client, active) : null, messages: views };
}
async function list(client, user, status) {
  const { rows } = await client.query(
    `select c.*,u.name as customer_name,b.id as booking_id from conversations c
    join users u on u.id=c.customer_id left join bookings b on b.conversation_id=c.id
    where ($1='admin' or c.customer_id=$2) and ($3::text is null or c.status=$3)
    order by c.updated_at desc,c.id`,
    [user.role, user.id, status || null],
  );
  return rows.map(summary);
}
async function append(client, id, user, text) {
  const messageId = `msg-${randomUUID()}`;
  await client.query(
    `insert into messages (id,conversation_id,author_id,kind,text,created_at)
    values ($1,$2,$3,'text',$4,$5)`,
    [messageId, id, user.id, text, config.now()],
  );
  const { rows } = await client.query(
    `select m.*,u.name as author_name,u.role as author_role from messages m
    join users u on u.id=m.author_id where m.id=$1`,
    [messageId],
  );
  return messageView(rows[0]);
}
async function create(client, user, input) {
  const message = await opening(client, input);
  const id = `conv-${randomUUID()}`;
  await client.query(
    `insert into conversations (id,customer_id,package_id,status,created_at,updated_at)
    values ($1,$2,$3,'unanswered',$4,$4)`,
    [id, user.id, message.packageId, config.now()],
  );
  if (message.kind === 'text') await append(client, id, user, message.text);
  else
    await client.query(
      `insert into messages (id,conversation_id,author_id,kind,request_data,created_at)
    values ($1,$2,$3,'booking_request',$4,$5)`,
      [`msg-${randomUUID()}`, id, user.id, JSON.stringify(message.request), config.now()],
    );
  return detail(client, id, user);
}
async function reply(client, id, user, text) {
  const row = await conversation(client, id, user, true);
  const message = await append(client, id, user, text);
  await client.query('update conversations set status=$2,updated_at=$3 where id=$1', [
    id,
    user.role === 'admin' && row.status === 'unanswered' ? 'advising' : row.status,
    config.now(),
  ]);
  return message;
}
async function decide(client, id, proposalId, user, decision) {
  await conversation(client, id, user, true);
  const { rows } = await client.query('select * from proposals where id=$1 and conversation_id=$2 for update', [
    proposalId,
    id,
  ]);
  const proposal = rows[0];
  if (!proposal) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy đề xuất.');
  if (!proposal.is_active) throw new AppError(409, 'CONFLICT', 'Đề xuất đã được thay bằng lịch khác.');
  const status = decision === 'accept' ? 'accepted' : 'declined';
  if (proposal.status === status) return proposalView(client, proposal);
  if (proposal.status !== 'pending') throw new AppError(409, 'CONFLICT', 'Đề xuất đã có phản hồi.');
  const updated = await client.query('update proposals set status=$2,decided_at=$3 where id=$1 returning *', [
    proposalId,
    status,
    config.now(),
  ]);
  await client.query('update conversations set status=$2,updated_at=$3 where id=$1', [
    id,
    status === 'accepted' ? 'confirmed' : 'advising',
    config.now(),
  ]);
  return proposalView(client, updated.rows[0]);
}
// Readable ids (proposal-01, ...) so the contract examples can name them. The lock serializes the counting.
async function nextProposalId(client) {
  await client.query('select pg_advisory_xact_lock($1::integer, $2::integer)', [24120394, 1]);
  const { rows } = await client.query(
    "select coalesce(max(substring(id from '^proposal-([0-9]+)$')::integer), 0) + 1 as n from proposals",
  );
  return `proposal-${String(rows[0].n).padStart(2, '0')}`;
}
async function propose(client, id, user, input) {
  const row = await conversation(client, id, user, true);
  if (row.booking_id) throw new AppError(409, 'CONFLICT', 'Hội thoại đã có booking. Hãy dùng thao tác đổi lịch.');
  // Without a booking, Admin may move the conversation to another package. The customer agrees to it with the proposal.
  const packageId = input.packageId || row.package_id;
  if (!packageId) throw fail({ packageId: 'Chọn gói dịch vụ cho hội thoại.' });
  if (!hasFixedPrice(await readPackage(client, packageId))) {
    throw fail({ packageId: 'Gói này chưa có giá cố định. Chọn gói có giá cố định để gửi đề xuất.' });
  }
  const schedule = await validateSchedule(client, input.schedule);
  const { conflicts } = await checkSchedule(client, schedule, { suggest: false });
  if (conflicts.length) throw new AppError(409, 'RESOURCE_CONFLICT', conflicts[0].reason, {}, { conflicts });
  const now = config.now();
  await client.query(
    "update proposals set is_active=false,status='superseded' where conversation_id=$1 and is_active",
    [id],
  );
  const proposalId = await nextProposalId(client);
  const saved = (
    await client.query(
      `insert into proposals
    (id,conversation_id,package_id,schedule,status,is_active,created_at,decided_at)
    values ($1,$2,$3,$4,'pending',true,$5,null) returning *`,
      [proposalId, id, packageId, JSON.stringify(schedule), now],
    )
  ).rows[0];
  await client.query(
    `insert into messages (id,conversation_id,author_id,kind,request_data,created_at)
    values ($1,$2,$3,'proposal',$4,$5)`,
    [`msg-${randomUUID()}`, id, user.id, JSON.stringify({ proposalId }), now],
  );
  await client.query("update conversations set package_id=$2,status='advising',updated_at=$3 where id=$1", [
    id,
    packageId,
    now,
  ]);
  return proposalView(client, saved);
}

module.exports = { list, detail, create, reply, decide, propose };
