import asyncio,sys,json
from playwright.async_api import async_playwright
JS=r"""()=>{const out={fail:[],n:0},ok=(c,m,d)=>{out.n++;if(!c&&out.fail.length<12)out.fail.push([m,d])};
 const click=e=>e.dispatchEvent(new MouseEvent('click',{bubbles:true}));const q=s=>document.querySelector(s);
 const NAMES=['Normal examination','Mild encephalopathy','Moderate encephalopathy','Severe encephalopathy'];
 const RK=['act','post','tone','suck','moro','hr','resp','pup'];
 // 1. staging of every permitted exam with every set of mild flags that can apply to it (sampled 1 in 7)
 const V=buildValid(new Set());let cnt=0;
 for(let vi=0;vi<V.length;vi+=7){const b=fromIdx(V[vi]);const rows=RK.filter(k=>b[k]==1);
  for(let mask=0;mask<(1<<rows.length);mask++){const s=JSON.parse(JSON.stringify(b));s.m={};rows.forEach((k,i)=>{if(mask>>i&1)s.m[k]=1});
   const c=[s.loc,s.act,s.post,s.tone,Math.max(s.suck,s.moro),Math.max(s.hr,s.resp,s.pup)],mo=c.filter(x=>x==2).length,se=c.filter(x=>x==3).length;
   const anyMild=(s.loc==1&&s.v.loc!='alert')||mask>0;
   const want=mo+se>=3?(se>mo?3:mo>se?2:(s.loc==3?3:2)):(mo+se>0||anyMild?1:0);
   const R=stage(s);ok(R.g==want,'stage',[V[vi].join(''),mask,R.g,want]);
   const ml=k=>k=='loc'?s.loc==1&&s.v.loc!='alert':s[k]==1&&!!s.m[k];
   const d=[s.loc>1?s.loc:ml('loc')?1:0,s.act>1?s.act:ml('act')?1:0,s.post>1?s.post:ml('post')?1:0,s.tone>1?s.tone:ml('tone')?1:0,c[4]>1?c[4]:ml('suck')||ml('moro')?1:0,c[5]>1?c[5]:ml('hr')||ml('resp')||ml('pup')?1:0];
   ok(JSON.stringify(R.d)==JSON.stringify(d),'shown codes',[V[vi].join(''),mask]);cnt++}}
 out.staged=cnt;
 // 2. every cell clicked from every preset: the click lands (or the pop-up holds it), the right cell is highlighted
 for(let p=0;p<PRESET.length;p++)for(const cell of document.querySelectorAll('#tbl .cell')){
   click(q(`#nav button[data-i="${p}"]`));const k=cell.dataset.k,c=+cell.dataset.c,m=+cell.dataset.m;click(cell);
   if(pending){ok(!q('#modal').hidden,'pop-up not shown',[p,k,c,m]);click(q('#mov'))}
   ok(S[k]==c&&(c!=1||+M(S,k)==m),'click lost',[p,k,c,m,S[k],JSON.stringify(S.m)]);
   ok(cell.getAttribute('aria-pressed')=='true','cell not highlighted',[p,k,c,m]);
   ok(document.querySelectorAll(`#tbl .cell[data-k=${k}][aria-pressed=true]`).length==1,'more than one cell highlighted in a row',[p,k,c,m]);
   ok(!HARD.some(r=>r[1](S)),'contradiction',[p,k,c,m]);
   ok(q('#stg').textContent.startsWith(NAMES[stage(S).g]),'stage heading',[p,k,c,m])}
 // 3. presets
 const names=PRESET.map(p=>stage(p.s).g);ok(names.join()=='0,1,2,3','preset stages',names);
 // 4. quiz: all-correct answers for every case are marked correct; answering Normal for a mild row is marked wrong
 click(q('#nav button[data-i="-2"]'));
 for(let i=0;i<QUIZ.length;i++){const qs=QUIZ[quiz.order[quiz.i]];
  const mildRows=KEYS.filter(k=>M(qs,k));
  for(const k of KEYS)click(q(`#tbl .cell[data-k=${k}][data-c="${qs[k]}"][data-m="${mildRows.length&&k==mildRows[0]?0:+M(qs,k)}"]`));
  click(q('#ctl button[data-q=check]'));
  const bad=document.querySelectorAll('#tbl .cell.bad').length,okc=document.querySelectorAll('#tbl .cell.ok').length,miss=document.querySelectorAll('#tbl .cell.miss').length;
  ok(mildRows.length?(bad==1&&okc==8&&miss==1):(okc==9&&bad==0),'quiz marking',[i,mildRows,bad,okc,miss]);
  ok(q('#sub').textContent.startsWith((mildRows.length?8:9)+' of 9 rows correct'),'quiz count',q('#sub').textContent.slice(0,60));
  click(q('#ctl button[data-q=next]'))}
 out.quizStages=QUIZ.map(s=>stage(s).g);
 return out}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1280,'height':900})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('file://'+sys.argv[1]); await pg.wait_for_timeout(3000)
        await pg.evaluate("()=>{window.requestAnimationFrame=()=>0}")
        print(json.dumps(await pg.evaluate(JS))[:2500]); print('errors',errs); await b.close()
asyncio.run(main())
