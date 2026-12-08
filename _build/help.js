
/* ===== v4.1: tour area highlight + field help icons ===== */
(function(){
'use strict';
const $=id=>document.getElementById(id);

/* ---- Tour: draw one box around the whole area being described ---- */
const ov=$('tourOverlay');
if(ov){
 const box=document.createElement('div');box.className='tourHighlight';box.hidden=true;box.setAttribute('aria-hidden','true');document.body.append(box);
 const area=el=>{if(!el)return null;if(el.matches('.collapseToggle'))return el.closest('.collapsibleBlock')||el;if(el.matches('.playbookLibrary'))return el.closest('.collapsibleBlock')||el;if(el.matches('#nav'))return el.closest('.navigationRail')||el;return el};
 let cur=null,raf=0;
 function place(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(ov.hidden||!cur||!cur.isConnected){box.hidden=true;return}let r=cur.getBoundingClientRect(),pad=6;if(!r.width&&!r.height){box.hidden=true;return}box.hidden=false;
  let top=Math.max(2,r.top-pad),left=Math.max(2,r.left-pad),right=Math.min(innerWidth-2,r.right+pad),bottom=Math.min(innerHeight-2,r.bottom+pad);
  Object.assign(box.style,{top:top+'px',left:left+'px',width:Math.max(0,right-left)+'px',height:Math.max(0,bottom-top)+'px'})})}
 function sync(){if(ov.hidden){cur=null;box.hidden=true;return}cur=area(document.querySelector('.tourTarget'));if(cur){let r=cur.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight*0.55)cur.scrollIntoView({block:r.height>innerHeight*0.5?'start':'center',behavior:'smooth'})}place();setTimeout(place,350);setTimeout(place,800)}
 new MutationObserver(sync).observe($('tourTitle'),{childList:true,characterData:true,subtree:true});
 new MutationObserver(sync).observe(ov,{attributes:true,attributeFilter:['hidden']});
 addEventListener('scroll',place,{passive:true,capture:true});addEventListener('resize',place);
}

/* ---- Help text ---- */
const FIELD={
participant:'Your name, as it should appear on the exported playbook.',
program:'The program or project in recovery. Use a fictional or sanitized name in the workshop.',
sponsor:'The executive who owns the outcome and can approve the recovery charter, resources and decisions.',
recoveryLead:'The person accountable for running the recovery day to day.',
date:'The date you are working on this draft.',
repository:'Where the evidence and playbook versions are kept (an approved repository, not a personal drive).',
condition:'The single most important condition to stabilize first. Pick the one that needs a decision, not the easiest one to fix.',
evidence:'Facts that show the condition exists: dates, counts, trends, reports. Keep facts separate from assumptions.',
inaction:'What happens to schedule, cost, quality, customers or compliance if nothing changes.',
stakeholders:'Who is affected by the condition and who needs to act or decide.',
firstDecision:'The first decision that unlocks recovery, and who has the authority to make it.',
problem:'Because [observable condition / root cause], the program is experiencing [impact], which threatens [commitment]. Recovery requires [action or decision] by [timeframe]. Use the chips to insert each part.',
charterObjective:'What the recovery will achieve, stated as a measurable outcome.',
trigger:'The event or threshold that started the recovery, and when it happened.',
scope:'What the recovery covers and what it does not.',
authority:'Who can approve changes, resources and decisions during the recovery.',
stabilization:'The point at which the program will be considered stable (a date, gate or measure).',
cadence:'How often recovery progress is reviewed, and in which forum.',
exit:'Observable evidence that recovery is complete and the program can return to normal governance.',
constraints:'Limits the plan must respect: contract, budget, staffing, policy, dates. Note key assumptions too.',
overallStatus:'Bottom line up front: the current condition and its impact in one or two sentences.',
progress:'What has changed or been completed since the last update.',
blocker:'The one obstacle that most slows recovery right now.',
decisionAsk:'The specific decision or support you need from leadership.',
nextGate:'The next milestone, review or decision point, with a date.',
issue:'The issue being escalated and the evidence behind it.',
impact:'What happens if the issue is not resolved: cost, schedule, quality, customer or compliance impact.',
actionsTaken:'What the team has already done within its own authority.',
options:'The options considered and the one you recommend, with the reason.',
neededBy:'The date or gate by which the decision must be made to avoid further impact.',
exitActions:'Recovery actions that are complete or have been handed to normal governance.',
stableMeasures:'Which measures are within approved tolerance, and for how long.',
alignment:'Evidence that stakeholders are informed and open decisions are resolved.',
controls:'Preventive controls that are in place, owned and operating.',
lessonsComplete:'Whether lessons learned are captured and shared, and where.',
recoveredCondition:'The condition that has been recovered.',
preventiveControl:'The control that stops the condition from coming back (a check, threshold, review or routine).',
controlOwner:'The one person who owns the preventive control.',
reviewCadence:'How often the control is reviewed to confirm it still works.',
evidenceRepo:'Where proof that the control is operating will be kept.',
commit1:'The first action you will start right after the workshop. Include an owner, a due point and evidence of completion.',
commit2:'Your second immediate action, with its owner and the gate or decision it depends on.',
commit3:'Your third near-term action, with its owner and evidence of completion.',
leadershipCommitment:'One explicit commitment, for example to increase transparency, speed up decisions, strengthen accountability or protect customer confidence.'
};
const DOMAIN=['Milestone attainment, critical path, backlog or deliverable aging.','Burn rate, forecast variance, funding, margin, invoicing.','Baseline clarity, change volume, unauthorized work, acceptance.','Defects, rework, SLAs, customer outcomes, audit findings.','Exposure, aging, mitigations, blocked dependencies.','Vacancies, key-person risk, skills, utilization, coverage.','Trust, feedback, escalations, decisions, engagement.','Authority, cadence, timely decisions, action closure.','Contract, policy, privacy, security, records.','Clarity, collaboration, accountability, morale signals.'];
const HEALTH_COL={'Domain':'The ten health dimensions. Hover the icon by each one for the evidence to review.','Rating':'Green: controlled and on plan. Yellow: emerging concern or unfavorable trend. Red: material impact, repeated miss, or intervention required. Unknown: not enough evidence yet.','Evidence':'A concrete fact or source behind the rating, not a feeling.','Immediate concern':'The consequence or urgency if this dimension is not addressed.'};
const OWNER='One named person (or role) who is accountable. Avoid shared ownership.';
const COL={
rootRows:{'Observed symptom':'What you can see happening, stated without blame.','Possible cause':'Why it might be happening. This is a hypothesis until it is validated.','Evidence needed':'What evidence would confirm or rule out the cause.','Validation owner':'Who will test the hypothesis, and by when.'},
actionRows:{'Phase':'Stabilize, Diagnose, Recover or Sustain (roughly days 0-30, 31-60, 61-90).','Action':'A specific action, starting with a verb.','Expected outcome':'What will be different when the action is done.','Owner':OWNER,'Due date / gate':'A date or gate when the action must be complete.','Status':'Not started, In progress, Blocked or Complete.','Evidence':'The proof that the action is complete (a report, sign-off, test result).'},
commRows:{'Audience':'Who receives this communication.','Need / concern':'What this audience cares about or worries about.','Key message':'The one thing they need to hear.','Decision / action':'What you need them to decide or do. Leave blank only for pure status updates.','Channel':'How it is delivered: meeting, email, dashboard, briefing.','Cadence':'How often: weekly, at each gate, on trigger.','Owner':'Who sends or delivers it.'},
escalationRows:{'Category':'The area being monitored: schedule, cost, quality, staffing, customer, compliance.','Threshold / trigger':'The measurable point at which escalation happens, so no one has to guess.','Initial owner':'Who acts first when the threshold is crossed.','Escalation destination':'Who it goes to next if not resolved.','Decision needed':'The decision the escalation asks for.','Response target':'How quickly a response is expected.'},
raciRows:{'Activity':'A high-impact recovery activity or decision.','Sponsor':'R = Responsible, A = Accountable, C = Consulted, I = Informed. Each activity should have exactly one A.','Recovery lead':'R, A, C or I for this activity.','Workstream lead':'R, A, C or I for this activity.','Customer / client':'R, A, C or I for this activity.','PMO / support':'R, A, C or I for this activity.'},
decisionRows:{'ID':'A short reference such as D-01.','Question':'The decision to be made, phrased as a question.','Options / recommendation':'The options and the recommended one.','Decision owner':'The one person with authority to decide.','Needed by':'The date or gate by which the decision is needed.','Outcome / rationale':'What was decided and why.','Follow-up':'The next action and its owner after the decision.'},
measureRows:{'Measure':'What is measured. Choose 2 to 4 measures.','Type':'Leading (predicts results, e.g. defects closed per week) or lagging (shows results, e.g. milestone met).','Baseline':'The value when recovery started.','Target':'The value that shows recovery is working.','Current':'The latest value.','Trend':'Improving, flat or worsening.','Owner':'Who reports this measure.','Source / cadence':'Where the data comes from and how often it is updated.'}
};

/* ---- Tooltip ---- */
const tip=document.createElement('div');tip.className='infoTip';tip.id='infoTip';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.append(tip);
let pinned=null;
function showTip(btn){tip.textContent=btn.dataset.info;tip.hidden=false;btn.setAttribute('aria-describedby','infoTip');
 let r=btn.getBoundingClientRect(),tw=Math.min(320,innerWidth-16);tip.style.maxWidth=tw+'px';tip.style.left='0px';tip.style.top='0px';
 let w=tip.offsetWidth,h=tip.offsetHeight,left=Math.min(Math.max(8,r.left+r.width/2-w/2),innerWidth-w-8),top=r.top-h-8;if(top<8)top=r.bottom+8;
 tip.style.left=left+'px';tip.style.top=top+'px'}
function hideTip(btn){if(pinned&&pinned!==btn)return;tip.hidden=true;if(btn)btn.removeAttribute('aria-describedby')}
function icon(text,label){let b=document.createElement('button');b.type='button';b.className='infoIcon';b.dataset.info=text;b.setAttribute('aria-label','About '+label+': '+text);
 b.addEventListener('mouseenter',()=>showTip(b));b.addEventListener('mouseleave',()=>{if(pinned!==b)hideTip(b)});b.addEventListener('focus',()=>showTip(b));b.addEventListener('blur',()=>{pinned=null;hideTip(b)});
 b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(pinned===b){pinned=null;hideTip(b)}else{pinned=b;showTip(b)}});return b}
document.addEventListener('click',()=>{if(pinned){let p=pinned;pinned=null;hideTip(p)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!tip.hidden){pinned=null;tip.hidden=true}});
addEventListener('scroll',()=>{if(!tip.hidden&&!pinned)tip.hidden=true;else if(pinned)showTip(pinned)},{passive:true,capture:true});

/* fields */
document.querySelectorAll('#sections .field').forEach(f=>{let inp=f.querySelector('[data-k]'),lab=f.querySelector('label');if(!inp||!lab)return;let t=FIELD[inp.dataset.k];if(t)lab.append(icon(t,lab.textContent.trim()))});
/* health table */
let ht=document.querySelector('[data-k="health.0.rating"]')?.closest('table');
if(ht){ht.querySelectorAll('thead th').forEach(th=>{let t=HEALTH_COL[th.textContent.trim()];if(t)th.append(icon(t,th.textContent.trim()))});
 ht.querySelectorAll('tbody tr').forEach((tr,i)=>{let b=tr.querySelector('td b');if(b&&DOMAIN[i])b.after(icon('Evidence to review: '+DOMAIN[i],b.textContent.trim()))})}
/* editable tables */
Object.entries(COL).forEach(([k,cols])=>{let tb=$(k);if(!tb)return;tb.closest('table').querySelectorAll('thead th').forEach(th=>{let n=th.textContent.trim(),t=cols[n];if(t)th.append(icon(t,n))})});
})();
