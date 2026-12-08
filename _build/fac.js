
/* ===== v4.1 additions: facilitator mode, export preview, keep section after reloads ===== */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const ss={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}};

/* ---- Stay on the current section, even when the app reloads (load example, restore, switch playbook) ---- */
const SEC_KEY='recoveryCurrentSection';
const origGo=window.goSection;
window.goSection=function(i){origGo(i);let idx=[...document.querySelectorAll('#nav button[data-page]')].findIndex(b=>b.classList.contains('active'));ss.set(SEC_KEY,String(idx))};
goSection=window.goSection;
const savedSec=Number(ss.get(SEC_KEY));
if(savedSec>0)origGo(savedSec);

/* ---- Agendas from the facilitator materials ---- */
const AGENDAS={
'35':{label:'35-minute exercise',segments:[
 {from:0,to:4,title:'Set up + assess',section:0,alsoSection:1,where:'Overview + Health Assessment',out:'Program details; ten domain ratings with evidence; top condition',prompts:['Start Blank or load a sample copy, then enter program, sponsor and recovery lead.','Rate all ten domains Red / Yellow / Green / Unknown. Unknown is fine when evidence is missing.','Cite a concrete fact, not a feeling.','Reminder: a green check means fields have data, not that the content is approved.']},
 {from:4,to:9,title:'Diagnose',section:2,where:'Priority & Diagnosis',out:'Problem statement; root-cause hypothesis and validation owner',prompts:['What can we observe? (symptom)','What might explain it? Keep hypothesis separate from verified cause.','What evidence and which owner will test it?','Because [condition], we are experiencing [impact], threatening [commitment]. Recovery requires [action / decision] by [date or gate].']},
 {from:9,to:17,title:'Plan',section:3,where:'30 / 60 / 90 Plan',out:'Recovery charter; at least three sequenced actions with owners, gates and evidence',prompts:['State objective, scope, authority, stabilization target, constraints and exit criteria.','Stabilize / Diagnose: what must be contained now?','For every action: Owner + Due point + Status + Evidence.','Sustain: what control and cadence prevent recurrence?']},
 {from:17,to:24,title:'Communicate',section:4,where:'Communicate & Escalate',out:'Stakeholder messages, BLUF, trigger, decision ask and needed-by',prompts:['Who needs to know, decide, act, or be reassured?','BLUF: current condition and impact, progress, top blocker.','What threshold triggers escalation, and who has authority?','What are the options, the recommendation, and the needed-by point?']},
 {from:24,to:29,title:'Account',section:5,where:'Accountability',out:'RACI for critical work; decision log with owner and follow-up',prompts:['Is there a single accountable decision owner?','Is there one owner, one due point, and clear proof of completion?','Every decision: owner, deadline, outcome / rationale, follow-up.']},
 {from:29,to:33,title:'Measure + exit',section:6,where:'Dashboard & Exit',out:'Leading / lagging measures, exit evidence and preventive control',prompts:['Choose 2 to 4 measures with baseline, target, current, trend, owner and source.','Which indicators are leading and which are lagging?','Exit: stable metrics, accepted evidence, transitioned actions, preventive controls.']},
 {from:33,to:35,title:'Commit + export',section:7,where:'Commit & Report',out:'Three immediate actions; leadership commitment; save and export',prompts:['Name the first action and owner, the next action and gate, and a final near-term action.','State one leadership commitment.','Run the final quality check, then Save locally and Export DOCX or PDF.'],qc:true}
]},
'60':{label:'60-minute working session',segments:[
 {from:0,to:5,title:'Welcome + quick poll',section:0,where:'Overview',out:'Recovery focus selected',prompts:['Working rule: focus every entry on evidence, impact, ownership and the next decision. Avoid blame.','Frame the four phases: Stabilize, Diagnose, Recover, Sustain.','Poll: which recovery condition is closest to yours: migration, quality, or staffing?','Have everyone start blank or load a copy of the closest example.']},
 {from:5,to:15,title:'Assess current state',section:1,where:'Health Assessment',out:'Health assessment + priority condition',prompts:['Rate the evidence available today across all ten domains.','What condition must be stabilized first, not the easiest one to solve?','What evidence supports it, and what happens without action?','Who is affected and what decision is needed first?']},
 {from:15,to:27,title:'Diagnose + prioritize',section:2,where:'Priority & Diagnosis',out:'Problem statement + root-cause hypothesis',prompts:['Describe the condition without blame, then test the hypothesis.','Observed symptom, possible cause, evidence needed, validation owner.','What is the difference between symptom and cause? What evidence is missing?','Checkpoint: can the group explain why the top action comes first, what evidence supports it, and who has authority to act?']},
 {from:27,to:39,title:'Plan the recovery',section:3,where:'30 / 60 / 90 Plan',out:'30 / 60 / 90-day action plan',prompts:['0 to 30: Stabilize + Diagnose. Contain impact, validate causes, establish authority.','31 to 60: Recover. Execute corrective actions and restore a stable baseline.','61 to 90: Sustain. Embed controls, transition governance, capture learning.','Every major action: one owner, a due point or gate, dependencies, the decision needed, evidence of completion.']},
 {from:39,to:49,title:'Communicate + escalate',section:4,where:'Communicate & Escalate',out:'Communication plan + escalation matrix',prompts:['Differentiate routine status reporting from decision-making communication.','BLUF: condition + impact, what changed, evidence, blocker, decision needed, next gate.','Escalation brief: issue, impact if unresolved, actions taken, options, recommendation.','Who is the decision owner and what is the needed-by point?']},
 {from:49,to:56,title:'Establish accountability',section:5,alsoSection:6,where:'Accountability + Dashboard & Exit',out:'RACI + decision log + dashboard',prompts:['Who is Responsible, Accountable, Consulted, and Informed?','Decision log: question, owner, needed-by, outcome, follow-up.','Which leading and lagging measures prove recovery is working?','Check: single owner? due / gate clear? evidence defined? escalation trigger defined?']},
 {from:56,to:60,title:'Commit + close',section:7,where:'Commit & Report',out:'Three immediate actions',prompts:['What will you do first, and who owns it?','What decision or gate matters, and what evidence will prove completion?','Final commitment: increase transparency, improve decision speed, strengthen accountability, protect customer confidence.','Run the final quality check, then save and export.'],qc:true}
]}};

/* ---- Timer state (survives reloads, which the app does when loading examples) ---- */
const ST_KEY='recoveryFacilitatorTimer_v1';
let st=Object.assign({open:false,min:false,agenda:'35',running:false,startedAt:0,base:0,follow:true,sound:true,lastSeg:-1,warned:-1},JSON.parse(storage.get(ST_KEY)||'{}'));
delete st._renderedSeg;
function persist(){let c=Object.assign({},st);delete c._renderedSeg;storage.set(ST_KEY,JSON.stringify(c))}
const agenda=()=>AGENDAS[st.agenda]||AGENDAS['35'];
const totalMs=()=>agenda().segments.at(-1).to*60000;
function elapsed(){return Math.max(0,st.base+(st.running?Date.now()-st.startedAt:0))}
function segIndexAt(ms){let segs=agenda().segments,m=ms/60000;for(let i=0;i<segs.length;i++)if(m<segs[i].to)return i;return segs.length-1}
function fmt(ms){let neg=ms<0;ms=Math.abs(ms);let s=Math.floor(ms/1000),m=Math.floor(s/60);s%=60;return(neg?'+':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
function fmtShort(ms){let s=Math.floor(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}

/* ---- Chime ---- */
let actx=null;
function chime(kind){if(!st.sound)return;try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();let notes=kind==='end'?[660,880,990]:kind==='warn'?[740]:[];notes.forEach((f,i)=>{let o=actx.createOscillator(),g=actx.createGain();o.frequency.value=f;o.type='sine';let t=actx.currentTime+i*.22;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.25,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.5);o.connect(g).connect(actx.destination);o.start(t);o.stop(t+.55)})}catch(e){}}

/* ---- Rendering ---- */
function ticks(bar){bar.querySelectorAll('span').forEach(x=>x.remove());let segs=agenda().segments,tot=segs.at(-1).to;segs.slice(0,-1).forEach(s=>{let t=document.createElement('span');t.style.left=(s.to/tot*100)+'%';bar.append(t)})}
function render(){
 let segs=agenda().segments,e=elapsed(),tot=totalMs(),i=segIndexAt(e),s=segs[i],segEnd=s.to*60000,left=segEnd-e,over=e>=tot,overall=tot-e;
 let state=over?'over':(left<=60000?'warn':'');
 let timeTxt=over?fmt(overall):fmt(left);
 ['facPanel','facPresent'].forEach(id=>{let el=$(id);el.classList.toggle('warn',state==='warn');el.classList.toggle('over',state==='over')});
 $('facTime').textContent=timeTxt;$('facMini').textContent=timeTxt;$('facPTime').textContent=timeTxt;
 $('facTimeLabel').textContent=over?'over time':'left in segment';
 let totTxt='Elapsed '+fmtShort(Math.min(e,tot+3599000))+' of '+segs.at(-1).to+':00 · '+(over?'session time is up':fmtShort(overall)+' left overall');
 $('facTotal').textContent=totTxt;$('facPTotal').textContent=totTxt;
 let pct=Math.min(100,e/tot*100)+'%';$('facBarFill').style.width=pct;$('facPBarFill').style.width=pct;
 if(st._renderedSeg!==i+'|'+st.agenda){
  st._renderedSeg=i+'|'+st.agenda;
  $('facSegTitle').textContent=(i+1)+'. '+s.title;$('facPSegTitle').textContent=s.title;
  let meta='Minutes '+s.from+'–'+s.to+' · In the app: '+s.where;$('facSegMeta').textContent=meta;$('facPMeta').textContent=meta;
  $('facSegOut').innerHTML='<b>Produce:</b> '+esc(s.out);$('facPOut').innerHTML='<b>Produce:</b> '+esc(s.out);
  let lis=s.prompts.map(p=>'<li>'+esc(p)+'</li>').join('');$('facSegPrompts').innerHTML=lis;$('facPPrompts').innerHTML=lis;
  let n=segs[i+1],nt=n?'Next: '+n.title+' at minute '+n.from:'Last segment';$('facSegNext').textContent=nt;$('facPNextSeg').textContent=nt;
  $('facPAgenda').textContent=agenda().label;
 }
 let lbl=st.running?'⏸ Pause':(e>0?'▶ Resume':'▶ Start');$('facStartBtn').textContent=lbl;$('facPStart').textContent=lbl;
 $('facPrevBtn').disabled=i===0&&e<1000;$('facNextBtn').disabled=i===segs.length-1;$('facPNext').disabled=i===segs.length-1;
 return {i,left,over,s};
}
function onTick(){
 let r=render();
 if(r.i!==st.lastSeg){
  let first=st.lastSeg===-1;st.lastSeg=r.i;st.warned=-1;persist();
  if(!first&&st.running){chime('end');toast('Next segment: '+r.s.title)}
  if(st.follow&&st.open)goSection(r.s.section);
  if(r.s.qc&&!first&&st.running)setTimeout(openQC,600);
 }
 if(st.running&&!r.over&&r.left<=60000&&r.left>0&&st.warned!==r.i){st.warned=r.i;persist();chime('warn')}
 if(st.running&&r.over&&!st.endedChimed){st.endedChimed=true;persist();chime('end');toast('Session time is up')}
}
let timer=null;
function ensureLoop(){clearInterval(timer);if(st.open||!$('facPresent').hidden)timer=setInterval(onTick,250);onTick()}

/* ---- Controls ---- */
function setElapsed(ms,jump){st.base=Math.max(0,ms);if(st.running)st.startedAt=Date.now();st.endedChimed=elapsed()>=totalMs();if(jump){st.lastSeg=-2}persist();
 let i=segIndexAt(elapsed());if(jump){st.lastSeg=i;st.warned=-1;persist();if(st.follow)goSection(agenda().segments[i].section)}onTick()}
function toggleRun(){if(st.running){st.base=elapsed();st.running=false}else{st.running=true;st.startedAt=Date.now();chime('none');if(st.follow)goSection(agenda().segments[segIndexAt(elapsed())].section)}persist();onTick()}
function jumpSeg(d){let segs=agenda().segments,e=elapsed(),i=segIndexAt(e);if(d<0&&e-segs[i].from*60000>3000)i=i;else i=Math.max(0,Math.min(segs.length-1,i+d));setElapsed(segs[i].from*60000,true)}
function reset(){if(elapsed()>0&&!confirm('Reset the facilitator timer to minute 0?'))return;st.running=false;st.base=0;st.lastSeg=-1;st.warned=-1;st.endedChimed=false;persist();onTick();if(st.follow)goSection(agenda().segments[0].section)}
function openPanel(){st.open=true;persist();$('facPanel').hidden=false;$('facPanel').classList.toggle('min',!!st.min);launcher.classList.add('active');launcher.setAttribute('aria-pressed','true');ensureLoop()}
function closePanel(){st.open=false;persist();$('facPanel').hidden=true;launcher.classList.remove('active');launcher.setAttribute('aria-pressed','false');ensureLoop()}
function openPresent(){$('facPresent').hidden=false;ensureLoop();$('facPClose').focus()}
function closePresent(){$('facPresent').hidden=true;ensureLoop()}

/* launcher button in the header actions */
const launcher=document.createElement('button');launcher.type='button';launcher.className='btn facLauncher';launcher.textContent='⏱ Facilitator mode';launcher.setAttribute('aria-pressed','false');
launcher.onclick=()=>st.open?closePanel():openPanel();
const ha=document.querySelector('.headerActions');ha.insertBefore(launcher,$('startTourButton'));

$('facAgendaSel').value=st.agenda;
$('facAgendaSel').onchange=e=>{let keepMin=elapsed();st.agenda=e.target.value;st._renderedSeg=null;st.lastSeg=-1;persist();ticks($('facBar'));ticks($('facPBar'));setElapsed(keepMin,true)};
$('facFollow').checked=st.follow;$('facFollow').onchange=e=>{st.follow=e.target.checked;persist();if(st.follow)goSection(agenda().segments[segIndexAt(elapsed())].section)};
$('facSound').checked=st.sound;$('facSound').onchange=e=>{st.sound=e.target.checked;persist()};
$('facStartBtn').onclick=toggleRun;$('facPStart').onclick=toggleRun;
$('facPrevBtn').onclick=()=>jumpSeg(-1);$('facNextBtn').onclick=()=>jumpSeg(1);$('facPNext').onclick=()=>jumpSeg(1);
$('facMoreBtn').onclick=()=>setElapsed(elapsed()-60000);$('facLessBtn').onclick=()=>setElapsed(elapsed()+60000);
$('facResetBtn').onclick=reset;
$('facMinBtn').onclick=()=>{st.min=!st.min;persist();$('facPanel').classList.toggle('min',st.min);$('facMinBtn').textContent=st.min?'▢':'–';$('facMinBtn').setAttribute('aria-label',st.min?'Expand facilitator panel':'Minimize facilitator panel')};
$('facMinBtn').textContent=st.min?'▢':'–';
$('facCloseBtn').onclick=closePanel;
$('facPresentBtn').onclick=openPresent;$('facPClose').onclick=closePresent;
$('facGuideBtn').onclick=()=>{$('guideModal').classList.add('open')};
$('facQCBtn').onclick=openQC;
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('facPresent').hidden){closePresent()}else if($('facQC').classList.contains('open')){closeModal('facQC')}else if($('pvModal').classList.contains('open')){closeModal('pvModal')}}
 if(!$('facPresent').hidden&&(e.key===' '||e.key==='ArrowRight')){e.preventDefault();e.key===' '?toggleRun():jumpSeg(1)}});
ticks($('facBar'));ticks($('facPBar'));
if(new URLSearchParams(location.search).has('facilitator'))st.open=true;
if(st.open)openPanel();else onTick();

/* ---- Final quality check ---- */
const QC_KEY='recoveryQualityCheck_v1',EXP_KEY='recoveryLastExport_v1';
const filled=v=>String(v||'').trim().length>0;
const rows=k=>(data.tables[k]||[]).filter(r=>r.some(filled));
const QC=[
 {t:'Evidence is distinguishable from assumptions.',test:()=>filled(data.evidence)&&rows('rootRows').length>0,hint:'Supporting evidence and a root-cause hypothesis entered'},
 {t:'The first decision has an owner and needed-by point.',test:()=>filled(data.firstDecision)&&(filled(data.neededBy)||rows('decisionRows').some(r=>filled(r[3])&&filled(r[4]))),hint:'First decision plus a needed-by point or decision-log owner'},
 {t:'Actions are sequenced with due gates and evidence.',test:()=>rows('actionRows').filter(r=>filled(r[3])&&filled(r[4])&&filled(r[6])).length>=3,hint:'At least 3 actions with owner, due / gate and evidence'},
 {t:'Measures show whether recovery is working.',test:()=>rows('measureRows').filter(r=>filled(r[2])&&filled(r[3])).length>=2,hint:'At least 2 measures with baseline and target'},
 {t:'Exit and preventive controls are defined.',test:()=>(filled(data.exit)||filled(data.exitActions)||filled(data.stableMeasures))&&filled(data.preventiveControl),hint:'Exit criteria and a preventive control entered'},
 {t:'The final DOCX or PDF is saved.',test:()=>{let x=JSON.parse(storage.get(EXP_KEY)||'{}');return !!x[library.activeId]},hint:'Export DOCX or Export PDF used for this playbook'}
];
function qcState(){let all=JSON.parse(storage.get(QC_KEY)||'{}');return all[library.activeId]||[]}
function renderQC(){let ticked=qcState(),n=0;$('facQCList').innerHTML=QC.map((q,i)=>{let ok=q.test(),on=!!ticked[i];if(on)n++;return '<label class="facQCItem'+(on?' done':'')+'"><input type="checkbox" data-qc="'+i+'" '+(on?'checked':'')+'><span>'+esc(q.t)+'</span><span class="facQCHint '+(ok?'yes':'no')+'" title="'+esc(q.hint)+'">'+(ok?'✓ data present':'○ no data yet')+'</span></label>'}).join('');
 $('facQCScore').textContent=n+' of '+QC.length+' confirmed'+(n===QC.length?' · ready to hand off':'');
 $('facQCList').querySelectorAll('input').forEach(cb=>cb.onchange=()=>{let all=JSON.parse(storage.get(QC_KEY)||'{}'),arr=all[library.activeId]||[];arr[cb.dataset.qc]=cb.checked;all[library.activeId]=arr;storage.set(QC_KEY,JSON.stringify(all));renderQC()})}
function openQC(){renderQC();$('facQC').classList.add('open');$('facQCClose').focus()}
window.openQualityCheck=openQC;
$('facQCClose').onclick=()=>closeModal('facQC');
$('facQCReset').onclick=()=>{let all=JSON.parse(storage.get(QC_KEY)||'{}');delete all[library.activeId];storage.set(QC_KEY,JSON.stringify(all));renderQC()};
$('facQCPreview').onclick=()=>openPreview('pdf');
function markExport(){let x=JSON.parse(storage.get(EXP_KEY)||'{}');x[library.activeId]=new Date().toISOString();storage.set(EXP_KEY,JSON.stringify(x))}
const origDocx=window.exportDocx,origPrint=window.printReport;
window.exportDocx=exportDocx=function(){let r=origDocx.apply(this,arguments);if(!window.__pvCapture)markExport();return r};
window.printReport=printReport=function(){markExport();return origPrint.apply(this,arguments)};

/* ---- Tour: non-blocking card instead of a full-screen overlay ---- */
(function(){let ov=$('tourOverlay'),panel=ov&&ov.querySelector('.tourPanel');if(!panel)return;panel.setAttribute('aria-modal','false');
window.addEventListener('keydown',e=>{if(e.key==='Tab'&&!ov.hidden)e.stopPropagation()},true);})();

/* ---- Export preview ---- */
let pvMode='pdf';
function docxPreviewHtml(){let xml=null;window.__pvCapture=d=>{xml=d};try{origDocx()}finally{window.__pvCapture=null}
 if(!xml)return '<p>Preview unavailable.</p>';
 let doc=new DOMParser().parseFromString(xml,'application/xml'),W='http://schemas.openxmlformats.org/wordprocessingml/2006/main',body=doc.getElementsByTagNameNS(W,'body')[0],out=[];
 const txt=n=>[...n.getElementsByTagNameNS(W,'t')].map(t=>t.textContent).join('');
 [...body.children].forEach(n=>{if(n.localName==='p'){if(n.getElementsByTagNameNS('*','drawing').length){out.push('<div class="dLogo"><img alt="Logo" src="'+window.APP_LOGO+'"></div>');return}let st=n.getElementsByTagNameNS(W,'pStyle')[0],cls=st?'d'+st.getAttributeNS(W,'val'):'';out.push((cls==='dHeading1'?'<h2 class="'+cls+'">':cls==='dHeading2'?'<h3 class="'+cls+'">':'<p class="'+cls+'">')+esc(txt(n))+(cls==='dHeading1'?'</h2>':cls==='dHeading2'?'</h3>':'</p>'))}
  else if(n.localName==='tbl'){out.push('<table>'+[...n.getElementsByTagNameNS(W,'tr')].map(tr=>'<tr>'+[...tr.getElementsByTagNameNS(W,'tc')].map(tc=>'<td>'+esc(txt(tc))+'</td>').join('')+'</tr>').join('')+'</table>')}});
 out.push('<div class="dFoot">Program Recovery Playbook | Final Export</div>');
 return '<div class="pvDocx">'+out.join('')+'</div>'}
function pdfPreviewHtml(){buildFinalReport();return $('finalReport').innerHTML}
function comparePreviewHtml(){renderComparison();let g=$('compareGrid').cloneNode(true);g.removeAttribute('id');return '<div class="pvCompare"><h1>Participant Sample Playbook Comparison</h1><p>Compare recovery patterns, not project performance.</p>'+g.outerHTML+'</div>'}
const PV={pdf:{title:'PDF preview',sub:'The final playbook as Export PDF will print it. Dashed lines mark page breaks.',go:'Export PDF',fn:pdfPreviewHtml,act:()=>{closeModal('pvModal');printReport()}},
 docx:{title:'DOCX preview',sub:'The content and order of the Word file Export DOCX will download. Fonts and page layout come from Word.',go:'Export DOCX',fn:docxPreviewHtml,act:()=>exportDocx()},
 compare:{title:'Comparison report preview',sub:'What Print comparison report will print, using the current filters.',go:'Print comparison',fn:comparePreviewHtml,act:()=>{closeModal('pvModal');printComparison()}}};
function openPreview(mode){pvMode=mode;let p=PV[mode];if(mode!=='compare')save();$('pvTitle').textContent=p.title;$('pvSub').textContent=p.sub;$('pvGo').textContent=p.go;
 $('pvTabs').querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.pv===mode);b.hidden=(mode==='compare')!==(b.dataset.pv==='compare')});
 $('pvPage').innerHTML=p.fn();$('pvPage').parentElement.scrollTop=0;$('pvModal').classList.add('open');$('pvClose').focus()}
window.openPreview=openPreview;
$('pvTabs').onclick=e=>{let b=e.target.closest('button[data-pv]');if(b)openPreview(b.dataset.pv)};
$('pvGo').onclick=()=>PV[pvMode].act();$('pvClose').onclick=()=>closeModal('pvModal');
/* add a Preview button beside every export button */
document.querySelectorAll('button[onclick]').forEach(b=>{let oc=b.getAttribute('onclick'),mode=oc==='printReport()'?'pdf':oc==='printComparison()'?'compare':null;if(!mode||b.closest('#facQC'))return;
 let p=document.createElement('button');p.type='button';p.className='btn';p.textContent='Preview '+(mode==='pdf'?'PDF':'comparison');p.onclick=()=>openPreview(mode);b.after(p)});
})();
