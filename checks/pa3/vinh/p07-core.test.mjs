import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateOpening, validateText, openingBody, validDate, preselectedPackage } from '../../../client/src/features/customer-chat/validation.js';
import { createChatApi } from '../../../client/src/features/customer-chat/api.js';
import { conversationPath } from '../../../client/src/features/customer-chat/paths.js';
import { safeReturnTo } from '../../../client/src/app/navigation.js';
const catalogue={services:[{packages:[{id:'package-a'}]}],shootTypes:[{id:'shoot-a'}],extras:[{id:'extra-a'}]};
const draft={packageId:'',text:' Hello ',shootTypeId:'shoot-a',preferredDate:'2026-10-24',preferredTime:'09:00',extraIds:[]};
test('opening text payload uses contract, optional package null and trimmed text',()=>{
  assert.deepEqual(validateOpening('text',draft,catalogue),{});
  assert.deepEqual(openingBody('text',draft),{packageId:null,message:{type:'text',text:'Hello'}});
  assert.ok(validateOpening('text',{...draft,text:'  '},catalogue)['message.text']);
  assert.ok(validateOpening('text',{...draft,packageId:'missing'},catalogue).packageId);
});
test('booking request payload has exactly committed fields and selected API IDs',()=>{
  const d={...draft,packageId:'package-a',extraIds:['extra-a']};assert.deepEqual(validateOpening('booking_request',d,catalogue),{});
  assert.deepEqual(openingBody('booking_request',d),{packageId:'package-a',message:{type:'booking_request',request:{shootTypeId:'shoot-a',preferredDate:'2026-10-24',preferredTime:'09:00',extraIds:['extra-a']}}});
  for(const extraIds of [['extra-a','extra-a'],['missing']])assert.ok(validateOpening('booking_request',{...d,extraIds},catalogue)['message.request.extraIds']);
  assert.ok(validateOpening('booking_request',{...d,shootTypeId:'missing'},catalogue)['message.request.shootTypeId']);
});
test('date/time validation checks calendar, does not compare fixed story to today',()=>{
  assert.equal(validDate('2026-10-24'),true);assert.equal(validDate('2024-02-29'),true);
  for(const date of ['2026-02-29','2026-02-30','2026-2-02','invalid'])assert.equal(validDate(date),false,date);
  for(const preferredTime of ['24:00','09:60','9:00'])assert.ok(validateOpening('booking_request',{...draft,preferredTime},catalogue)['message.request.preferredTime']);
});
test('text3000 uses owner UTF16 limit; follow-up field is text, not message.text',()=>{
  assert.equal(validateText('😀'.repeat(1500)),null);assert.ok(validateText('😀'.repeat(1501)));
  assert.equal(validateText(' a '),null);assert.ok(validateText(''));
});
test('API paths/method/body/signal exactly contract; empty list valid and malformed data fails',async()=>{
  const calls=[];let payload=[];
  const api=createChatApi({request:async(path,options)=>{calls.push({path,options});return payload;}});const c=new AbortController();
  assert.deepEqual(await api.list(c.signal),[]);assert.equal(calls.at(-1).path,'/api/conversations');assert.equal(calls.at(-1).options.signal,c.signal);
  payload={id:'conv-a',customer:{id:'c',name:'C'},status:'unanswered',packageId:null,bookingId:null,updatedAt:'2026-10-24T00:00:00+07:00',messages:[],activeProposal:null};
  await api.create(openingBody('text',draft),c.signal);assert.equal(calls.at(-1).options.method,'POST');assert.deepEqual(calls.at(-1).options.body,openingBody('text',draft));
  await api.detail('conv-a',c.signal);assert.equal(calls.at(-1).path,'/api/conversations/conv-a');
  payload={id:'msg-a',type:'text',sender:{id:'c',role:'customer',name:'C'},createdAt:'2026-10-24T00:00:00+07:00',text:'Hello'};
  await api.send('conv-a',' Hello ',c.signal);assert.equal(calls.at(-1).path,'/api/conversations/conv-a/messages');assert.deepEqual(calls.at(-1).options.body,{text:'Hello'});
  payload={};await assert.rejects(api.list(),e=>e.code==='INVALID_RESPONSE');
});
test('new routes stay inside app, encode IDs and survive sign-in returnTo',()=>{
  assert.equal(conversationPath('conv-a'),'/customer/chat/conv-a');
  assert.equal(safeReturnTo('/customer/chat'),'/customer/chat');assert.equal(safeReturnTo('/customer/chat/conv-a'),'/customer/chat/conv-a');
  assert.equal(safeReturnTo('/customer/chat/conv-a/extra'),null);assert.equal(safeReturnTo('//evil.test/customer/chat'),null);
});
test('package query is preserved through sign-in but only a catalogue ID can prefill',()=>{
  assert.equal(safeReturnTo('/customer/chat?packageId=package-a'),'/customer/chat?packageId=package-a');
  assert.equal(preselectedPackage('package-a',catalogue),'package-a');assert.equal(preselectedPackage('missing',catalogue),'');assert.equal(preselectedPackage('package-a',null),'');
});
