import {spawn} from 'node:child_process';
import {mkdir,stat,writeFile} from 'node:fs/promises';
import path from 'node:path';
// Original files stay untouched. Usage: node prepare-cutscene-movies.mjs ffmpeg originals output
const [ffmpeg,source,output]=process.argv.slice(2);
if(!ffmpeg||!source||!output)throw Error('Provide ffmpeg, original movie directory, and a new output directory.');
try{await stat(output);throw Error('Choose a new release directory.');}catch(e){if(e.code!=='ENOENT')throw e;}
await mkdir(output,{recursive:true});
const movies=[['opening-titles','mp4'],['prologue','webm'],['chapter-one-challenge','webm'],['chapter-one-finale','webm']];
const reports=[];
for(const [name,ext] of movies){
 const input=path.resolve(source,name+'.'+ext),target=path.resolve(output,name+'.mp4');
 console.log('Preparing '+name);
 await new Promise((resolve,reject)=>{
  const p=spawn(ffmpeg,['-hide_banner','-loglevel','error','-nostdin','-n','-i',input,'-map','0:v:0','-map','0:a:0','-vf',"scale=w='min(1280,iw)':h=-2:out_range=tv,fps=30",'-c:v','libx264','-preset','medium','-crf','22','-maxrate','2400k','-bufsize','4800k','-threads','4','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart',target],{stdio:['ignore','ignore','inherit'],windowsHide:true});
  p.on('error',reject);p.on('exit',code=>code===0?resolve():reject(Error(name+' encode failed: '+code)));
 });
 const bytes=(await stat(target)).size;
 if(bytes>=100*1024*1024)throw Error(name+' still exceeds the single-file release budget.');
 reports.push({name,file:name+'.mp4',bytes,originalBytes:(await stat(input)).size});
 console.log(JSON.stringify(reports.at(-1)));
}
await writeFile(path.join(output,'movie-release-report.json'),JSON.stringify(reports,null,2));
