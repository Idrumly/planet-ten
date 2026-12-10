import test from 'node:test';import assert from 'node:assert/strict';import {createGameClient,GAME_ENDPOINT} from './client.mjs';
test('game requests use no account cookies, no credential URL, and preserve retry IDs',async()=>{
 const sent=[];const c=createGameClient({token:'test-secret',fetcher:async(url,options)=>{sent.push({url,options});return {ok:true,json:async()=>({ok:true,data:{revision:1}})};}});
 await c.request('player-progress',{action:'save'},'retry-identifier');await c.request('player-progress',{action:'save'},'retry-identifier');
 assert.equal(sent[0].url,GAME_ENDPOINT);assert.equal(sent[0].options.credentials,'omit');assert.equal(sent[0].options.headers['Content-Type'],'text/plain;charset=UTF-8');assert.equal(sent[0].options.body,sent[1].options.body);assert.equal(sent[0].url.includes('test-secret'),false);
});
test('conflicts and missing deployment produce useful errors',async()=>{
 const c=createGameClient({token:'code',fetcher:async()=>({ok:true,json:async()=>({ok:false,status:409,error:'Newer progress exists.'})})});
 await assert.rejects(c.request('session'),e=>e.status===409&&/Newer/.test(e.message));
 assert.throws(()=>createGameClient({token:'code',endpoint:'https://other.example/'}),/Unknown/);
});
