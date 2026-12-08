
/* ===== v4.2: compare any saved playbooks alongside the examples ===== */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const SEL_KEY='recoveryCompareSelection_v1';
const EX=[['migration','Migration'],['quality','Quality'],['staffing','Staffing'],['completed','Completed PDF model']];
const LESSON={migration:'Control changes and accelerate critical decisions.',quality:'Link corrective actions to outcome measures and coaching.',staffing:'Pair temporary coverage with prioritization and cross-training.',completed:'Connect evidence, decisions, phased actions, dashboard, and sustainment in one finished example.'};
function sources(){
 let ex=EX.map(([k,short])=>({id:'ex:'+k,key:k,short,name:samplePlaybooks[k].program,group:'example',data:samplePlaybooks[k]}));
 let mine=Object.entries(library.items).sort((a,b)=>a[1].name.localeCompare(b[1].name)).map(([id,it])=>({id:'pb:'+id,short:it.name,name:it.name,group:'mine',active:id===library.activeId,data:id===library.activeId?data:(it.data||{})}));
 return ex.concat(mine)}
function getSel(all){let s=null;try{s=JSON.parse(storage.get(SEL_KEY)||'null')}catch(e){}if(!s||!Array.isArray(s.on))return new Set(all.map(x=>x.id));
 let known=new Set(s.known||[]),on=new Set(s.on||[]);all.forEach(x=>{if(!s.known||!known.has(x.id))on.add(x.id)});return on}
function setSel(on,all){storage.set(SEL_KEY,JSON.stringify({on:[...on],known:all.map(x=>x.id)}))}
const T=x=>x.tables||{};
const filledRows=(x,k)=>(T(x)[k]||[]).filter(r=>Array.isArray(r)&&r.some(c=>String(c||'').trim()));
function health(x){let c={Red:0,Yellow:0,Green:0,Unknown:0};for(let i=0;i<10;i++){let r=x.health?.[i]?.rating||'Unknown';c[r]=(c[r]||0)+1}if(c.Unknown===10)return '';return c.Red+' Red · '+c.Yellow+' Yellow · '+c.Green+' Green · '+c.Unknown+' Unknown'}
const ROWS=[
 {cat:'context',label:'Health snapshot',get:x=>health(x)},
 {cat:'context',label:'Recovery condition',get:x=>x.condition},
 {cat:'context',label:'Evidence',get:x=>x.evidence},
 {cat:'context',label:'Consequence of inaction',get:x=>x.inaction},
 {cat:'context',label:'Problem statement',get:x=>x.problem},
 {cat:'context',label:'First decision',get:x=>x.firstDecision},
 {cat:'planning',label:'Recovery objective',get:x=>x.charterObjective},
 {cat:'planning',label:'Initial action sequence',get:x=>filledRows(x,'actionRows').slice(0,3).map(r=>(r[0]?r[0]+': ':'')+(r[1]||'')).join(' • ')},
 {cat:'planning',label:'Immediate actions',get:x=>[x.commit1,x.commit2,x.commit3].filter(v=>String(v||'').trim()).map((v,i)=>(i+1)+'. '+v).join(' ')},
 {cat:'governance',label:'Key stakeholders',get:x=>x.stakeholders},
 {cat:'governance',label:'Decision / support ask',get:x=>x.decisionAsk},
 {cat:'governance',label:'Escalation trigger',get:x=>filledRows(x,'escalationRows').slice(0,2).map(r=>(r[0]?r[0]+': ':'')+(r[1]||'')).join(' • ')},
 {cat:'governance',label:'Leadership commitment',get:x=>x.leadershipCommitment},
 {cat:'measurement',label:'Measures',get:x=>filledRows(x,'measureRows').slice(0,3).map(r=>(r[0]||'')+((r[2]||r[3])?' ('+(r[2]||'?')+' → '+(r[3]||'?')+')':'')).join(' • ')},
 {cat:'measurement',label:'Exit focus',get:x=>x.exit},
 {cat:'measurement',label:'Preventive control',get:x=>x.preventiveControl},
 {cat:'measurement',label:'Transferable lesson',get:(x,s)=>s.group==='example'?LESSON[s.key]:''}
];

/* rebuild the picker in the filter bar */
const bar=document.querySelector('#compareModal .filterbar');
['showMigration','showQuality','showStaffing','showCompleted'].forEach(id=>{let el=$(id);if(!el)return;let lab=el.closest('label');if(lab&&lab.parentElement===bar)lab.remove();else{let sp=el.closest('span');(sp&&sp.parentElement&&sp.parentElement.parentElement===bar?sp.parentElement:sp||el).remove()}});
bar.querySelectorAll(':scope > span').forEach(s=>{if(!s.textContent.trim())s.remove()});
const picker=document.createElement('fieldset');picker.className='cmpPicker';picker.innerHTML='<legend>Playbooks to compare</legend><div class="cmpQuick"><button type="button" class="btn" data-q="all">All</button><button type="button" class="btn" data-q="ex">Examples</button><button type="button" class="btn" data-q="mine">My playbooks</button><button type="button" class="btn" data-q="none">None</button></div><div class="cmpGroups"><div><b>Examples</b><div id="cmpEx"></div></div><div><b>My playbooks</b><div id="cmpMine"></div></div></div>';
bar.append(picker);
function renderPicker(){let all=sources(),on=getSel(all);
 const item=s=>'<label class="cmpOpt"><input type="checkbox" data-src="'+esc(s.id)+'" '+(on.has(s.id)?'checked':'')+'> <span>'+esc(s.short)+(s.active?' <em>(open now)</em>':'')+'</span></label>';
 $('cmpEx').innerHTML=all.filter(s=>s.group==='example').map(item).join('');
 let mine=all.filter(s=>s.group==='mine');$('cmpMine').innerHTML=mine.length?mine.map(item).join(''):'<span class="hint">No saved playbooks yet.</span>'}
picker.addEventListener('change',e=>{if(!e.target.dataset.src)return;let all=sources(),on=getSel(all);e.target.checked?on.add(e.target.dataset.src):on.delete(e.target.dataset.src);setSel(on,all);renderComparison()});
picker.querySelector('.cmpQuick').addEventListener('click',e=>{let q=e.target.closest('button')?.dataset.q;if(!q)return;let all=sources(),on=new Set(all.filter(s=>q==='all'||(q==='ex'&&s.group==='example')||(q==='mine'&&s.group==='mine')).map(s=>s.id));setSel(on,all);renderPicker();renderComparison()});

window.renderComparison=function(){
 if(typeof persistLibrary==='function')persistLibrary();
 let all=sources(),on=getSel(all),selected=all.filter(s=>on.has(s.id)),grid=$('compareGrid');
 if(!selected.length){grid.style.gridTemplateColumns='1fr';grid.style.removeProperty('--cmpN');grid.innerHTML='<div class="label">Select at least one playbook to compare.</div>';return}
 let cat=$('categoryFilter')?.value||'all',kw=($('keywordFilter')?.value||'').toLowerCase();
 let rows=ROWS.filter(r=>cat==='all'||r.cat===cat).filter(r=>!kw||(r.label+' '+selected.map(s=>r.get(s.data,s)||'').join(' ')).toLowerCase().includes(kw));
 grid.style.gridTemplateColumns='180px repeat('+selected.length+',minmax(230px,1fr))';grid.style.setProperty('--cmpN',selected.length);
 let h='<div class="head">Comparison area</div>'+selected.map(s=>'<div class="head">'+esc(s.name||'Untitled')+'<small class="cmpTag">'+(s.group==='example'?'Example':'My playbook'+(s.active?' · open now':''))+'</small></div>').join('');
 h+=rows.map(r=>'<div class="label">'+esc(r.label)+'</div>'+selected.map(s=>{let v=r.get(s.data,s);return String(v||'').trim()?'<div>'+esc(v)+'</div>':'<div class="cmpEmpty">—</div>'}).join('')).join('');
 grid.innerHTML=rows.length?h:'<div class="label">No rows match the filters.</div>'};
renderComparison=window.renderComparison;
window.resetComparisonFilters=function(){$('categoryFilter').value='all';$('keywordFilter').value='';let all=sources();setSel(new Set(all.map(s=>s.id)),all);renderPicker();renderComparison()};
resetComparisonFilters=window.resetComparisonFilters;
const origOpen=window.openCompare;
window.openCompare=function(){renderPicker();renderComparison();$('compareModal').classList.add('open')};openCompare=window.openCompare;

/* labels */
document.querySelectorAll('button[onclick="openCompare()"]').forEach(b=>b.textContent='Compare playbooks');
let h1=document.querySelector('#compareModal h1');if(h1)h1.textContent='Playbook Comparison';
let p=document.querySelector('#compareModal .modalbox p');if(p)p.textContent='Compare the examples with any of your saved playbooks. Compare recovery approaches and design choices, not teams or individuals.';
})();
