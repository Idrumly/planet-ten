// Google deployment wrapper. Credentials remain in Script Properties.
// GameSaves is separate from the original pilot Saves table.
function doPost(e){
 var raw=e&&e.postData&&e.postData.contents;
 try{
  if(typeof raw!=='string'||raw.length>250000)throw Error('invalid_request');
  var r=JSON.parse(raw);if(!r.route)return pilotDoPost(e);
  return json_(gameRequest_(r));
 }catch(err){return json_({ok:false,status:err.status||400,error:err.status?err.message:'The save service could not complete this request. Please retry.'});}
}
function gameRequest_(r){
 var p=PropertiesService.getScriptProperties(),id=p.getProperty('SPREADSHEET_ID');
 if(!id||typeof r.token!=='string'||r.token.length>200)throw new GameBackend.GameError('Enter your bee access code.',401);
 var hash=hash_(r.token),bee=hash===p.getProperty('PILOT_TOKEN_HASH')?'pilot-bee':p.getProperty('BEE_TOKEN_'+hash);
 if(!bee)throw new GameBackend.GameError('That bee access code was not found.',401);
 var lock=LockService.getScriptLock();if(!lock.tryLock(5000))throw new GameBackend.GameError('The class save is busy. Please retry in a moment.',503);
 try{
  var book=SpreadsheetApp.openById(id),bees=book.getSheetByName('Bees').getDataRange().getValues();
  var entry=bees.slice(1).find(function(row){return row[0]===bee;});
  if(!entry||entry[2]!==true)throw new GameBackend.GameError('This bee is not enabled.',403);
  var sheet=book.getSheetByName('GameSaves'),wordSheet=book.getSheetByName('WordBank');
  if(!sheet||!wordSheet)throw new GameBackend.GameError('The game connection is not set up yet.',503);
  var words=wordSheet.getDataRange().getValues().slice(1).filter(function(row){return !!row[0];}).map(function(row){return JSON.parse(row[1]);});
  var service=GameBackend.createGameService({words:words,uuid:function(){return Utilities.getUuid();}});
  var rows=sheet.getDataRange().getValues(),index=rows.findIndex(function(row,i){return i>0&&row[0]===bee;});
  var state=index<0?service.fresh(bee,{name:'Sp’lling · connection preview'}):JSON.parse(rows[index].slice(3).join(''));
  var transaction=GameBackend.transact(service,state,{route:r.route,data:r.data||{},requestId:r.requestId,payloadHash:hash_(JSON.stringify({route:r.route,data:r.data||{}}))});
  if(index<0||transaction.changed){
   var text=JSON.stringify(transaction.state);if(text.length>240000)throw new GameBackend.GameError('This save needs more storage. Your previous progress is safe.',507);
   var cells=[bee,transaction.state.revision,new Date().toISOString()];
   for(var i=0;i<16;i++)cells.push(text.slice(i*15000,(i+1)*15000));
   sheet.getRange(index<0?sheet.getLastRow()+1:index+1,1,1,19).setValues([cells]);SpreadsheetApp.flush();
  }
  if(r.route==='landing')transaction.result.classSeeds=rows.slice(1).filter(function(row){return row[0]!==bee&&row[3];}).reduce(function(total,row){try{return total+Object.keys(JSON.parse(row.slice(3).join('')).garden.collection).length;}catch(_){return total;}},Object.keys(transaction.state.garden.collection).length);
  return {ok:true,data:transaction.result};
 }finally{lock.releaseLock();}
}
function setupGameBackend(){
 var book=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID'));
 if(!book.getSheetByName('GameSaves')){
  var sheet=book.insertSheet('GameSaves');sheet.getRange(1,1,1,19).setValues([['Bee ID','Revision','Updated UTC'].concat(Array.from({length:16},function(_,i){return 'State '+(i+1);}))]);sheet.setFrozenRows(1);
 }
 if(!book.getSheetByName('WordBank')){var bank=book.insertSheet('WordBank');bank.getRange(1,1,1,2).setValues([['Word','Approved game content']]);bank.setFrozenRows(1);}
 console.log('Game storage is ready. The original pilot save is unchanged.');
}
