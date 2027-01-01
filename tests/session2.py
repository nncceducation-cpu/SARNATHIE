"""Simulated use of the whole page on a simulated clock (session.js): the page's own frame loop and handlers.

usage: session.py <html> <sessions> <seconds-each> <mean-gap-s> <seed> [width height]
"""
import asyncio, sys, json, time
from playwright.async_api import async_playwright
async def main():
    f, n, secs, gap, seed = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), int(sys.argv[5])
    w, h = (int(sys.argv[6]), int(sys.argv[7])) if len(sys.argv) > 7 else (1280, 900)
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); cons = []
        pg.on('console', lambda m: cons.append(m.text[:200]) if m.type == 'error' else None)
        await pg.route('**/*', lambda r: r.abort() if r.request.url.startswith('http') else r.continue_())
        await pg.goto('file://' + f); await pg.wait_for_timeout(3000)
        await pg.evaluate("()=>{window.requestAnimationFrame=()=>0}"); await pg.wait_for_timeout(300)
        await pg.evaluate(open('/home/claude/scripts/sim/session2.js').read())
        t0 = time.time()
        await pg.evaluate("()=>{clips.forEach(c=>c.visible=true);__Z.fullExam()}")
        print('   scripted: Full exam on 4 presets and 7 test cases done', await pg.evaluate("()=>[__Z.autoRuns,__Z.frames,Object.values(__Z.fail).reduce((a,b)=>a+b,0)]"), f"[{time.time()-t0:.0f}s]", flush=True)
        await pg.evaluate("()=>{clips.forEach(c=>c.visible=true);__Z.stimSoothe()}")
        print('   scripted: Stimulate and Soothe at every level of consciousness done', await pg.evaluate("()=>[__Z.frames,Object.values(__Z.fail).reduce((a,b)=>a+b,0)]"), f"[{time.time()-t0:.0f}s]", flush=True)
        for i in range(n):
            await pg.evaluate(f"()=>{{clips.forEach(c=>c.visible=true);__Z.seed({seed + i});__Z.preset({i % 4});__Z.session({secs},{gap})}}")
            if (i + 1) % 10 == 0 or i == n - 1:
                r = await pg.evaluate("()=>({frames:__Z.frames,checks:__Z.checks,fail:__Z.fail,exc:__Z.exc,popups:__Z.popups})")
                print(f"   {i+1} sessions: frames {r['frames']}, checks {r['checks']}, failures {r['fail'] or 0}, errors thrown {r['exc']} [{time.time()-t0:.0f}s]", flush=True)
        r = await pg.evaluate("()=>{const Z=__Z;return {frames:Z.frames,simulatedHours:+(Z.frames*33.4/3.6e6).toFixed(2),checks:Z.checks,fail:Z.fail,examples:Z.examples,exc:Z.exc,actions:Z.acts,popupsAnswered:Z.popups,fullExamRuns:Z.autoRuns,stepFrames:Z.stepFrames,largestStepPerFrame:Object.fromEntries(Object.entries(Z.maxStep).map(([k,v])=>[k,+v.toFixed(1)])),clipPlays:Z.clipPlays,spoken:Z.spoken,frozenFrames:Z.frozenFrames||0,thumbnailsDrawn:Object.keys(Z.draws).filter(k=>k!='main').length,thumbnailDraws:Object.entries(Z.draws).filter(([k])=>k!='main').reduce((a,[,v])=>a+v,0),mainDraws:Z.draws.main}}")
        r['totalActions'] = sum(r['actions'].values())
        print('SESSION', json.dumps({'viewport': [w, h], 'sessions': n, **r}), flush=True)
        print('JUMPS',json.dumps(await pg.evaluate('(__Z.jumps||[]).slice(0,40)')));print('page errors:', errs[:3], 'console errors:', cons[:3]); await b.close()
asyncio.run(main())
