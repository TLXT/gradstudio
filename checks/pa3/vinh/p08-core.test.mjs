import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createChatApi } from '../../../client/src/features/customer-chat/api.js';
import { canRespond, historyProposalLabel, scheduleParts, proposalPackage, validateProposal } from '../../../client/src/features/customer-chat/proposals.js';
const schedule={makeup:{staffId:'staff-mai',startsAt:'2026-10-24T13:00:00+07:00',endsAt:'2026-10-24T14:00:00+07:00'},shoot:{staffId:'staff-tuan',roomId:'room-b',startsAt:'2026-10-24T14:00:00+07:00',endsAt:'2026-10-24T16:00:00+07:00'}};
const pending=()=>({id:'proposal-02',status:'pending',schedule,createdAt:'2026-10-23T15:00:00+07:00',decidedAt:null});
test('only current pending proposal can respond, including empty messages object',()=>{
  const conversation={id:'conv-linh-01',activeProposal:pending(),messages:[]};
  assert.equal(canRespond(conversation),true);assert.equal(canRespond(conversation,'proposal-01'),false);
  assert.equal(canRespond({...conversation,activeProposal:null}),false);
  for(const status of ['accepted','declined'])assert.equal(canRespond({...conversation,activeProposal:{...pending(),status}}),false);
});
test('history never guesses active state for an old proposal',()=>{
  assert.equal(historyProposalLabel('proposal-01',pending()),'Đề xuất cũ');
  assert.equal(historyProposalLabel('proposal-02',{...pending(),status:'accepted'}),'Đã đồng ý');
  assert.equal(historyProposalLabel('proposal-02',{...pending(),status:'declined'}),'Đã từ chối');
});
test('schedule date/time rendered from API timestamps; no ID-to-name mapping',()=>{
  const result=scheduleParts(schedule);assert.equal(result.makeup.date,'24/10/2026');assert.equal(result.makeup.time,'13:00–14:00');assert.equal(result.shoot.time,'14:00–16:00');
  assert.equal(result.makeup.staffId,'staff-mai');assert.equal(result.shoot.roomId,'room-b');
  assert.equal(scheduleParts({...schedule,makeup:null}).makeup,null);
});
test('package/price lookup is API ID-based, no fallback to premium or price0',()=>{
  const pkg={id:'api-package',name:'From API',priceVnd:1800000};const catalogue={services:[{packages:[pkg]}]};
  assert.equal(proposalPackage({packageId:'api-package'},catalogue),pkg);assert.equal(proposalPackage({packageId:'unknown'},catalogue),null);assert.equal(proposalPackage({packageId:'api-package'},null),null);
});
test('decision endpoint/body use exact conversation/proposal IDs and no local business flags',async()=>{
  const calls=[];let body={...pending(),status:'accepted',decidedAt:'2026-10-23T15:01:00+07:00'};
  const api=createChatApi({request:async(path,options)=>{calls.push({path,options});return body;}});const controller=new AbortController();
  await api.decide('conv-linh-01','proposal-02','accept',controller.signal);
  assert.equal(calls[0].path,'/api/conversations/conv-linh-01/proposals/proposal-02/decision');assert.equal(calls[0].options.method,'POST');assert.deepEqual(calls[0].options.body,{decision:'accept'});assert.equal(calls[0].options.signal,controller.signal);
  body={...body,status:'declined'};await api.decide('conv-linh-01','proposal-02','decline');
  await assert.rejects(api.decide('conv-linh-01','proposal-02','anything'),e=>e.status===400);assert.equal(calls.length,2);
});
test('mismatched response ID/status and malformed proposal cannot fake a successful decision',async()=>{
  for(const result of [{...pending(),id:'other',status:'accepted'},{...pending(),status:'declined'},{...pending(),schedule:null}]){
    const api=createChatApi({request:async()=>result});await assert.rejects(api.decide('conv-linh-01','proposal-02','accept'),e=>e.code==='INVALID_RESPONSE');
  }
  assert.throws(()=>validateProposal({...pending(),status:'unknown'}),e=>e.code==='INVALID_RESPONSE');
});
