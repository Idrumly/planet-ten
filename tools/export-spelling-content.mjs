// Private export helper. Pass {token, output} as one JSON line on stdin.
// Only approved student content is exported; no provider configuration or roster.
import {mkdir,writeFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const ORIGIN='https://planet-ten-spelling-teacher.idrumly.chatgpt.site';
const SCENES=['tutorial','movement','weeding','reunion','collector','runes','celebration','prologue','chapter-one-challenge','chapter-one-finale'];
export function mediaAddress(input){
 const url=new URL(input,ORIGIN);
 if(url.origin!==ORIGIN||url.username||url.password||!/^\/api\/(?:speechify|elevenlabs|azure-speech|recordings|library-memory-video)$/.test(url.pathname))throw Error('Unexpected media destination; export stopped.');
 return url;
}
export function studentScene(plan){
 if(!plan.hasPublished||!Array.isArray(plan.rows))throw Error('Scene is not finalized.');
 return {sceneId:plan.sceneId,hasPublished:true,rows:plan.rows.map(row=>{
  const clean={};for(const field of ['id','text','speaker','kind','duration','subtitle','phase','action'])if(row[field]!==undefined)clean[field]=row[field];
  if(row.clip?.url)clean.clip={url:row.clip.url,duration:row.clip.duration};
  return clean;
 })};
}
export async function exportContent({token,output,fetcher=fetch,onProgress=()=>{}}){
 if(typeof token!=='string'||!token)throw Error('An owner-authorized Sites export token is required.');
 output=path.resolve(output);
 try{await stat(output);throw Error('Choose a new output directory.');}catch(e){if(e.code!=='ENOENT')throw e;}
 await mkdir(path.join(output,'media'),{recursive:true});
 async function get(url){
  const target=new URL(url,ORIGIN);if(target.origin!==ORIGIN)throw Error('Unexpected export destination.');
  const exportURL=new URL('/api/pages-export',ORIGIN);exportURL.searchParams.set('path',target.pathname+target.search);
  const response=await fetcher(exportURL.href,{headers:{'OAI-Sites-Authorization':'Bearer '+token,'X-Pages-Export':token},redirect:'error',signal:AbortSignal.timeout(60000)});
  if(!response.ok)throw Error('Export request failed: '+target.pathname+' (HTTP '+response.status+').');
  return response;
 }
 const audio=new Map(),missing=[];
 async function localMedia(input){
  const url=mediaAddress(input);if(audio.has(url.href))return audio.get(url.href);
  const response=await get(url.href),type=(response.headers.get('content-type')||'').split(';')[0];
  const extension={'audio/mpeg':'mp3','audio/mp3':'mp3','audio/ogg':'ogg','audio/wav':'wav','audio/x-wav':'wav','audio/mp4':'m4a','audio/webm':'webm','video/mp4':'mp4'}[type];
  if(!extension)throw Error('Unexpected exported media type: '+type);
  const bytes=new Uint8Array(await response.arrayBuffer());
  if(!bytes.length||bytes.length>100*1024*1024)throw Error('Media is empty or exceeds GitHub single-file budget.');
  const file='media/'+createHash('sha256').update(bytes).digest('hex')+'.'+extension;
  await writeFile(path.join(output,file),bytes);audio.set(url.href,file);return file;
 }
 const garden=await(await get('/api/garden?bee=preview')).json();
 if(!Array.isArray(garden.words)||!garden.words.length)throw Error('No approved, recorded words returned.');
 const words=new Array(garden.words.length);let nextWord=0,completedWords=0;
 async function wordWorker(){while(nextWord<garden.words.length){const index=nextWord++,word=garden.words[index];
  const clean={};for(const key of ['word','sentence','definition','partOfSpeech','wordHistory','human','flowerPrompt','needsFreeContext'])if(word[key]!==undefined)clean[key]=word[key];
  clean.audio={};for(const [kind,clip] of Object.entries(word.audio||{})){if(!clip.url){missing.push('word:'+word.word+':'+kind);continue;}clean.audio[kind]={url:await localMedia(clip.url),voice:clip.voice};}
  words[index]=clean;completedWords++;
  if(completedWords%10===0)onProgress({words:completedWords,totalWords:garden.words.length,media:audio.size});
 }}
 await Promise.all(Array.from({length:4},wordWorker));
 const scenes={};
 for(const scene of SCENES){
  const plan=await(await get('/api/tutorial-audio?scene='+scene)).json();
  if(!plan.hasPublished){missing.push('unpublished-scene:'+scene);continue;}
  const clean=studentScene(plan);
  for(const row of clean.rows){if(!row.clip?.url){missing.push('cue:'+scene+':'+row.id);continue;}row.clip.url=await localMedia(row.clip.url);}
  scenes[scene]=clean;
  onProgress({scene,media:audio.size});
 }
 const alphabet=await(await get('/api/azure-speech?alphabet=1')).json(),letters=[];
 for(const clip of alphabet.clips||[]){if(clip.url)letters.push({key:clip.key,url:await localMedia(clip.url)});}
 const snapshot={schema:1,words,scenes,alphabet:{clips:letters}};
 await writeFile(path.join(output,'student-content.json'),JSON.stringify(snapshot,null,2));
 const report={words:words.length,scenes:Object.keys(scenes).length,media:audio.size,missing,ready:missing.length===0,movies:'Uploaded library movie and final movie integration still require verification.'};
 await writeFile(path.join(output,'export-report.json'),JSON.stringify(report,null,2));return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 let input='';for await(const chunk of process.stdin)input+=chunk;
 try{console.log(JSON.stringify(await exportContent(JSON.parse(input)),null,2));}
 catch(error){console.error(error.message);process.exitCode=1;}
}
