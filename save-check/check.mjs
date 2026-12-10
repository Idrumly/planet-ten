import {createSaveClient} from './google-save.mjs';
const $ = id => document.getElementById(id);
let client, current, pending;
function show(data) { current=data; $('honey').textContent=data.save.honeyHexes; $('seeds').textContent=data.save.seedIds.length; $('revision').textContent=data.revision; $('memory').hidden=false; }
async function busy(task) {
  document.querySelectorAll('button').forEach(b=>b.disabled=true);
  try { await task(); } catch(error) { $('status').textContent=error.message; }
  finally { document.querySelectorAll('button').forEach(b=>b.disabled=false); }
}
$('connect').onsubmit=event=>{event.preventDefault();void busy(async()=>{
  client=createSaveClient({token:$('code').value.trim()}); current=null; pending=null; $('memory').hidden=true;
  $('status').textContent='Loading from Google…';show(await client.load());$('code').value='';$('connect').hidden=true;
  $('status').textContent='Connected. This save loaded without a Google sign-in.';
});};
$('save').onclick=()=>void busy(async()=>{
  // Keep the exact request on an uncertain response. Retrying cannot award twice.
  pending ||= {save:{...current.save,honeyHexes:current.save.honeyHexes+1},revision:current.revision,id:crypto.randomUUID()};
  $('status').textContent='Saving to Google…';
  try {show(await client.save(pending.save,pending.revision,pending.id));pending=null;$('status').textContent='Saved. Reload here or open this page on another device to check it.';}
  catch(error){if(error.code==='revision_conflict')pending=null;throw error;}
});
$('reload').onclick=()=>void busy(async()=>{ $('status').textContent='Reading the saved memory again…';show(await client.load());pending=null;$('status').textContent='Reloaded from Google. These are the centrally saved values.'; });
$('disconnect').onclick=()=>{client=null;current=null;pending=null;$('code').value='';$('connect').hidden=false;$('memory').hidden=true;$('status').textContent='Code forgotten on this page.';$('code').focus();};
