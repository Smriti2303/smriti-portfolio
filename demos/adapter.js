/* Static browser transport replacing API calls. All state is a tab-local session. */
const demoRuns=new Map(), demoHistory=[];
function saveBrowser(r){const id=crypto.randomUUID?.()||String(Date.now())+"-"+Math.random();const created=new Date().toISOString();r={...r,id,created};demoRuns.set(id,r);demoHistory.unshift({id,created,summary: r.name||r.run_name||'Browser analysis'});if(demoHistory.length>50){demoRuns.delete(demoHistory.pop().id);}return r;}
async function browserHash(file){if(!crypto.subtle) return '';let b=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
async function browserAPI(url,opts={}){
 if(url.startsWith('/api/demo'))return structuredClone(DEMO_PROJECT==='FlowWitness'?DEMO_SAMPLE[url.includes('healthy')?'healthy':'mismatch']:DEMO_SAMPLE);
 if(url==='/api/history')return demoHistory;
 if(url==='/api/validate')return saveBrowser(DemoEngine.validate(JSON.parse(opts.body)));
 if(url==='/api/simulate')return saveBrowser(DemoEngine.simulate(JSON.parse(opts.body)));
 if(url==='/api/evaluate')return saveBrowser(DemoEngine.evaluate(JSON.parse(opts.body)));
 if(url.includes('upload')||url==='/api/document'){const file=opts.body.get('file');if(!file||file.size>8*1024*1024)throw Error('Select a file under 8 MB.');if(url==='/api/document'){if(!/\.txt$/i.test(file.name))throw Error('Browser demo supports TXT only. Full app supports PDF/DOCX.');return {text:await file.text(),name:file.name};}
 if(url==='/api/upload-manifest'){const m=JSON.parse(await file.text());if(!m||!Array.isArray(m.steps))throw Error('JSON manifest must contain steps.');return m;}
 if(!/\.csv$/i.test(file.name))throw Error('Browser demo supports CSV only; use full app for Excel.');const dataset=DemoEngine.parseCSV(await file.text(),file.name);return url==='/api/upload-table'?{dataset,sha256:await browserHash(file)}:dataset;}
 throw Error('This endpoint requires the full local Python application.');
}
api=browserAPI;
function downloadBrowser(id,format){let r=demoRuns.get(id);if(!r)return;let value,name,mime;if(format==='json'){value=JSON.stringify(r,null,2);name=DEMO_PROJECT.toLowerCase()+'-report.json';mime='application/json';}else{const rows=r.accepted_rows||r.outcomes||r.issues;const headers=r.headers||(DEMO_PROJECT==='RuleShift'?['row','request','value','before','after','status']:['key','expected','actual','issue']);value=DemoEngine.csv(rows,headers);name=DEMO_PROJECT.toLowerCase()+'-report.csv';mime='text/csv';}const a=document.createElement('a'),u=URL.createObjectURL(new Blob([value],{type:mime}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
exportLinks=function(id,formats){$('exports').innerHTML=formats.filter(x=>x[1]!=='xlsx').map(([label,format])=>'<button class="btn mini" data-format="'+esc(format)+'">'+esc(label)+'</button>').join(' ');document.querySelectorAll('[data-format]').forEach(b=>b.onclick=()=>downloadBrowser(id,b.dataset.format));};
loadHistory=async function(){$('historyTable').innerHTML=table(['When (UTC)','Run','Summary','Report'],demoHistory.map(r=>[esc(r.created),esc(r.id),esc(r.summary),'<button class="btn mini" data-download="'+esc(r.id)+'">JSON</button>']));document.querySelectorAll('[data-download]').forEach(b=>b.onclick=()=>downloadBrowser(b.dataset.download,'json'));};
