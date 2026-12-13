const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const path=require('node:path'),root=__dirname;
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const hash=crypto.createHash('sha256').update(js).digest('base64');
assert(html.includes("script-src 'sha256-"+hash+"'"));
assert(html.includes("connect-src 'none'"));assert(html.includes("form-action 'none'"));
assert(!/<script\b[^>]*\bsrc\s*=|\bon(?:click|error|load)\s*=|\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon)\s*\(/i.test(html));
assert(!/<(?:iframe|form|object|embed)\b/i.test(html));
assert(fs.existsSync(path.join(root,'.nojekyll')));

function boot(seed={},blocked=false,reducedMotion=false){
  const stored=new Map(Object.entries(seed)),nodes=new Map(),events={};let writes=0,prints=0,now=0,nextTimer=1;const timers=new Map();
  function advance(ms){const until=now+ms;let guard=0;while(true){const next=[...timers].filter(([,t])=>t.at<=until).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;if(++guard>100)throw Error('timer loop');now=next[1].at;timers.delete(next[0]);next[1].fn();}now=until;}
  function element(tag='div'){
    const subs=new Map();return {tagName:tag,children:[],dataset:{},attributes:{},listeners:{},style:{setProperty(){}},classList:{add(){},remove(){}},hidden:false,value:'',textContent:'',innerHTML:'',disabled:false,isConnected:true,
      append(...children){this.children.push(...children)},replaceChildren(...children){this.children=[...children];this.innerHTML='';},setAttribute(k,v){this.attributes[k]=v},removeAttribute(k){delete this.attributes[k]},addEventListener(k,v){this.listeners[k]=v},contains(){return false},focus(){},scrollIntoView(){},remove(){},click(){},closest(){return this},
      querySelector(q){if(!subs.has(q))subs.set(q,element());return subs.get(q)},querySelectorAll(q){return q==='button'||q==='.schedule-option'?this.children.filter(c=>c.tagName==='button'):[]},get lastElementChild(){return this.children.at(-1)||this.querySelector(':last-child')},get firstElementChild(){return this.children[0]||element()}};
  }
  function get(q){if(!nodes.has(q))nodes.set(q,element());return nodes.get(q)}
  const loc={hash:'#home'},document={body:element('body'),activeElement:null,querySelector:get,querySelectorAll(q){if(q==='main > section')return ['home','major','degree','campus','term','courses','details'].map(id=>Object.assign(get('#'+id),{id}));return [];},createElement:element,addEventListener(){}};
  const localStorage={getItem(k){if(blocked)throw Error('blocked');return stored.get(k)||null},setItem(k,v){if(blocked)throw Error('blocked');writes++;stored.set(k,v)},removeItem(k){if(blocked)throw Error('blocked');stored.delete(k)}};
  const ctx={document,localStorage,location:loc,history:{replaceState(a,b,hash){loc.hash=hash}},window:{matchMedia(){return {matches:reducedMotion}},scrollTo(){},addEventListener(k,v){events[k]=v},print(){prints++}},Blob,URL:{createObjectURL(){return 'blob:example'},revokeObjectURL(){}},setTimeout(fn,delay=0){const id=nextTimer++;timers.set(id,{fn,at:now+delay});return id;},clearTimeout(id){timers.delete(id)}};
  vm.createContext(ctx);
  vm.runInContext(js+`\nglobalThis.test={state:()=>state,remember:()=>rememberChoices,setProfile(){state.majorId='cs';state.degrees.cs='bs';state.selections.cs=['cs1','writing','visual','philosophy','calculus'];majorChosenThisVisit=true;profileConfirmed=true;campusConfirmed=true;termConfirmed=true;refreshModel();renderHome();renderSchedule();},saveState,storeCurrentPlan,advisorReport,resetDemoData,normalizePlan,planModel,loadPlan,meetingsConflict,sectionReason,fromSections,buildSchedules,sectionsFor,filteredCourses,selectedMajor,setCourseSelected,shouldPromptForWeek,courseBlockingReason,courseSelectionReason,lockedConflictReason,displayedConflictReason,setSectionChoice,renderCourseDetail,sectionBank,route,chooseDegree,chooseCampus,chooseTerm,startPlanning,resolveScreen,ready:profileReady,visible:()=>visibleScreen,model:()=>({courses,schedules}),scenario(majorId,degree,keys,context={}){state.majorId=majorId;state.degrees[majorId]=degree;state.selections[majorId]=[...keys];Object.assign(state,normalizeContext(context));majorChosenThisVisit=true;profileConfirmed=true;campusConfirmed=true;termConfirmed=true;refreshModel();renderHome();renderSchedule();}};`,ctx);
  return {ctx,t:ctx.test,get,stored,writes:()=>writes,prints:()=>prints,events,advance};
}
const key='weekwise-fordham-v2',a=boot({'unrelated-app':'keep'});
assert.equal(a.writes(),0);assert.equal(a.t.remember(),false);
a.t.setProfile();a.t.storeCurrentPlan('A');a.get('#advisor-notes').listeners.input({target:{value:'Sample <img src=x onerror=alert(1)> question'}});
assert.equal(a.writes(),0);assert(a.t.state().savedPlans.A);assert(!a.stored.has(key));
assert.equal(boot().t.state().savedPlans.A,null);
a.get('#remember-choices').listeners.change({target:{checked:true}});assert(a.writes()>0);assert(a.stored.has(key));
const b=boot(Object.fromEntries(a.stored));assert(b.t.remember());assert(b.t.state().savedPlans.A);assert(b.t.state().savedPlans.A.notes.includes('<img'));
const report=b.t.advisorReport('A',b.t.state().savedPlans.A);assert(!report.includes('<img'));assert(report.includes('&lt;img'));assert(report.includes('CISC 1610'));assert(report.includes('fictional'));
a.get('#remember-choices').listeners.change({target:{checked:false}});assert(!a.stored.has(key));assert(a.t.state().savedPlans.A);assert.equal(a.stored.get('unrelated-app'),'keep');
b.get('#clear-demo-data').listeners.click();assert(!b.get('#erase-confirm').hidden);b.get('#cancel-erase').listeners.click();assert(b.t.state().savedPlans.A);
b.get('#clear-demo-data').listeners.click();b.get('#confirm-erase').listeners.click();assert.equal(b.t.state().savedPlans.A,null);assert.equal(b.t.state().majorId,null);assert.equal(b.t.remember(),false);assert(!b.stored.has(key));assert.equal(b.stored.get('unrelated-app'),'keep');assert.equal(b.get('#advisor-notes').value,'');assert.equal(b.get('#remember-choices').checked,false);
const c=boot({},true);c.t.setProfile();c.t.storeCurrentPlan('A');c.get('#remember-choices').listeners.change({target:{checked:true}});assert(c.get('#privacy-status').textContent.includes('blocked'));c.get('#confirm-erase').listeners.click();assert.equal(c.t.state().savedPlans.A,null);assert(c.get('#privacy-status').textContent.includes('blocked deletion'));
console.log('PASS: full application startup; temporary-by-default behavior; opt-in save/reload; opt-out; confirmed erase/cancel; unrelated storage preserved; denied-storage recovery; escaped advisor notes; linked-lab export; exact script CSP hash; outbound-call restrictions; GitHub Pages marker and embedded security policy.');

// Constraint and snapshot checks use the real section bank and solver.
const d=boot();
const fixtures=[['cs','bs',['cs1','discrete','writing','philosophy','visual']],['cs','ba',['cs1','writing','theology','visual','spanish']],['psych','bs',['psychology','writing','theology','history','visual']],['finance','bs',['ground','finite','micro','writing','visual']]];
let checkedWeeks=0;
for(const termId of ['summer27','fall27'])for(const [major,degree,keys] of fixtures){
  d.t.scenario(major,degree,keys,{termId});
  const {courses,schedules}=d.t.model();
  assert.equal(courses.length,keys.length);assert(schedules.some(s=>s.available),major+' '+termId+' has a complete option');
  for(const schedule of schedules.filter(s=>s.available)){
    checkedWeeks++;assert.equal(schedule.sections.length,courses.length);
    schedule.sections.forEach((section,index)=>{
      assert(d.t.sectionsFor(courses[index],termId).some(s=>s.id===section.id));assert.equal(d.t.sectionReason(courses[index],section,d.t.state()),'');
      assert(section.seats>0);assert(!section.restricted);assert.equal(section.termId,termId);
      if(courses[index].lab){assert(section.linkedId);assert(section.meetings.some(m=>m.lab));}
    });
    for(let i=0;i<schedule.meetings.length;i++)for(let j=0;j<i;j++)assert.equal(d.t.meetingsConflict(schedule.meetings[i],schedule.meetings[j]),'');
    if(schedule.id==='late')assert(schedule.meetings.every(m=>m.start>=720));
    if(schedule.id==='compact')assert(schedule.meetings.every(m=>!m.days.includes(4)));
  }
}
assert(checkedWeeks>=16);
const meeting=(start,end,campus,days=[0])=>({start,end,campus,days});
assert(d.t.meetingsConflict(meeting(600,660,'rh'),meeting(650,700,'rh')).includes('overlap'));
assert(d.t.meetingsConflict(meeting(600,660,'rh'),meeting(690,750,'lc')).includes('60-minute'));
assert.equal(d.t.meetingsConflict(meeting(600,660,'rh'),meeting(720,780,'lc')),'');
assert.equal(d.t.meetingsConflict(meeting(600,660,'rh'),meeting(660,720,'online')),'');
assert.equal(d.t.meetingsConflict(meeting(600,660,'rh'),meeting(600,660,'rh',[1])),'');
d.t.scenario('psych','bs',['psychology','writing']);
const eligible=d.t.filteredCourses(d.t.selectedMajor(),'all','');assert(!eligible.some(c=>c.key==='psychPathology'));
d.t.setCourseSelected('psychPathology',true);assert(!d.t.state().selections.psych.includes('psychPathology'));
const [first,second]=d.t.model().courses,firstSections=d.t.sectionsFor(first),secondSections=d.t.sectionsFor(second);
const closed=firstSections.find(s=>s.seats===0);assert(closed);assert(d.t.sectionReason(first,closed,d.t.state()).includes('Full'));
const reserved=firstSections.find(s=>s.restricted);assert(reserved);assert(d.t.sectionReason(first,reserved,d.t.state()).includes('Reserved'));
const pair=[firstSections.find(s=>s.label==='A1-RH'),secondSections.find(s=>s.label==='A1-RH')];assert(pair.every(Boolean));
d.t.scenario('psych','bs',['psychology','writing'],{locks:{psychology:pair[0].id,writing:pair[1].id}});
assert(d.t.model().schedules.every(s=>!s.available));assert.equal(d.t.model().courses.length,2);assert(d.get('#combination-status').textContent.includes('No complete week'));
d.get('#clear-section-prefs').listeners.click();assert(d.t.model().schedules.some(s=>s.available));assert.equal(d.t.model().courses.length,2);
d.t.scenario('psych','bs',['psychology','writing','visual'],{preferences:{campus:'lc',mode:'person'},professors:{psychology:'avery'}});
assert(d.t.model().schedules.some(s=>s.available));
for(const schedule of d.t.model().schedules.filter(s=>s.available)){
 assert(schedule.sections.every(s=>s.campus==='lc'));assert.equal(schedule.sections[0].instructorId,'avery');
}
d.t.scenario('cs','bs',['cs1','writing','visual','philosophy','calculus'],{termId:'fall27'});
d.get('#choose-schedule').listeners.click();assert(d.t.state().savedPlans.A);const planA=JSON.stringify(d.t.state().savedPlans.A),idsA=JSON.stringify(d.t.state().savedPlans.A.sectionIds);
assert(d.get('#choose-schedule').disabled);assert(d.get('#choose-schedule').textContent.includes('Saved as Plan A'));
d.t.state().activeScheduleId='late';d.t.storeCurrentPlan('B');assert.equal(JSON.stringify(d.t.state().savedPlans.A),planA);
assert.notEqual(JSON.stringify(d.t.state().savedPlans.B.sectionIds),idsA);
d.t.state().preferences={campus:'any',mode:'online'};assert.equal(JSON.stringify(d.t.planModel(d.t.state().savedPlans.A).schedule.sections.map(s=>s.id)),idsA);
d.t.loadPlan('A');assert.equal(JSON.stringify(d.t.model().schedules.find(s=>s.id==='early').sections.map(s=>s.id)),idsA);
const beforeKeys=JSON.stringify(d.t.state().selections.cs);d.t.chooseTerm('summer27');
assert.equal(JSON.stringify(d.t.state().selections.cs),beforeKeys);assert.equal(JSON.stringify(d.t.state().savedPlans.A),planA);assert.equal(Object.keys(d.t.state().locks).length,0);
const saved=d.t.state().savedPlans.A;const savedCopy=d.t.normalizePlan(saved);assert(savedCopy);assert.equal(JSON.stringify(savedCopy.sectionIds),idsA);
const invalid={...saved,sectionIds:['unexpected',...saved.sectionIds.slice(1)]};assert.equal(d.t.normalizePlan(invalid),null);
const legacy=d.t.normalizePlan({majorId:'cs',degree:'bs',keys:['cs1','writing'],scheduleId:'early',notes:'old sample'});assert(legacy.legacy);assert(d.t.planModel(legacy).schedule.available);
const currentReport=d.t.advisorReport('A',saved);for(const text of [saved.sectionIds[0],'Dr.','Fictional section','sample seats','linked lab','Fall 2027'])assert(currentReport.includes(text),text+' is included in saved export');
assert.equal(d.t.shouldPromptForWeek(4,5),true);assert.equal(d.t.shouldPromptForWeek(5,6),false);
console.log('PASS: '+checkedWeeks+' complete demo weeks across all degree paths and both terms; fixed section identity; eligibility; full/reserved sections; overlap and travel boundary rules; professor/campus/format preferences; lock conflict and recovery without losing courses; exact Plan A/B snapshots; term changes; legacy plans; export metadata; optional five-course prompt.');

d.t.scenario('cs','bs',['writing','visual']);d.t.storeCurrentPlan('A');d.t.scenario('cs','ba',['writing','visual']);assert(!d.get('#choose-schedule').disabled);assert(d.get('#choose-schedule').textContent.includes('Replace Plan A'));
const invalidRhythm={...saved,scheduleId:'compact'};assert.equal(d.t.normalizePlan(invalidRhythm),null);
console.log('PASS: changing degree permits a new Plan A; saved rhythm labels cannot contradict their fixed meetings.');

// Visible selection controls must prevent a clash before any state is changed.
const e=boot();e.t.scenario('psych','bs',['psychology','writing'],{termId:'fall27'});
const initial=e.t.model(),psychCourse=initial.courses.find(c=>c.key==='psychology'),writingCourse=initial.courses.find(c=>c.key==='writing');
const clashSection=e.t.sectionsFor(writingCourse).find(s=>s.label==='A1-RH');
assert(e.t.displayedConflictReason(writingCourse,clashSection).includes('Foundations of Psychology'));
const unchangedLocks=JSON.stringify(e.t.state().locks),unchangedSelection=JSON.stringify(e.t.state().selections);
assert.equal(e.t.setSectionChoice('writing',clashSection.id),false);
assert.equal(JSON.stringify(e.t.state().locks),unchangedLocks);assert.equal(JSON.stringify(e.t.state().selections),unchangedSelection);
assert.equal(e.get('#section-choice-status').hidden,false);assert(e.get('#section-choice-status').textContent.includes('Time clash'));
function descendants(node){return [node,...node.children.flatMap(descendants)];}
// Select the writing legend entry through the existing course-detail model.
vm.runInContext("inspectedCourse=courses.findIndex(c=>c.key==='writing');renderCourseDetail();",e.ctx);
const detailNodes=descendants(e.get('#course-detail')),sectionSelect=detailNodes.find(n=>n.id==='section-writing');assert(sectionSelect);
const disabledClash=sectionSelect.children.find(option=>option.value===clashSection.id);assert(disabledClash.disabled);assert(disabledClash.textContent.includes('Foundations of Psychology'));
const ownSection=e.t.model().schedules.find(s=>s.id==='early').sections.find(s=>s.key==='psychology');
assert.equal(e.t.setSectionChoice('psychology',ownSection.id),true);assert.equal(e.t.state().locks.psychology,ownSection.id);
assert(e.t.lockedConflictReason(writingCourse,clashSection).includes('Time clash'));
// Make a one-section course fixture to prove every section is blocked, rather
// than incorrectly blocking a flexible course with another time available.
const bankKey='fall27:writing',originalBank=e.t.sectionBank[bankKey];e.t.sectionBank[bankKey]=[clashSection];
e.t.scenario('psych','bs',['psychology'],{termId:'fall27',locks:{psychology:ownSection.id}});
const candidate=e.t.filteredCourses(e.t.selectedMajor(),'all','').find(c=>c.key==='writing');
assert(e.t.courseBlockingReason(candidate).includes('All sections clash'));
const list=e.get('#course-list');const writingEntry=list.children.find(entry=>entry.children?.some(child=>child.tagName==='label'&&child.querySelector('input').dataset.key==='writing'));assert(writingEntry);
const blockedCheckbox=writingEntry.children.find(child=>child.tagName==='label').querySelector('input');assert(blockedCheckbox.disabled);
e.t.setCourseSelected('writing',true);assert(!e.t.state().selections.psych.includes('writing'));assert(e.get('#home-message').textContent.includes('All sections clash'));
assert.equal(e.t.setSectionChoice('psychology',''),true);assert.equal(e.t.courseBlockingReason(candidate),'');
e.t.setCourseSelected('writing',true);assert(e.t.state().selections.psych.includes('writing'));assert(e.t.model().schedules.some(s=>s.available));
e.t.sectionBank[bankKey]=originalBank;
// A linked lab can create the clash even if the proposed lecture does not.
e.t.scenario('psych','bs',['psychology'],{termId:'fall27',locks:{psychology:ownSection.id}});
const labClash={meetings:[{days:[1],start:900,end:950,campus:'rh'},{...ownSection.meetings[0],lab:true}]};assert(e.t.lockedConflictReason(candidate,labClash).includes('Time clash'));
const transfer={meetings:[{...ownSection.meetings[0],start:ownSection.meetings[0].end+30,end:ownSection.meetings[0].end+80,campus:'lc'}]};assert(e.t.lockedConflictReason(candidate,transfer).includes('Not enough travel time'));
const touching={meetings:[{...ownSection.meetings[0],start:ownSection.meetings[0].end,end:ownSection.meetings[0].end+50}]};assert.equal(e.t.lockedConflictReason(candidate,touching),'');
console.log('PASS: conflicting section options disabled with class/time explanations; guarded selection leaves choices unchanged; one-click time locks; all-sections-blocked course disabled; unlocking restores selection; flexible alternatives, linked-lab clashes, transfer buffer, and adjacent non-overlapping classes.');

// Sequential setup, route guards, cancellation, and reduced-motion behavior.
const flow=boot();assert.equal(flow.t.visible(),'home');assert(flow.get('header nav').hidden);assert(flow.get('#privacy-panel').hidden);
flow.advance(2999);assert.equal(flow.t.visible(),'home');flow.advance(1);assert.equal(flow.ctx.location.hash,'#major');flow.advance(180);assert.equal(flow.t.visible(),'major');
function routeNow(app,hash){app.ctx.location.hash=hash;app.events.hashchange();app.advance(180);}
routeNow(flow,'#courses');assert.equal(flow.t.visible(),'major');
const csButton=flow.get('#major-options').children.find(b=>b.dataset.major==='cs');csButton.listeners.click();flow.events.hashchange();flow.advance(180);
assert.equal(flow.t.visible(),'degree');assert.equal(flow.get('#degree-options').children.length,2);assert(!flow.t.ready());
routeNow(flow,'#term');assert.equal(flow.t.visible(),'degree');
assert.equal(flow.t.chooseDegree('ba'),true);flow.events.hashchange();flow.advance(180);assert.equal(flow.t.visible(),'campus');assert.equal(flow.get('#campus-options').children.length,2);routeNow(flow,'#courses');assert.equal(flow.t.visible(),'campus');assert.equal(flow.t.chooseCampus('rh'),true);flow.events.hashchange();flow.advance(180);assert.equal(flow.t.visible(),'term');assert.equal(flow.get('#term-options').children.length,2);assert(!flow.t.ready());
routeNow(flow,'#courses');assert.equal(flow.t.visible(),'term');
assert.equal(flow.t.chooseTerm('fall27'),true);flow.events.hashchange();flow.advance(180);assert.equal(flow.t.visible(),'courses');assert(flow.t.ready());assert(!flow.get('#privacy-panel').hidden);assert(!flow.get('header nav').hidden);
flow.t.setCourseSelected('writing',true);const kept=JSON.stringify(flow.t.state().selections.cs);
routeNow(flow,'#term');assert.equal(flow.t.visible(),'term');flow.t.chooseTerm('fall27');flow.events.hashchange();flow.advance(180);assert.equal(flow.t.visible(),'courses');assert.equal(JSON.stringify(flow.t.state().selections.cs),kept);
routeNow(flow,'#degree');assert.equal(flow.t.visible(),'degree');routeNow(flow,'#major');assert.equal(flow.t.visible(),'major');
const psychButton=flow.get('#major-options').children.find(b=>b.dataset.major==='psych');psychButton.listeners.click();flow.events.hashchange();flow.advance(180);assert.equal(flow.t.visible(),'degree');assert.equal(flow.get('#degree-options').children.length,1);assert.equal(flow.get('#degree-options').children[0].dataset.degree,'bs');
assert.equal(flow.t.chooseDegree('ba'),false);flow.t.chooseDegree('bs');flow.events.hashchange();flow.advance(180);flow.t.chooseCampus('lc');flow.events.hashchange();flow.advance(180);flow.t.chooseTerm('summer27');flow.events.hashchange();flow.advance(180);assert.equal(flow.t.visible(),'courses');
// A rapid browser Back cancels the pending transition instead of reviving it.
flow.ctx.location.hash='#term';flow.events.hashchange();flow.ctx.location.hash='#courses';flow.events.hashchange();flow.advance(500);assert.equal(flow.t.visible(),'courses');
const skip=boot();skip.t.startPlanning();skip.advance(180);assert.equal(skip.t.visible(),'major');skip.advance(4000);assert.equal(skip.t.visible(),'major');
const motion=boot({},false,true);motion.t.startPlanning();assert.equal(motion.t.visible(),'major');assert.equal(motion.get('main').attributes['aria-busy'],undefined);
console.log('PASS: animated welcome timing and skip; isolated major/degree/term/course routes; prerequisite guards; CS B.A./B.S. and Psychology B.S. choices; course selections preserved across Back; stale transition and intro timers cancelled; immediate reduced-motion navigation.');

// First-year campus selection and minimum-credit guidance.
const firstYear=boot();firstYear.t.scenario('psych','bs',[],{termId:'fall27'});
assert(!firstYear.get('#minimum-credit-alert').hidden);assert(firstYear.get('#minimum-credit-message').textContent.includes('Add 12 more credits'));
firstYear.t.scenario('cs','bs',['cs1','discrete','writing']);assert(!firstYear.get('#minimum-credit-alert').hidden);assert(firstYear.get('#minimum-credit-message').textContent.includes('Add 1 more credit to'));
firstYear.t.scenario('psych','bs',['psychology','writing','philosophy','visual']);assert(firstYear.get('#minimum-credit-alert').hidden);
firstYear.t.setCourseSelected('visual',false);assert(!firstYear.get('#minimum-credit-alert').hidden);assert(firstYear.get('#minimum-credit-message').textContent.includes('Add 3 more credits'));
firstYear.t.setCourseSelected('visual',true);firstYear.t.setCourseSelected('history',true);assert(firstYear.get('#minimum-credit-alert').hidden);
let campusWeeks=0;
for(const campus of ['rh','lc'])for(const termId of ['summer27','fall27'])for(const [major,degree,keys] of fixtures){
 firstYear.t.scenario(major,degree,keys,{termId,preferences:{campus,mode:'online'}});
 assert.equal(firstYear.t.state().preferences.mode,'person');
 for(const option of firstYear.t.model().schedules.filter(s=>s.available)){
  campusWeeks++;assert(option.sections.every(section=>section.mode==='In person'&&section.campus===campus));
 }
 assert(firstYear.t.model().schedules.some(s=>s.available));
 const detail=descendants(firstYear.get('#course-detail')),select=detail.find(n=>n.id?.startsWith('section-')&&n.tagName==='select');assert(select);
 assert(select.children.filter(option=>option.value).every(option=>!option.value.includes('ONLINE')&&option.value.endsWith('-'+campus.toUpperCase())));
 const prefs=descendants(firstYear.get('#home-preferences'));assert(!prefs.some(n=>n.tagName==='select'));
}
firstYear.t.scenario('psych','bs',['psychology','writing'],{preferences:{campus:'rh',mode:'person'}});firstYear.t.storeCurrentPlan('A');
const oldOnline=JSON.parse(JSON.stringify(firstYear.t.state().savedPlans.A));oldOnline.preferences={campus:'any',mode:'online'};oldOnline.sectionIds=oldOnline.sectionIds.map(id=>id.replace(/-RH$/,'-ONLINE'));
const archived=firstYear.t.normalizePlan(oldOnline);assert(archived.archived);assert(firstYear.t.planModel(archived).schedule.available);assert(firstYear.t.advisorReport('A',archived).includes('Online'));
firstYear.t.state().savedPlans.A=archived;firstYear.t.loadPlan('A');assert(firstYear.t.model().schedules.some(s=>s.available));assert(firstYear.t.model().schedules.filter(s=>s.available).every(s=>s.sections.every(section=>section.mode==='In person')));assert(firstYear.t.state().savedPlans.A.archived);
firstYear.t.chooseCampus('lc');firstYear.events.hashchange();firstYear.advance(180);assert.equal(firstYear.t.visible(),'term');assert(!firstYear.t.ready());assert.equal(firstYear.t.chooseCampus('online'),false);
firstYear.t.chooseTerm('fall27');firstYear.events.hashchange();firstYear.advance(180);assert.equal(firstYear.t.visible(),'courses');assert(firstYear.get('#selected-path-context').textContent.includes('Lincoln Center'));
routeNow(firstYear,'#campus');assert.equal(firstYear.t.visible(),'campus');assert.equal(firstYear.get('#campus-options').children.length,2);assert(firstYear.get('#campus-options').children.find(b=>b.dataset.campus==='lc').attributes['aria-pressed']==='true');
firstYear.get('#remember-choices').listeners.change({target:{checked:true}});const remembered=boot(Object.fromEntries(firstYear.stored));assert.equal(remembered.t.state().preferences.campus,'lc');assert.equal(remembered.t.state().preferences.mode,'person');
assert(!html.includes('A little perspective helps'));
console.log('PASS: '+campusWeeks+' in-person weekly options across both campuses/terms and degree paths; online choices unavailable in selectors and solver; campus Back/persistence; historical snapshots preserved separately; credit warning at 0/9/11, hidden at 12/15, restored after removal.');
