import {mkdir,readFile,writeFile,copyFile,stat} from 'node:fs/promises';
import path from 'node:path';
// Make a student-only media candidate. Cinematic voices live inside finished movies.
const [exportDir,movieDir,output]=process.argv.slice(2);
if(!exportDir||!movieDir||!output)throw Error('Provide content export, released movies, and a new output directory.');
try{await stat(output);throw Error('Choose a new output directory.');}catch(e){if(e.code!=='ENOENT')throw e;}
const snapshot=JSON.parse(await readFile(path.join(exportDir,'student-content.json'),'utf8'));
const keepScenes=['tutorial','movement','weeding','reunion','collector','runes','celebration'];
snapshot.scenes=Object.fromEntries(keepScenes.filter(key=>snapshot.scenes[key]).map(key=>[key,snapshot.scenes[key]]));
const references=new Set();
function walk(value){
 if(!value||typeof value!=='object')return;
 for(const [key,child] of Object.entries(value)){
  if(key==='url'&&typeof child==='string'&&child.startsWith('media/')){
   if(!/^media\/[a-f0-9]{64}\.(mp3|ogg|wav|m4a|webm|mp4)$/.test(child))throw Error('Unexpected media path.');
   references.add(child);
  }else walk(child);
 }
}
walk(snapshot);await mkdir(path.join(output,'media'),{recursive:true});
let bytes=0;
for(const file of references){const src=path.join(exportDir,file);await copyFile(src,path.join(output,file));bytes+=(await stat(src)).size;}
await mkdir(path.join(output,'movies'));
snapshot.movies={};
for(const name of ['opening-titles','prologue','chapter-one-challenge','chapter-one-finale']){
 const file=name+'.mp4',src=path.join(movieDir,file),size=(await stat(src)).size;
 if(size>=100*1024*1024)throw Error('Movie exceeds single-file budget: '+name);
 await copyFile(src,path.join(output,'movies',file));bytes+=size;snapshot.movies[name]='movies/'+file;
}
await writeFile(path.join(output,'student-content.json'),JSON.stringify(snapshot));
const report={readyForStudents:false,words:snapshot.words.length,gameplayScenes:Object.keys(snapshot.scenes),audioFiles:references.size,movies:4,mediaBytes:bytes,notes:['Design pages and cinematic-only voice clips excluded.','Game models and textures are a separate runtime dependency build.','Google production services and word-level data must be connected before release.']};
await writeFile(path.join(output,'student-media-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
