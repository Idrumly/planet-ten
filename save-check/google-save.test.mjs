import test from 'node:test';
import assert from 'node:assert/strict';
import {createSaveClient,PILOT_ENDPOINT} from './google-save.mjs';
const record={ok:true,beeId:'pilot-bee',revision:1,save:{chapter:1,honeyHexes:12,seedIds:[]}};
test('uses readable credential-free simple POST, with token only in body',async()=>{
 let called;const client=createSaveClient({token:'test-secret',fetcher:async(...args)=>{called=args;return Response.json(record);}});
 assert.deepEqual(await client.load(),record);assert.equal(called[0],PILOT_ENDPOINT);
 const options=called[1];assert.equal(options.credentials,'omit');assert.equal(options.mode,'cors');assert.equal(options.headers['Content-Type'],'text/plain;charset=UTF-8');assert.equal(JSON.parse(options.body).token,'test-secret');assert.ok(!called[0].includes('test-secret'));
});
test('save preserves retry identifier and expected revision',async()=>{
 const sent=[];const client=createSaveClient({token:'test',fetcher:async(u,o)=>{sent.push(JSON.parse(o.body));return Response.json(record);}});
 await client.save(record.save,0,'retry-one');await client.save(record.save,0,'retry-one');assert.deepEqual(sent[0],sent[1]);assert.equal(sent[0].expectedRevision,0);
});
test('HTTP 200 application errors are failures',async()=>{
 const client=createSaveClient({token:'test',fetcher:async()=>Response.json({ok:false,error:'revision_conflict'})});
 await assert.rejects(client.load(),e=>e.code==='revision_conflict');
});
test('rejects an unexpected destination before transmitting',()=>{
 assert.throws(()=>createSaveClient({token:'test',endpoint:'https://example.com/exec'}));
});
test('HTML login page and network failure do not count as saved',async()=>{
 for(const fetcher of [async()=>new Response('<html>login</html>'),async()=>{throw Error('network');}]) await assert.rejects(createSaveClient({token:'test',fetcher}).load());
});
