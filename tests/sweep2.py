"""Every step of the exam, start to finish, on the page's own frame loop (simulated clock) for a sample of permitted exams.
usage: sweep2.py <html> <start> <stride> <count> [seiz]"""
import asyncio, sys, json, time
from playwright.async_api import async_playwright
JS=r"""([start,stride,count,seiz])=>{const Z=__Z,all=[];
 const rec=(i,s)=>{if(i==KEYS.length){if(isValid(s)&&softHits(s).length==0)all.push(JSON.parse(JSON.stringify(s)));return}
  const k=KEYS[i];for(const o of OPTS[k]){s[k]=o[0];if(o[1]!==undefined)s.v[k]=o[1];rec(i+1,s)}};
 if(!Z.all){rec(0,JSON.parse(JSON.stringify(PRESET[0].s)));Z.all=all}
 const fail0=Object.values(Z.fail).reduce((a,b)=>a+b,0),f0=Z.frames;let n=0;
 const ok=(c,l,d)=>{Z.checks++;if(!c){Z.fail[l]=(Z.fail[l]||0)+1;if(Z.examples.length<24&&!Z.examples.some(e=>e[0]==l))Z.examples.push([l,d])}};
 for(let i=start;i<Z.all.length&&n<count;i+=stride,n++){
  quiz=null;pi=-1;notes=[];allow=new Set();pending=null;S=JSON.parse(JSON.stringify(Z.all[i]));S.seiz=!!seiz;render();Z.lastAct=Z.now;
  const T=TONE(S),id=toIdx(S).join('')+(seiz?'s':'');
  for(const st of ['observe','tone','suck','moro','pupils']){setStep(st);Z.lastAct=Z.now;
   if(st=='observe'){Z.run(2);handleTouch('foot',0);Z.lastAct=Z.now;Z.run(7)}
   else{const fr=Math.round(PER[st]*1000/33.4);let peakHeel='',popTxt='';
    for(let j=0;j<fr;j++){Z.frame();const tau=((simMs-stepT0)/1000)%PER[st];
     if(st=='tone'){if(tau>7.6&&tau<8.1)popTxt=E.inX.textContent;if(tau>12.4&&tau<12.9)peakHeel=E.inX.textContent;
      ok(E.inset.style.display!=='none'===(tau>=5),'tone: side view shown or hidden at the wrong time',[id,tau])}}
    if(st=='tone'){const ang=parseFloat(popTxt.replace(/[^0-9.]/g,''));
     ok(Math.abs(ang-POPL[T])<=12,'popliteal angle shown does not match the tone grade',[id,T,popTxt]);
     ok(peakHeel.length>0,'heel to ear: no landmark label at the limit',[id,T,peakHeel]);Z.heel=Z.heel||{};Z.heel[T]=peakHeel}
    const c=$('cap').textContent;ok(!/NaN|undefined/.test(c)&&c.length>20,'caption broken',[id,st,c])}
   ok(!/NaN/.test($('baby').innerHTML.replace(/href="data:[^"]*"/g,'')),'NaN in the drawing',[id,st])}
  Z.dom('sweep '+id)}
 return {n,total:Z.all.length,frames:Z.frames-f0,newFail:Object.values(Z.fail).reduce((a,b)=>a+b,0)-fail0}}"""
async def main():
    f,start,stride,count=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); seiz=len(sys.argv)>5
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1280,'height':900})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.route('**/*',lambda r:r.abort() if r.request.url.startswith('http') else r.continue_())
        await pg.goto('file://'+f); await pg.wait_for_function("document.getElementById('baby').style.visibility!=='hidden'",timeout=60000); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{window.requestAnimationFrame=()=>0}"); await pg.wait_for_timeout(300)
        await pg.evaluate(open('/home/claude/scripts/sim/session2.js').read())
        t0=time.time(); done=0
        while done<count:
            m=min(20,count-done); r=await pg.evaluate(JS,[start+done*stride,stride,m,seiz]); done+=r['n']
            if r['n']<m: break
            if done%100==0: print(f"   {done} exams, failures {await pg.evaluate('__Z.fail')} [{time.time()-t0:.0f}s]",flush=True)
        r=await pg.evaluate("()=>({frames:__Z.frames,checks:__Z.checks,fail:__Z.fail,examples:__Z.examples,exc:__Z.exc,noDraw:__Z.noDraw||0,hidden:document.hidden,heel:__Z.heel,total:__Z.all.length,maxStep:__Z.maxStep,jumps:(__Z.jumps||[]).slice(0,12)})")
        print('SWEEP2',json.dumps({'exams':done,'seizure':seiz,**r})); print('page errors',errs[:3]); await b.close()
asyncio.run(main())
