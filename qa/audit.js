'use strict';
const $=id=>document.getElementById(id);
const base='../',lab=s=>base+'demos/lab/?project='+s;
const projects=[
 ['PolicyDesk','policydesk','/PolicyDesk/'],['DS Vision','vision',lab('vision')],['FlowWitness','flowwitness',base+'demos/flowwitness/'],['RuleShift','ruleshift',base+'demos/ruleshift/'],['SheetGate','sheetgate',base+'demos/sheetgate/'],['Bakery operations','bakery',lab('bakery')],['IT Asset Management','assets',lab('assets')],['E-commerce','shop',lab('shop')],['PDF Query Chatbot','pdf',lab('pdf')],['Offline PDF Chatbot','offline',lab('offline')],['Tender Chatbot','tender',lab('tender')],['PDF Chatbot with Ollama','ollama',lab('ollama')],['Metro Navigation','metro',lab('metro')],['HealthcareHub','health',lab('health')],['Smiirestro','restaurant',lab('restaurant')],['Explore Space','space',lab('space')],['AI Trends 2025','trends',lab('trends')],['Python YAML Project','yaml',lab('yaml')],['DevOps FastAPI','devops',lab('devops')],['Test Automation','tests',lab('tests')],['Docker Experiments','docker',lab('docker')],['LeetCode / DSA','dsa',lab('dsa')],['FastAPI Learning','fastapi',lab('fastapi')]
];
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function assert(ok,why){if(!ok)throw Error(why)}
async function until(predicate,detail,timeout=8000){const start=performance.now();while(performance.now()-start<timeout){if(predicate())return;await pause(45)}throw Error(detail)}
function appendRow(result){const tr=document.createElement('tr');for(const [i,value] of [result.name,result.result,result.width??'—',result.detail].entries()){const td=document.createElement('td');td.textContent=value;if(i===1)td.className=result.result==='PASS'?'pass':'fail';tr.append(td)}$('rows').append(tr)}
async function one([name,slug,url],width){
 const frame=document.createElement('iframe');frame.title=name;frame.width=String(width);frame.height='900';const started=performance.now();let measured=null;
 try{
  const ready=new Promise((resolve,reject)=>{frame.onload=resolve;frame.onerror=()=>reject(Error('Frame load failed'));setTimeout(()=>reject(Error('Frame load timed out')),12000)});
  frame.src=url;$('stage').append(frame);await ready;
  const w=frame.contentWindow,d=frame.contentDocument;assert(d&&w,'Frame not accessible on same origin');
  const q=s=>d.querySelector(s),id=x=>q('#'+x),txt=x=>id(x)?.textContent||'',click=x=>{assert(id(x),'Missing control '+x);id(x).click()},csel=s=>{assert(q(s),'Missing control '+s);q(s).click()},set=(x,v,event='input')=>{assert(id(x),'Missing field '+x);id(x).value=v;id(x).dispatchEvent(new w.Event(event,{bubbles:true}))};
  const layout=()=>{measured=w.innerWidth;assert(measured===width,'Expected '+width+'px, measured '+measured+'px');assert(d.documentElement.scrollWidth<=width+1,'Horizontal overflow: '+d.documentElement.scrollWidth+'px at '+width+'px')};
  await until(()=>q('h1')&&(slug==='policydesk'?q('#account option'):['sheetgate','flowwitness','ruleshift'].includes(slug)?q('.kpi-num'):q('#workbench .lab-panel')),'Workbench did not initialize');
  layout();let detail='';
  const check=(x,v)=>assert(txt(x).includes(v),x+' missing expected '+v);
  if(slug==='policydesk'){
   csel('[data-question]');await until(()=>q('.source-button'),'Cited answer missing');csel('.source-button');assert(id('source-dialog').open,'Source dialog not opened');layout();csel('.dialog-head button');set('account',id('account').options[1].value,'change');check('library-count','documents');detail='Cited question, source, account scope';
  }else if(slug==='vision'){
   const canvas=d.createElement('canvas');canvas.width=4;canvas.height=4;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,4,4);
   const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));const transfer=new w.DataTransfer();transfer.items.add(new w.File([blob],'white.png',{type:'image/png'}));id('imageFile').files=transfer.files;id('imageFile').dispatchEvent(new w.Event('change',{bubbles:true}));await until(()=>txt('status').includes('computed'),'Image analysis did not finish');check('stats','255.0');detail='Synthetic 4×4 image: brightness 255';
  }else if(slug==='flowwitness'){
   click('healthy');await until(()=>[...d.querySelectorAll('.kpi-num')][3]?.textContent.trim()==='0','Healthy example not zero exceptions');csel('[data-page="inputs"]');layout();csel('[data-page="overview"]');detail='Healthy evidence and inputs layout';
  }else if(slug==='ruleshift'){
   set('newThreshold','25000');click('simulate');await until(()=>[...d.querySelectorAll('.kpi-num')][1]?.textContent.trim()==='0','Equal thresholds changed decisions');csel('[data-page="documents"]');layout();csel('[data-page="dependencies"]');layout();detail='Equal threshold replay; source and dependency layouts';
  }else if(slug==='sheetgate'){
   click('run');await until(()=>[...d.querySelectorAll('.kpi-num')].map(x=>x.textContent.trim()).join(',')==='32,25,7,1','Incorrect sample validation');
   csel('[data-page="rules"]');layout();csel('[data-page="rows"]');layout();detail='32 rows, 25 accepted, 7 rejected; rules and row views';
  }else if(slug==='bakery'){
   click('order');click('process');check('inventory','4');set('qty','100');click('order');click('process');check('orders','Rejected');detail='Fulfillment decrements stock; oversell rejected';
  }else if(slug==='assets'){
   click('apply');check('rows','Team B');set('action','Release','change');click('apply');check('status','updated');
   {assert(id('assetImport'),'Bulk import control missing');const chooseCSV=()=>{const transfer=new w.DataTransfer();transfer.items.add(new w.File(['ID,Type,Team,Status\nIT-201,Laptop,Team C,Allocated\n'],'synthetic.csv',{type:'text/csv'}));id('assetImport').files=transfer.files;id('assetImport').dispatchEvent(new w.Event('change',{bubbles:true}))};chooseCSV();await until(()=>txt('importFeedback').includes('1 valid assets imported'),'CSV import failed');check('rows','IT-201');chooseCSV();await until(()=>txt('importFeedback').includes('Import rejected'),'Duplicate import not rejected');assert(d.querySelectorAll('[data-asset="IT-201"]').length===1,'Duplicate asset created')}detail='Allocate/release, validated CSV import and duplicate guard';
  }else if(['shop','restaurant'].includes(slug)){
   assert(d.querySelectorAll('.product-card').length>=6,'Product catalog missing');csel('[data-add]');csel('[data-inc]');csel('[data-dec]');if(id('discount')){set('discount','101');assert(id('checkout').disabled,'Invalid discount accepted');set('discount','10');assert(!id('checkout').disabled,'Valid cart disabled')}click('checkout');check('receipt','Sample total');if(id('receiptHistory'))check('receiptHistory','001');detail='Cart quantity, discount validation, receipt and history';
  }else if(['pdf','offline','tender','ollama'].includes(slug)){
   set('doc','Synthetic evidence\nOther line');set('query','Synthetic');click('searchDocs');check('evidence','Line 1');set('query','qqqqzzzz');click('searchDocs');check('evidence','No matching evidence');detail='Ranked evidence and no-match result';
  }else if(slug==='metro'){click('route');check('journey','Central');check('journey','Airport');detail='Weighted shortest path';}
  else if(slug==='health'){click('book');check('bookings','General consultation');click('book');check('status','available');csel('[data-cancel]');assert(!q('[data-cancel]'),'Cancel failed');detail='Reserve, duplicate rejection, cancellation';}
  else if(slug==='space'){set('planet','Earth');check('status','1 planets');detail='Planet filter and chart';}
  else if(slug==='trends'){csel('[data-task]');check('progress','1/5');detail='Learning roadmap progress';}
  else if(slug==='yaml'){set('gpa','3.9');click('run');check('validation','Casey');set('gpa','9');click('run');check('validation','Minimum GPA must');detail='Valid GPA filter and invalid threshold';}
  else if(['devops','fastapi'].includes(slug)){set('method','POST','change');click('send');check('response','HTTP 201');set('method','PATCH','change');set('id','3');set('body','{"price":1500}');click('send');check('response','HTTP 200');check('response','1500');detail='REST create and partial update';}
  else if(slug==='tests'){click('execute');check('status','5/5');set('expected','999');click('add');check('status','5/6');detail='Detect deliberate failing test';}
  else if(slug==='docker'){click('build');click('start');check('lifecycle','Running');click('stop');set('port','70000');assert(id('build').disabled&&id('start').disabled&&id('export').disabled,'Invalid configuration left active actions');detail='Container lifecycle and invalid-port guard';}
  else if(slug==='dsa'){click('solve');check('solution','lEOtcede');detail='Expected vowel-sort result';}
  else throw Error('No acceptance scenario');
  if(!['policydesk','sheetgate','ruleshift','flowwitness'].includes(slug)){const nav=id('workspace-nav');assert(nav,'Workspace navigation missing');const views=[...nav.querySelectorAll('[data-workspace-view]')];assert(views.length>=3,'Workspace tabs missing');for(const view of views){view.click();layout();if(view.dataset.workspaceView==='guide')assert(!id('workspace-guide').hidden,'Walkthrough did not show');else if(view.dataset.workspaceView!=='all')assert(d.querySelectorAll('#workbench .lab-panel:not([hidden])').length===1,'Panel view failed')}csel('[data-workspace-view="all"]');assert(d.querySelectorAll('#workbench .lab-panel[hidden]').length===0,'All tools not restored');detail+='; workspace views'}layout();await Promise.allSettled([...d.images].map(i=>i.decode()));const broken=[...d.images].filter(i=>i.getBoundingClientRect().width>0&&!i.naturalWidth);assert(!broken.length,'Broken visible image: '+broken.map(i=>i.alt||i.src).join(', '));
  if(id('theme')){click('theme');layout();click('reset');layout()}
  return {name,slug,result:'PASS',width:measured,detail,ms:Math.round(performance.now()-started)};
 }catch(e){return {name,slug,result:'FAIL',width:measured,detail:String(e.message||e),ms:Math.round(performance.now()-started)}}
 finally{frame.remove()}
}
let lastReport=null;
$('run').onclick=async()=>{const width=Number($('viewport').value);$('run').disabled=true;$('export').disabled=true;$('rows').replaceChildren();$('done').textContent='0';$('passed').textContent='0';$('failed').textContent='0';$('progress').value=0;let results=[];for(const project of projects){$('status').textContent='Testing '+project[0]+' at '+width+'px…';const result=await one(project,width);results.push(result);appendRow(result);$('done').textContent=results.length;$('passed').textContent=results.filter(x=>x.result==='PASS').length;$('failed').textContent=results.filter(x=>x.result==='FAIL').length;$('progress').value=results.length}
 lastReport={timestamp:new Date().toISOString(),viewport:width,total:results.length,passed:results.filter(x=>x.result==='PASS').length,results};$('status').textContent='Complete — '+lastReport.passed+' of '+lastReport.total+' scenarios passed.';$('export').disabled=false;$('run').disabled=false};
$('export').onclick=()=>{if(!lastReport)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(lastReport,null,2)],{type:'application/json'}));a.download='demo-acceptance-'+lastReport.viewport+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
