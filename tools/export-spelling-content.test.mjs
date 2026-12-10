import test from 'node:test';import assert from 'node:assert/strict';
import {mediaAddress,studentScene} from './export-spelling-content.mjs';
test('export refuses media that would disclose owner credential elsewhere',()=>{
 for(const url of ['https://evil.example/api/recordings?id=1','//evil.example/api/recordings','/api/dictionary-settings','/api/bank'])assert.throws(()=>mediaAddress(url));
 assert.equal(mediaAddress('/api/elevenlabs?id=one').pathname,'/api/elevenlabs');
});
test('scene export strips credentials, provider settings and draft-only metadata',()=>{
 const result=studentScene({hasPublished:true,sceneId:'tutorial',secret:'never',providers:{secret:'never'},rows:[{id:'one',text:'Hello',speaker:'hero',secret:'never',clip:{url:'/api/recordings?id=one',duration:1,secret:'never'}}]});
 assert.ok(!JSON.stringify(result).includes('never'));assert.equal(result.rows[0].clip.duration,1);
 assert.throws(()=>studentScene({hasPublished:false,rows:[]}));
});
