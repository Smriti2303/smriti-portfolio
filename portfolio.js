const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const concepts={
 'IT-Asset-Management-system':['ASSET SYSTEM','Register','Allocation','Maintenance'],
 'E-commerce-project':['WEB INTERFACE','Browse','Cart','Sample checkout'],
 'Metro-Navigation-Application':['ROUTE FINDER','Origin','Shortest path','Destination'],
 'Devops':['API ENGINEERING','GET /','GET /items/42','Response JSON'],
 'leetcode-dsa':['ALGORITHMS','Input','Sort vowels','Output']
};
let category='All';
function card(p,large=false){
 const href=demoLink(p),isLive=p.kind.startsWith('Live')||p.kind==='Interactive workbench';
 const visual=(large||p.image)?(p.image?'<a class="project-image" href="'+href+'" aria-label="Launch '+escapeHTML(p.name)+'"><img loading="lazy" src="'+p.image+'" alt="'+escapeHTML(p.imageAlt||p.name+' real dashboard screenshot')+'"></a>':concepts[p.repo]?'<a class="concept-image" href="'+href+'" aria-label="Open '+escapeHTML(p.name)+' preview"><small>'+escapeHTML(concepts[p.repo][0])+'</small><div class="concept-flow">'+concepts[p.repo].slice(1).map((x,i)=>(i?'<span aria-hidden="true">→</span>':'')+'<b>'+escapeHTML(x)+'</b>').join('')+'</div><span class="concept-caption">Interactive workflow ↗</span></a>':''):'';
 return '<article class="project-card">'+visual+'<div class="project-content"><div class="card-meta"><span class="badge '+(isLive?'':'preview')+'">'+escapeHTML(p.kind)+'</span><span class="card-category">'+escapeHTML(p.category)+'</span></div><h3>'+escapeHTML(p.name)+'</h3><p>'+escapeHTML(p.desc)+'</p><span class="stack">'+escapeHTML(p.stack)+'</span><div class="card-actions"><a href="'+href+'" aria-label="'+(isLive?'Launch ':'Open workbench: ')+escapeHTML(p.name)+'">'+(isLive?'Launch demo':'Open preview')+' ↗</a><a href="'+REPO+p.repo+'" aria-label="Source code: '+escapeHTML(p.name)+'">Source code ↗</a></div></div></article>';
}
document.getElementById('featured').innerHTML=FEATURE_ORDER.map(r=>PROJECTS.find(p=>p.repo===r)).filter(Boolean).map(p=>card(p,true)).join('');
const cats=['All',...DISCIPLINES.map(d=>d.category)];
document.getElementById('disciplines').innerHTML=DISCIPLINES.map(d=>'<a href="#all" class="discipline" data-jump="'+escapeHTML(d.category)+'"><span class="discipline-symbol">'+escapeHTML(d.symbol)+'</span><span><strong>'+escapeHTML(d.title)+'</strong><small>'+escapeHTML(d.desc)+'</small></span><span aria-hidden="true" class="discipline-arrow">↗</span></a>').join('');
document.getElementById('filters').innerHTML=cats.map(c=>'<button type="button" class="filter" aria-pressed="'+(c===category)+'" data-category="'+escapeHTML(c)+'">'+escapeHTML(c)+'</button>').join('');
const search=document.getElementById('search'),clear=document.getElementById('clear-filters');
function render(){let q=search.value.toLowerCase().trim(),terms=q.split(/\s+/).filter(Boolean);const data=PROJECTS.filter(p=>(category==='All'||p.category===category)&&terms.every(t=>[p.name,p.desc,p.stack,p.repo,p.category].join(' ').toLowerCase().includes(t)));document.getElementById('project-count').textContent=data.length+' '+(data.length===1?'project':'projects')+' shown';clear.hidden=category==='All'&&!q;document.getElementById('library').innerHTML=data.length?data.map(p=>card(p)).join(''):'<div class="empty-state"><h3>No matching projects</h3><p>Clear the filters or use a different search term.</p></div>';}
function selectCategory(c){category=c;document.querySelectorAll('[data-category]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.category===c)));render();}
document.querySelectorAll('[data-category]').forEach(b=>b.addEventListener('click',()=>selectCategory(b.dataset.category)));
document.querySelectorAll('[data-jump]').forEach(b=>b.addEventListener('click',()=>{search.value='';selectCategory(b.dataset.jump);}));
search.addEventListener('input',render);clear.addEventListener('click',()=>{search.value='';selectCategory('All');search.focus();});render();
document.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{const p=img.parentElement;if(p){const alt=document.createElement('span');alt.className='image-fallback';alt.textContent=img.alt+' — image unavailable; the demo link remains accessible.';img.replaceWith(alt);}}));
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');io.unobserve(e.target);}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(x=>io.observe(x));}
