'use strict';
const $=id=>document.getElementById(id);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(id,label,primary=false)=>'<button id="'+id+'"'+(primary?' class="primary"':'')+'>'+esc(label)+'</button>';
const field=(id,label,val='',type='text')=>'<label>'+esc(label)+'<input id="'+id+'" type="'+type+'" value="'+esc(val)+'"></label>';
const select=(id,label,values)=>'<label>'+esc(label)+'<select id="'+id+'">'+values.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('')+'</select></label>';
const panel=(title,body,full=false)=>'<article class="lab-panel'+(full?' full':'')+'"><h2>'+esc(title)+'</h2>'+body+'</article>';
const metrics=items=>'<div class="metrics">'+items.map(([k,v])=>'<div class="metric"><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>').join('')+'</div>';
const table=(head,rows)=>'<div class="table-wrap"><table><thead><tr>'+head.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const controls=(...x)=>'<div class="controls">'+x.join('')+'</div>';
const result=(id)=>'<div class="result" id="'+id+'" aria-live="polite"></div>';
const set=(id,html)=>{$(id).innerHTML=html};
const say=s=>{$('status').textContent=s};
const on=(id,fn,event='click')=>$(id).addEventListener(event,fn);
const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(n);
const download=(name,text,type='text/plain')=>{const u=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
const csv=(name,rows)=>download(name,E.csv(rows),'text/csv;charset=utf-8');
const bar=(label,value,max)=>'<div><small>'+esc(label)+'</small><div class="bar"><span style="width:'+Math.max(0,Math.min(100,value/max*100||0))+'%"></span></div></div>';
const layout=(...x)=>set('workbench','<div class="layout">'+x.join('')+'</div>');
window.workbenches={};
function define(key,repo,title,category,description,note,init){workbenches[key]={repo,title,category,description,note,init}}
const GUIDE={
assets:'Register equipment, import a fictional CSV, allocate it to a team, release it and export the lifecycle log. Try importing the same ID twice to see the duplicate guard.',
pdf:'Paste a short policy, ask a specific question, then compare ranked line references with a query that has no match.',
offline:'Paste local document text, find evidence from the sample and export extracts without uploading content.',
tender:'Add a short tender clause and search for a specific obligation. Inspect the source line before making a decision.',
ollama:'Paste fictional reference text, retrieve matching passages and inspect the grounded prompt before using a configured local model.',
vision:'Inspect the sample evidence, then upload a synthetic image to calculate brightness and contrast. No camera or model inference is required.',
metro:'Choose two stations and compute the shortest weighted route. Compare alternate endpoints and export the itinerary.',
health:'Choose a sample service and time slot, reserve it, reject a duplicate booking, and cancel the reservation. No patient data or real appointment.',
space:'Filter a planet, compare its measurements and inspect the chart.',
trends:'Choose a learning task, mark it complete, observe progress and export the roadmap.',
yaml:'Enter valid student records, set a GPA threshold, validate and export. Then try a threshold outside 0–4.',
devops:'Create a sample resource with POST, inspect its ID, use PATCH with only one changed field and view the response trace.',
fastapi:'Try POST, GET, PATCH and DELETE against the simulated endpoint; compare validation and missing-resource responses.',
tests:'Run the sample assertions, add a case with an intentionally wrong expected result and inspect the failure.',
docker:'Configure a valid port, build and start the simulated container, then stop it. Try an invalid port to see blocked actions.',
bakery:'Queue a sample order and fulfill it. Try a quantity greater than stock to see the rejection and audit trail.',
dsa:'Enter a string, run vowel sorting and inspect how the algorithm preserves consonant positions.',
shop:'Use the customer storefront for a full catalogue, planner, account, checkout and order tracking. This workbench demonstrates the original receipt workflow.',
restaurant:'Use the customer storefront for the full menu, meal planning, sign-in demonstration, checkout and order history. This workbench preserves the original receipt workflow.'
};
function workspaceNav(key,app,steps){
 let nav=document.getElementById('workspace-nav'), guide=document.getElementById('workspace-guide');
 if(!nav){nav=document.createElement('div');nav.id='workspace-nav';nav.className='workspace-nav';nav.setAttribute('role','group');nav.setAttribute('aria-label','Workspace views');$('workbench').before(nav);guide=document.createElement('article');guide.id='workspace-guide';guide.className='lab-panel workspace-guide';guide.hidden=true;nav.after(guide)}
 if(key==='restaurant'||key==='shop'){const link=document.createElement('a');link.href='../customer/index.html?brand='+key;link.className='customer-launch';link.textContent='Open full customer experience ↗';$('note').after(link)}
 const panels=[...document.querySelectorAll('#workbench .lab-panel')];
 let labels=panels.map(p=>p.querySelector('h2')?.textContent||'Workspace');
 guide.innerHTML='<h2>Try the full workflow</h2><p>'+esc(GUIDE[key]||app.description)+'</p><ol>'+steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol><p class="notice">'+esc(app.note)+'</p><button id="go-workspace">Return to all tools</button>';
 const options=[['all','All tools'],...labels.map((n,i)=>[String(i),n]),['guide','Walkthrough']];
 nav.innerHTML=options.map(([v,t])=>'<button data-workspace-view="'+esc(v)+'" aria-pressed="'+(v==='all')+'">'+esc(t)+'</button>').join('');
 function choose(view){for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.workspaceView===view));$('workbench').hidden=view==='guide';guide.hidden=view!=='guide';panels.forEach((p,i)=>{p.hidden=view!=='all'&&view!==String(i);p.classList.toggle('workspace-full',view===String(i))})}
 nav.querySelectorAll('button').forEach(b=>b.onclick=()=>choose(b.dataset.workspaceView));$('go-workspace').onclick=()=>choose('all');choose('all')
}

function boot(){
const key=new URLSearchParams(location.search).get('project')||document.body.dataset.project||'assets';
const app=workbenches[key];if(!app){$('title').textContent='Project not found';return}
document.body.dataset.experience=key;
const steps={assets:['Register','Assign','Maintain'],shop:['Browse','Add to basket','Receipt'],restaurant:['Choose dishes','Build order','Review receipt'],health:['Choose service','Select slot','Reserve'],pdf:['Load text','Find evidence','Export'],offline:['Import local text','Search','Inspect sources'],tender:['Review clauses','Find evidence','Export'],ollama:['Retrieval','Source excerpts','Grounded prompt'],vision:['Sample evidence','Inspect image','Analyze pixels'],metro:['Choose stations','Calculate shortest route','Export itinerary'],space:['Filter planets','Compare values','Export'],trends:['Explore technologies','Track progress','Export roadmap'],yaml:['Enter records','Validate schema','Export'],devops:['Build request','Execute','Inspect trace'],fastapi:['Configure method','Validate JSON','Inspect contract'],tests:['Define case','Run assertions','Review results'],docker:['Configure runtime','Generate file','Simulate lifecycle'],bakery:['Queue order','Check stock','Fulfill'],dsa:['Enter input','Sort vowels','Inspect trace']};
const intro=steps[key]||[];if(!['assets','shop','restaurant','health','bakery','space'].includes(key))$('heroVisual').innerHTML='<div class="flow-visual">'+intro.map((label,i)=>'<div><span class="flow-node">'+(i+1)+'</span><strong>'+esc(label)+'</strong></div>').join('')+'</div>';
$('title').textContent=app.title;$('category').textContent=app.category;$('intro').textContent=app.description;$('note').textContent=app.note;$('source').href='https://github.com/Smriti2303/'+app.repo;document.title=app.title+' | Smriti Mahajan';
function reset(){say('');app.init(key);document.querySelectorAll('.customer-launch').forEach(n=>n.remove());workspaceNav(key,app,intro);document.querySelectorAll('.lab-panel').forEach((p,i)=>{p.style.animationDelay=(i*45)+'ms'})}
on('reset',reset);on('theme',()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark'});reset()
}
document.addEventListener('DOMContentLoaded',boot);
