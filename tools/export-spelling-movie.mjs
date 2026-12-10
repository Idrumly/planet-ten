// Copy the existing uploaded memory movie; never generate or re-encode it.
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
export async function exportMovie({token,output}){
 const url=new URL('https://planet-ten-spelling-teacher.idrumly.chatgpt.site/api/pages-export');
 url.searchParams.set('path','/api/library-memory-video');
 const response=await fetch(url,{headers:{'OAI-Sites-Authorization':'Bearer '+token,'X-Pages-Export':token},redirect:'error',signal:AbortSignal.timeout(180000)});
 if(!response.ok)throw Error('Movie export HTTP '+response.status);
 if(!(response.headers.get('content-type')||'').startsWith('video/mp4'))throw Error('Expected an MP4 movie.');
 const bytes=new Uint8Array(await response.arrayBuffer());
 if(!bytes.length)throw Error('The movie is empty.');
 const hash=createHash('sha256').update(bytes).digest('hex');
 await mkdir(output,{recursive:true});
 const file=path.join(output,'library-memory-'+hash+'.mp4');
 await writeFile(file,bytes,{flag:'wx'});
 const result={file,bytes:bytes.length,sha256:hash,requiresSmallerReleaseCopy:bytes.length>=100*1024*1024};
 await writeFile(path.join(output,'movie-export-report.json'),JSON.stringify(result,null,2));
 return result;
}
