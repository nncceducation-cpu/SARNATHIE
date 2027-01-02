// Runs inside the page. The page's own frame loop and its own click handlers are driven on a simulated clock,
// with painting replaced by recorders (the main baby and all 21 table thumbnails), so that hours of use can be
// simulated in minutes. After every action and every frame the page is checked against what it should show.
(()=>{
const Z=window.__Z={lastAct:5000,now:5000,frames:0,checks:0,fail:{},examples:[],acts:{},draws:{},exc:0,stepFrames:{},autoRuns:0,popups:0,maxStep:{}};
// (with window.__LIVE set, nothing is replaced: only the checks on what the page shows are used, on the real clock)
if(!window.__LIVE){performance.now=()=>Z.now;
Z.spoken=0;Z.clipPlays=0;Z.cbs=[];
window.Audio=function(){const a={paused:true,play(){a.paused=false;Z.clipPlays++;Z.cbs.push(()=>{if(!a.paused){a.paused=true;a.onended&&a.onended()}});return Promise.resolve()},pause(){a.paused=true}};return a};NARR.noAudio=false;NARR.audio=null;NARR.unlocked=true;
try{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[],cancel(){},speaking:false,pending:false,speak(u){Z.spoken++;Z.cbs.push(()=>u.onend&&u.onend())}}})}catch(e){}
const mainRec=Z.rec=(out,rs,opt)=>{Z.out=out;Z.rs=rs;Z.opt=opt;Z.draws.main=(Z.draws.main||0)+1};
E.drawBody=mainRec;clips.forEach((c,i)=>{c.map.drawBody=()=>{Z.draws['clip'+i]=(Z.draws['clip'+i]||0)+1};c.visible=true})}
const fail=(label,detail)=>{Z.fail[label]=(Z.fail[label]||0)+1;if(Z.examples.length<16&&!Z.examples.some(e=>e[0]==label))Z.examples.push([label,detail])};
const ok=(c,label,detail)=>{Z.checks++;if(!c)fail(label,typeof detail=='function'?detail():detail)};
const NAMES=['Normal examination','Mild encephalopathy','Moderate encephalopathy','Severe encephalopathy'];
// staging restated here, independently of the page's own function
const cats=s=>[s.loc,s.act,s.post,s.tone,Math.max(s.suck,s.moro),Math.max(s.hr,s.resp,s.pup)];
// written again here, not taken from the page: a row is mild when it is scored 1 and carries the mild finding
const mildRow=(s,k)=>s[k]==1&&(k=='loc'?(s.v.loc=='hyper'||s.v.loc=='irrit'):!!(s.m&&s.m[k]==1));
const mildCats=s=>[mildRow(s,'loc'),mildRow(s,'act'),mildRow(s,'post'),mildRow(s,'tone'),mildRow(s,'suck')||mildRow(s,'moro'),mildRow(s,'hr')||mildRow(s,'resp')||mildRow(s,'pup')];
const shown=s=>{const c=cats(s),ml=mildCats(s);return c.map((x,i)=>x>=2?x:ml[i]?1:0)};
const myStage=s=>{let m=0,v=0;for(const c of cats(s)){if(c==2)m++;if(c==3)v++}if(m+v>=3)return v>m?3:m>v?2:(s.loc==3?3:2);if(m+v>0)return 1;return shown(s).some(x=>x==1)?1:0};
const q=(sel,root)=>(root||document).querySelector(sel),qa=(sel,root)=>[...(root||document).querySelectorAll(sel)];
const pts=()=>{const o=Z.out;return [o.L.El,o.L.W,o.L.K,o.L.A,o.L.F,o.R.El,o.R.W,o.R.K,o.R.A,o.R.F].map(p=>[p[0],p[1]])};
Z.rnd=(a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(1);
Z.seed=n=>{let a=n;Z.rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};

// ---- what the page must show after any action ----
Z.dom=(why)=>{
 const s=view(),hide=quiz&&!quiz.checked,D=()=>[why,quiz?'quiz':toIdx(S).join(''),step];
 ok($('modal').hidden===!(pending&&!quiz),'pop-up visibility does not match the held click',D);
 if(!quiz){ok(!HARD.some(r=>r[1](S)),'exam on screen contains a contradiction',D);ok(softHits(S).every(i=>allow.has(i)),'exam on screen has an unusual combination that was not accepted',D)}
 const g=myStage(s);
 if(hide)ok($('stg').textContent==`Test case ${quiz.i+1} of ${QUIZ.length}`,'quiz heading wrong',D);
 else ok($('stg').textContent==NAMES[g]+(s.seiz?' + seizure':''),'stage shown does not match the findings',()=>[why,$('stg').textContent,NAMES[g]]);
 shown(s).forEach((c,i)=>ok($('cat'+i).lastChild.textContent==(hide?'?':String(c)),'category code shown does not match the findings',D));
 if(!hide){const R={n:cats(s).filter(c=>c>1).length},t=$('sub').textContent;
  ok(R.n>=3?t.includes(`${R.n} of 6 categories abnormal`)&&t.includes('threshold of three is met'):R.n?t.includes(`${R.n} of 6 categories abnormal: below`):g?t.includes(`Mild findings in ${shown(s).filter(x=>x==1).length} of 6 categories`):t.includes('No abnormal category'),'explanation under the stage does not match',()=>[why,t]);
  ok(t.includes('Clinical seizure present')===!!s.seiz,'seizure sentence does not match the seizure switch',D)}
 // table
 for(const k of KEYS){const cells=qa(`#tbl .cell[data-k=${k}]`),pressedCells=cells.filter(c=>c.getAttribute('aria-pressed')=='true'),pressed=pressedCells.map(c=>+c.dataset.c),pm=pressedCells.map(c=>+c.dataset.m);
  ok(cells.length==4&&cells.filter(c=>c.dataset.m=='1').length==1,'a row does not have its four columns',k);
  if(quiz)ok(quiz.pick[k]?pressed.length==1&&pressed[0]==quiz.pick[k]&&(pressed[0]!=1||pm[0]==+!!quiz.pm[k]):pressed.length==0,'quiz: highlighted cell does not match the answer given',D);
  else{ok(pressed.length==1&&pressed[0]==S[k]&&(S[k]!=1||pm[0]==+M(S,k)),'highlighted cell does not match the exam',()=>[why,k,pressed,pm,S[k]]);ok(KEYS.every(x=>x!='loc'&&S[x]==1||!(S.m&&S.m[x])),'a mild flag was left on a row that is not normal or mild',()=>[why,JSON.stringify(S.m)]);
   for(const c of cells){const vb=qa('.vars button',c),want=+c.dataset.c==S[k]&&VAR[k]&&VAR[k][S[k]]?(k=='loc'&&S[k]==1?(c.dataset.m=='1'&&M(S,'loc')?2:0):VAR[k][S[k]].length):0;
    ok(vb.length==want,'variant buttons shown in the wrong cell',()=>[why,k,c.dataset.c,vb.length,want]);
    if(want)ok(vb.filter(b=>b.getAttribute('aria-pressed')=='true').map(b=>b.dataset.v).join()==S.v[k],'highlighted variant does not match the exam',()=>[why,k,S.v[k]])}}}
 // steps and controls
 const sb=qa('#steps button'),on=sb.filter(b=>b.getAttribute('aria-pressed')=='true').map(b=>b.dataset.s);
 ok(on.filter(x=>x!='auto'&&x!='voice').join()==step,'highlighted step button does not match the step',()=>[why,on,step]);ok(on.includes('auto')===auto,'Full exam button state wrong',D);ok(on.includes('voice')===NARR.on,'Narration button state wrong',D);
 ok(!!sb.find(b=>b.dataset.s=='tool')===(step=='suck'),'finger/soother switch shown in the wrong step',D);
 ok($('response').hidden===(step!=='observe'),'Stimulate/Soothe shown outside observation',D);
 const nav=qa('#nav button').filter(b=>b.getAttribute('aria-pressed')=='true').map(b=>+b.dataset.i);ok(quiz?nav.join()=='-2':(pi<0?nav.length==0:nav.join()==String(pi)),'highlighted preset wrong',()=>[why,nav,pi]);
 if(!quiz){const sz=q('#ctl button[data-seiz]');ok(sz&&(sz.getAttribute('aria-pressed')=='true')===!!S.seiz,'seizure switch does not match',D);
  const un=q('#note button[data-unov]');ok(!!un===softHits(S).length>0,'Remove override offered wrongly',D);
  const adj=q('#note .adj');ok(!!adj===notes.length>0,'adjustment note missing or stale',D);if(adj)ok(qa('span',adj).length==notes.length,'adjustment note does not list every changed row',D)}
 else{const b=q('#ctl button[data-q]');ok(b&&(quiz.checked?b.dataset.q=='next':b.dataset.q=='check'&&b.disabled===!KEYS.every(k=>quiz.pick[k])),'quiz button state wrong',D)}
 if(pending&&!quiz){const tx=$('mtxt').textContent;ok(pending.hits.every(i=>tx.includes(SOFT[i][1])),'pop-up does not explain why the combination is unusual',D)}
};

// ---- one frame of the page loop, then the checks on what it produced ----
let prevP=null,prevStep='',skip=2,pupSince=0,pupKey='',autoSeq=[];
Z.frame=()=>{Z.now+=33.4;const st0=step,au0=auto;if(Z.cbs&&Z.cbs.length&&Z.frames%12==0){const f=Z.cbs.splice(0);f.forEach(g=>g())}if(!window.__LIVE)E.drawBody=Z.rec;if(frozen){try{frame(Z.now)}catch(e){Z.exc++;fail('the page threw an error while paused',String(e).slice(0,200))}Z.frozenFrames=(Z.frozenFrames||0)+1;skip=2;return}
 try{frame(Z.now)}catch(e){Z.exc++;fail('the page threw an error while drawing a frame',String(e).slice(0,200));return}
 if(!Z.out){Z.noDraw=(Z.noDraw||0)+1;return}Z.frames++;Z.stepFrames[step]=(Z.stepFrames[step]||0)+1;const s=view(),o=Z.out;let fin=true,inb=true;
 for(const k of ['L','R'])for(const key of ['El','W','K','A','F']){const [x,y]=o[k][key];if(!Number.isFinite(x)||!Number.isFinite(y))fin=false;if(x<-30||x>430||y<-10||y>440)inb=false}
 ok(fin,'frame: a joint position is not a number');ok(inb,'frame: a joint is outside the picture');
 // continuity of the baby between frames, when nothing was pressed in between
 const P=pts();if(prevP&&!skip&&step==prevStep&&!s.seiz){let m=0;for(let i=0;i<10;i++)m=Math.max(m,Math.hypot(P[i][0]-prevP[i][0],P[i][1]-prevP[i][1]));Z.maxStep[step]=Math.max(Z.maxStep[step]||0,m);
  // (a real active newborn moves its fastest part at up to about 300 px/s, 10 px a frame here; for two and a half seconds after a
  // press or a change of step the limbs are also gliding to their new level of activity, which can add as much again)
  const settled=Z.now-Z.lastAct>2500&&simMs-stepT0>2500;
  ok(m<=(settled?{observe:10.5,tone:42,suck:5,moro:34,pupils:10.5}:{observe:22,tone:42,suck:12,moro:34,pupils:22})[step],'frame: a limb jumped',()=>{let w=0,wi=0;for(let i=0;i<10;i++){const d=Math.hypot(P[i][0]-prevP[i][0],P[i][1]-prevP[i][1]);if(d>w){w=d;wi=i}}const d=[step,+m.toFixed(1),quiz?'quiz':toIdx(S).join(''),['LEl','LW','LK','LA','LF','REl','RW','RK','RA','RF'][wi],'sinceAct',Math.round(Z.now-Z.lastAct),'sinceStep',Math.round(simMs-stepT0),'touch',touchState&&touchState.kind,touchState&&Math.round(simMs-1000*touchState.at),'auto',auto,'rate',rate,Z.lastName];(Z.jumps=Z.jumps||[]).push(d);return d})}
 prevP=P;prevStep=step;if(skip)skip--;
 if((au0||auto)&&step!=st0)autoSeq.push(step);
 // pupils (close-up)
 const pk=s.pup+(s.pup==3?s.v.pup:'');if(pk!=pupKey){pupKey=pk;pupSince=Z.now}
 const rL=+PE.ppL.getAttribute('r'),rR=+PE.ppR.getAttribute('r'),pt=step==='pupils'?((simMs-stepT0)/1000)%5:(simMs/1000)%5,settled=Z.now-pupSince>6000&&Z.now-Z.lastAct>6000&&rate===1&&simMs-stepT0>6000;
 ok(Number.isFinite(rL)&&Number.isFinite(rR)&&rL>=2&&rL<=14.5&&rR>=2&&rR<=14.5,'pupil size out of range',[rL,rR]);
 if(settled){
  if(s.pup==1){const dl=mildRow(s,'pup');ok(Math.abs(rL-rR)<1e-6,'normal pupils unequal');if(pt>3.0&&pt<3.38)ok(dl?rL<=7&&rL>5.5:rL<=5,'reactive pupils: no brisk constriction to light, or the wrong size',[pt,rL,dl]);if(pt>.9&&pt<1.38)ok(dl?rL>=12:rL>=9&&rL<10.5,'reactive pupils: do not re-dilate, or the wrong size in the dark',[pt,rL,dl])}
  if(s.pup==2){ok(rL<=4.35,'constricted pupils are not small',rL);if(pt>3.0&&pt<3.38)ok(rL<=3.2,'constricted pupils: no reaction to light',[pt,rL]);if(pt>.9&&pt<1.38)ok(rL>=4.1,'constricted pupils: no recovery after light',[pt,rL])}
  if(s.pup==3&&s.v.pup=='fixed')ok(rL>=13.9&&rR>=13.9,'dilated non-reactive pupils changed size',[rL,rR]);
  if(s.pup==3&&s.v.pup=='var')ok(rL>=12.9&&rR<=6.1,'variable pupils are not unequal and fixed',[rL,rR]);
  if(s.pup==3&&s.v.pup=='skew')ok(Math.abs(rL-9.5)<.1&&PE.piL.getAttribute('transform')=='translate(-3 -8)'&&PE.piR.getAttribute('transform')=='translate(2 7)','skew deviation not shown',[rL])}
 if(!(s.pup==3&&s.v.pup=='skew'))ok(PE.piL.getAttribute('transform')=='translate(0 0)','eyes skewed without skew deviation');
 // monitor: the numbers are refreshed four times a second, so they are judged only when they have had time to refresh
 if(Z.now-Z.lastAct>400){const h=$('vHR').textContent,v=+h,mild=M(s,'hr'),rr=+$('vRR').textContent,pat=$('vRL').textContent.split('· ')[1]||'',sp=+$('vSP').textContent;
  if(h!==''&&h!='–'){ok(Number.isFinite(v)&&v>=60&&v<=200,'heart rate display out of range',h);
   if(s.hr==1)ok(v>100,'heart rate finding "above 100" but the monitor shows 100 or less',v);
   if(s.hr==1&&mild)ok(v>160,'tachycardia scored but the monitor shows 160 or less',()=>[v,s.v.loc,Z.now-Z.lastAct]);if(s.hr==1&&!mild)ok(v<=160,'heart rate scored normal but the monitor shows tachycardia',()=>[v,s.v.loc]);if(s.resp==1&&!vit.cry&&rr>0)ok(M(s,'resp')?rr>60:rr<=60,'breathing rate does not match the respiration finding',()=>[rr,M(s,'resp'),s.v.loc]);
   if(s.hr==2)ok(v<=135,'bradycardia finding but the monitor shows a high rate',v);
   if(s.hr==3)ok(v>=60&&v<=160,'variable heart rate outside its range',v);
   ok(Number.isFinite(sp)&&sp>=60&&sp<=100,'oxygen saturation display out of range',sp);if(s.resp!=2)ok(sp>=90,'desaturation without periodic breathing',()=>[sp,s.resp]);
   ok(s.resp==1?/^(regular|rapid|crying)$/.test(pat):s.resp==2?(pat=='pause'||pat=='periodic'):pat==(s.v.resp=='a'?'vent + own':'vent only'),'breathing label does not match the finding',()=>[pat,s.resp,s.v.resp]);
   ok(s.resp==3?rr==40:s.resp==2?(pat=='pause'?rr==0:rr>=48&&rr<=58):rr>=30&&rr<=80,'breathing rate does not match the finding',()=>[rr,pat,s.resp]);
   const hl=$('vHL').textContent;ok(quiz&&!quiz.checked?hl=='heart rate /min':s.hr==3?hl.endsWith('variable'):s.hr==2?hl.endsWith('bradycardia'):(hl.endsWith('tachycardia')||hl=='heart rate /min'),'heart rate label does not match the finding',()=>[hl,s.hr])}}
 ok(E.ett.style.display!=='none'===(s.resp==3&&step!='suck'),'breathing tube shown or hidden wrongly');
};
Z.run=secs=>{const n=Math.round(secs*1000/33.4);for(let i=0;i<n;i++)Z.frame()};
// the caption and the monitor numbers are refreshed four times a second; allow that before checking them
Z.settleText=()=>{Z.run(.6);const c=$('cap').textContent,s=view();
 ok(c.length>20,'caption empty');ok({observe:'Observation.',tone:'Tone,',suck:'Suck with',moro:'Moro.',pupils:'Pupils:'}[step].split('|').some(x=>c.includes(x)),'caption does not belong to the step shown',()=>[step,c.slice(0,60)]);
 if(step=='suck'&&!(quiz&&!quiz.checked))ok(c.includes(M(s,'suck')?'without biting (mild)':['Vigorous','poorly sustained','No suck'][s.suck-1]),'suck caption does not match the finding',()=>[c.slice(0,90),s.suck]);
 if(step=='moro'&&!(quiz&&!quiz.checked))ok(c.includes(M(s,'moro')?'Low threshold':['Complete','Incomplete','Absent'][s.moro-1]),'Moro caption does not match the finding',()=>[c.slice(0,90),s.moro]);
 if(quiz&&!quiz.checked)ok(!/normal\)|hypotonia|flaccid|rigid|Vigorous|No suck|Complete:|Absent:|lethargic|stupor|mild|threshold|mydriasis|Dilated/i.test(c),'quiz: the caption gives the answer away',()=>c.slice(0,120))};

// ---- actions: always through the page's own buttons and handlers ----
const click=e=>{e.click();skip=2;Z.lastAct=Z.now}; // any press: the next two frames are not compared with the frames before it
const A={
 preset:()=>{click(q(`#nav button[data-i="${Z.rnd()*4|0}"]`))},
 quiz:()=>{click(q('#nav button[data-i="-2"]'))},
 cell:()=>{const cs=qa('#tbl .cell');click(cs[Z.rnd()*cs.length|0])},
 variant:()=>{const vs=qa('#tbl .vars button');if(vs.length)click(vs[Z.rnd()*vs.length|0])},
 key:()=>{const cs=qa('#tbl .cell'),c=cs[Z.rnd()*cs.length|0];c.dispatchEvent(new KeyboardEvent('keydown',{key:Z.rnd()<.5?'Enter':' ',bubbles:true,cancelable:true}))},
 demo:()=>{const ds=qa('#tbl [data-demo]');click(ds[Z.rnd()*ds.length|0])},
 step:()=>{const bs=qa('#steps button').filter(b=>!['auto','tool','voice'].includes(b.dataset.s));click(bs[Z.rnd()*bs.length|0])},
 auto:()=>{click(q('#steps button[data-s=auto]'))},
 tool:()=>{const b=q('#steps button[data-s=tool]');if(b)click(b)},
 touch:()=>{click($('touch'))},
 calm:()=>{click($('calm'))},
 baby:()=>{const r=$('baby').getBoundingClientRect();$('baby').dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+r.width*Z.rnd(),clientY:r.top+r.height*Z.rnd()}))},
 seiz:()=>{const b=q('#ctl button[data-seiz]');if(b)click(b)},
 unov:()=>{const b=q('#note button[data-unov]');if(b)click(b)},
 check:()=>{const b=q('#ctl button[data-q=check]');if(b&&!b.disabled)click(b)},
 next:()=>{const b=q('#ctl button[data-q=next]');if(b)click(b)},
 resize:()=>{dispatchEvent(new Event('resize'))},
 details:()=>{const d=q('details');if(d)d.open=!d.open},
 camera:()=>{const b=qa('#cameraBar button');click(b[Z.rnd()*b.length|0])},
 pause:()=>{const f0=frozen;click($('pause'));ok(frozen===!f0,'Pause did not toggle')},
 slow:()=>{const r0=rate;click($('slow'));ok(rate!==r0&&(rate===1||rate===.5),'0.5x did not toggle',rate)},
 replay:()=>{const st=step;click($('restart'));ok(step===st,'Replay changed the step')},
 jump:()=>{const b=qa('#tonejump button');if(step=='tone'&&b.length){const x=b[Z.rnd()*b.length|0];click(x);const tau=((simMs-stepT0)/1000)%15;ok(Math.abs(tau-+x.dataset.seek)<.6,'tone jump went to the wrong manoeuvre',[x.dataset.seek,tau])}},
 root:()=>{click($('root'));ok(step=='observe'&&touchState&&touchState.kind=='cheek','Cheek touch did not start')},
 grasp:()=>{click($('grasp'));ok(step=='observe'&&touchState&&touchState.kind=='palm','Palm touch did not start')},
 hints:()=>{click($('hints'))},
 view:()=>{const b0=document.body.classList.contains('bedside');click($('viewMode'));ok(document.body.classList.contains('bedside')===!b0,'view switch did not toggle')},
 strip:()=>{click($('stripButton'))},
 voice:()=>{const n0=NARR.on;click(q('#steps button[data-s=voice]'));ok(NARR.on===!n0,'Narration did not toggle')}
};
const W=[['cell',30],['variant',10],['key',3],['demo',3],['step',10],['auto',2.5],['tool',2],['touch',6],['calm',5],['baby',4],['seiz',2],['unov',2],['preset',2.5],['quiz',.8],['resize',.3],['details',.2],['camera',3],['pause',1.2],['slow',1.2],['replay',2],['jump',4],['root',3],['grasp',3],['hints',1],['view',1.5],['strip',.8],['voice',1]],WT=W.reduce((a,b)=>a+b[1],0);
Z.act=()=>{let name;
 if(pending&&!quiz){const r=Z.rnd();Z.popups++;
  if(r<.45){name='override';click($('mov'))}else if(r<.85){name='goBack';click($('mback'))}else if(r<.95){name='escape';dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))}
  else{name='keyBehindPopup';A.key()}}
 else if(quiz){const r=Z.rnd();
  if(!quiz.checked){const left=KEYS.filter(k=>!quiz.pick[k]);
   if(r<.72){name='quizCell';const k=left.length&&Z.rnd()<.8?left[Z.rnd()*left.length|0]:KEYS[Z.rnd()*9|0];const before=quiz.pick[k],j=Z.rnd()*4|0,c=j<2?1:j,m=j==1?1:0;click(q(`#tbl .cell[data-k=${k}][data-c="${c}"][data-m="${m}"]`));ok(quiz.pick[k]==c&&+!!quiz.pm[k]==m,'quiz: answer not recorded',[k,c,before])}
   else if(r<.84){name='check';const d0=quiz.done,can=KEYS.every(k=>quiz.pick[k]);A.check();ok(quiz.checked===can&&quiz.done==d0+(can?1:0),'quiz: Check answer misbehaved',[can,quiz.checked])}
   else if(r<.9){name='step';A.step()}else if(r<.93){name='auto';A.auto()}else if(r<.96){name='touch';A.touch()}else if(r<.985){name='preset';A.preset()}else{name='quiz';A.quiz()}}
  else{if(r<.6){name='next';const i0=quiz.i;A.next();ok(quiz&&!quiz.checked&&Object.keys(quiz.pick).length==0,'quiz: Next case did not clear the answers',[i0])}
   else if(r<.75){name='quizCellAfterCheck';const p0=JSON.stringify(quiz.pick);A.cell();ok(JSON.stringify(quiz.pick)==p0,'quiz: answers can be changed after checking')}
   else if(r<.9){name='step';A.step()}else{name='preset';A.preset()}}}
 else{let r=Z.rnd()*WT;for(const [n,w] of W){if((r-=w)<0){name=n;break}}name=name||'cell';
  const S0=JSON.stringify(S),st0=step,au0=auto,al0=allow.size,sz0=S.seiz;A[name]();
  if(['demo','step','auto','tool','touch','calm','baby','resize','details','camera','pause','slow','replay','jump','root','grasp','hints','view','strip','voice'].includes(name))ok(JSON.stringify(S)==S0&&allow.size==al0,'a control that should not change the exam changed it',name);
  if(name=='seiz')ok(S.seiz===!sz0,'seizure switch did not toggle');
  if(name=='touch')ok(step=='observe'&&$('feedback').textContent.startsWith('Stimulus at the')&&touchState&&touchState.kind=='foot','Stimulate foot did not start the stimulus');
  if(name=='calm')ok($('feedback').textContent.startsWith('Soothing'),'Soothe gave no feedback');
  if(name=='auto')ok(auto===!au0&&step=='observe','Full exam did not start or stop at observation');}
 ok(!/NaN|undefined|Infinity/.test($('baby').getAttribute('viewBox')+$('cap').textContent+$('stg').textContent+$('sub').textContent+$('feedback').textContent),'NaN or undefined in what is shown',name);ok(document.documentElement.scrollWidth<=innerWidth+1,'page wider than the window',()=>[name,document.documentElement.scrollWidth,innerWidth]);ok($('pause').getAttribute('aria-pressed')===String(frozen)&&qa('#cameraBar button[aria-pressed=true]').length==1&&q('#cameraBar button[aria-pressed=true]').dataset.camera===camera,'pause or camera button state wrong',name);ok($('tonejump').hidden===(step!=='tone'),'tone jump buttons shown in the wrong step',name);
 Z.lastName=name;Z.acts[name]=(Z.acts[name]||0)+1;Z.lastAct=Z.now;skip=2;Z.dom(name);return name};

Z.preset=i=>{click(q(`#nav button[data-i="${i}"]`));Z.dom('preset')};
// a session: actions at random moments, frames in between
Z.session=(secs,meanGap)=>{const end=Z.now+secs*1000;let nextAct=Z.now+500;
 while(Z.now<end){if(Z.now>=nextAct){Z.act();nextAct=Z.now-Math.log(1-Z.rnd())*meanGap*1000;if(Z.rnd()<.12)Z.settleText()}Z.frame()}};

// ---- scripted scenarios ----
Z.clean=()=>{if(frozen)click($('pause'));if(rate!==1)click($('slow'));if(NARR.on)click(q('#steps button[data-s=voice]'))};
Z.fullExam=()=>{Z.clean(); // every preset and every test case: press Full exam and let it run to the end untouched
 const runOne=label=>{click(q('#steps button[data-s=auto]'));autoSeq=[];ok(auto&&step=='observe','Full exam did not start',label);const seen=new Set();
  for(let i=0;i<Math.round(41.2*1000/33.4);i++){Z.frame();seen.add(step)}
  ok(!auto&&step=='observe','Full exam did not finish back at observation',[label,step,auto]);ok(autoSeq.join()=='tone,suck,moro,pupils,observe','Full exam steps out of order',[label,autoSeq.join()]);Z.autoRuns++;Z.dom('after full exam')};
 for(let i=0;i<4;i++){click(q(`#nav button[data-i="${i}"]`));Z.dom('preset');Z.run(1);runOne('preset '+i)}
 click(q('#nav button[data-i="-2"]'));for(let i=0;i<QUIZ.length;i++){runOne('quiz '+i);for(const k of KEYS){const qs=QUIZ[quiz.order[quiz.i]];click(q(`#tbl .cell[data-k=${k}][data-c="${qs[k]}"][data-m="${+M(qs,k)}"]`))}
  const r0=quiz.right;click(q('#ctl button[data-q=check]'));ok(quiz.checked&&quiz.right==r0+1,'quiz: a fully correct answer was not counted as correct',i);Z.dom('quiz checked');
  ok(qa('#tbl .cell.ok').length==9&&qa('#tbl .cell.miss,#tbl .cell.bad').length==0,'quiz: correct answers not all marked correct',i);click(q('#ctl button[data-q=next]'))}
 click(q('#nav button[data-i="0"]'))};
Z.stimSoothe=()=>{Z.clean(); // Stimulate and Soothe on every consciousness level
 const set=(js)=>{click(q('#nav button[data-i="0"]'));js();render();skip=2;Z.lastAct=Z.now;Z.run(8)};
 // alert: finger arrives, cry follows, Soothe stops it
 set(()=>{});click($('touch'));let finger=false,cried=false;for(let i=0;i<60;i++){Z.frame();if(E.hP.style.display!=='none')finger=true;if(Z.opt.cry)cried=true}
 ok(finger,'Stimulate foot: the examiner finger never appeared');ok(cried,'Stimulate foot: an alert infant did not cry');
 click($('touch'));Z.run(1.0);ok(Z.opt.cry,'alert infant not crying one second after the stimulus');click($('calm'));Z.run(.45);let quiet=true;for(let i=0;i<60;i++){Z.frame();if(Z.opt.cry)quiet=false}ok(quiet,'Soothe did not stop the crying');
 // irritable: cries on and off by itself, settles for a short while when soothed, then starts again
 set(()=>{S.v.loc='irrit'});let c=0,n=0;for(let i=0;i<900;i++){Z.frame();n++;if(Z.opt.cry)c++}ok(c>n*.3&&c<n*.95,'irritable infant: crying is not intermittent',[c,n]);
 let resumed=0;for(let k=0;k<12;k++){click($('calm'));Z.run(.4);let q2=true;for(let i=0;i<20;i++){Z.frame();if(Z.opt.cry)q2=false}ok(q2,'irritable infant: Soothe did not settle the crying');for(let i=0;i<300;i++){Z.frame();if(Z.opt.cry){resumed++;break}}}
 ok(resumed>=10,'irritable infant: crying did not resume after soothing wore off',resumed);
 // hyperalert: no cry; lethargic: eyes open late; coma: nothing

 click(q('#nav button[data-i="2"]'));Z.run(8);click($('touch'));let tOpen=-1;const t0=Z.now;for(let i=0;i<220;i++){Z.frame();if(tOpen<0&&Z.opt.open>.5)tOpen=(Z.now-t0)/1000}
 ok(tOpen>1.5&&tOpen<3.5,'lethargic infant: eye opening is not delayed',tOpen);
 click(q('#nav button[data-i="3"]'));Z.run(8);const p0=JSON.stringify(pts());click($('touch'));let moved=false,op=false;for(let i=0;i<220;i++){Z.frame();if(JSON.stringify(pts())!=p0)moved=true;if(Z.opt.open>0)op=true}
 ok(!moved&&!op,'comatose infant responded to the stimulus');click(q('#nav button[data-i="0"]'))};
})();
