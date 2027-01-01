"""Real clock, real painting, real mouse/touch input. usage: paint2.py <html> <seconds> <seed> <desktop|phone>"""
import asyncio,sys,json,time,random
from playwright.async_api import async_playwright
CHK=r"""()=>{const c=E.surface,g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height).data;let n=0;for(let p=3;p<d.length;p+=16)if(d[p]>40)n++;
 const s=view(),cats=[s.loc,s.act,s.post,s.tone,Math.max(s.suck,s.moro),Math.max(s.hr,s.resp,s.pup)];let m=0,v=0;for(const x of cats){if(x==2)m++;if(x==3)v++}
 const g2=m+v>=3?(v>m?3:m>v?2:(s.loc==3?3:2)):m+v>0?1:(s.loc==1&&s.v.loc!='alert'?1:0),hide=quiz&&!quiz.checked;
 return {cover:n/(d.length/16),sim:simMs,frozen,step,stageOK:hide||document.getElementById('stg').textContent.startsWith(['Normal examination','Mild encephalopathy','Moderate encephalopathy','Severe encephalopathy'][g2]),
  wide:document.documentElement.scrollWidth-innerWidth,modal:!document.getElementById('modal').hidden,hr:document.getElementById('vHR').textContent,txt:/NaN|undefined/.test(document.getElementById('cap').textContent+document.getElementById('sub').textContent)}}"""
async def main():
    f,secs,seed,kind=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; rnd=random.Random(seed)
    async with async_playwright() as p:
        b=await p.chromium.launch()
        ctx=await b.new_context(**({'viewport':{'width':390,'height':844},'device_scale_factor':2,'has_touch':True,'is_mobile':True} if kind=='phone' else {'viewport':{'width':1280,'height':900}}))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:300])); pg.on('console',lambda m:errs.append('C:'+m.text[:200]) if m.type=='error' and 'audio' not in m.text.lower() and 'ERR_FILE_NOT_FOUND' not in m.text else None)
        await pg.goto('file://'+f); await pg.wait_for_function("document.getElementById('baby').style.visibility!=='hidden'",timeout=60000)
        fail={}; acts=0; checks=0; t0=time.time(); last=None; cov=[]
        def bad(k,d=None):
            fail[k]=fail.get(k,0)+1
            if fail[k]==1: print('  FAIL',k,d,flush=True)
        sels=['#nav button','#steps button','#tbl .cell','#tbl .vars button','#cameraBar button','#transport button','#contacts button','#tonejump button','#viewMode','#stripButton','#hints','#ctl button','#note button','#tbl [data-demo]','#baby']
        while time.time()-t0<secs:
            st=await pg.evaluate(CHK)
            if st['modal']: sel=rnd.choice(['#mov','#mback'])
            else: sel=rnd.choice(sels)
            els=[e for e in await pg.query_selector_all(sel) if await e.is_visible()]
            if els:
                e=rnd.choice(els)
                try:
                    if sel=='#baby':
                        bx=await e.bounding_box(); x=bx['x']+bx['width']*rnd.random(); y=bx['y']+bx['height']*rnd.random()
                        await (pg.touchscreen.tap(x,y) if kind=='phone' else pg.mouse.click(x,y))
                    else:
                        await e.scroll_into_view_if_needed(timeout=2000)
                        await (e.tap(timeout=2000) if kind=='phone' else e.click(timeout=2000))
                    acts+=1
                except Exception as ex:
                    if 'intercepts pointer events' not in str(ex) and 'Timeout' not in str(ex) and 'not attached' not in str(ex) and 'detached' not in str(ex): bad('click error',str(ex)[:150])
            await pg.wait_for_timeout(rnd.choice([120,300,700,1500]))
            a=await pg.evaluate(CHK); await pg.wait_for_timeout(400); c=await pg.evaluate(CHK); checks+=6
            if not c['frozen'] and not a['frozen'] and c['sim']<=a['sim']: bad('the animation stopped',[a['sim'],c['sim'],c['step']])
            if not c['stageOK']: bad('stage shown does not match the findings')
            if c['wide']>1: bad('page wider than the window',c['wide'])
            if c['txt']: bad('NaN or undefined in the text')
            if not (0.03<c['cover']<0.75): bad('baby missing from, or filling, the picture',c['cover'])
            cov.append(c['cover'])
            if errs: bad('page error',errs[:2]); errs.clear()
        fps=await pg.evaluate("new Promise(r=>{let n=0;const t=performance.now();const f=()=>{n++;performance.now()-t<2000?requestAnimationFrame(f):r(n/2)};requestAnimationFrame(f)})")
        print('PAINT',kind,json.dumps({'seconds':round(time.time()-t0),'actions':acts,'checks':checks,'fail':fail,'coverMin':round(min(cov),3),'coverMax':round(max(cov),3),'callbacksPerSecond':fps})); await b.close()
asyncio.run(main())
