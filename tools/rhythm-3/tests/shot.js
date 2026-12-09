const {chromium}=require('playwright');
const URL=process.env.URL||'http://localhost:8123/games/rhythm-3/index.html';
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const vw=+(process.env.VW||420),vh=+(process.env.VH||800);
const p=await b.newPage({viewport:{width:vw,height:vh}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const reqs=[];p.on('request',r=>reqs.push(r.url()));
await p.goto(URL);await p.waitForTimeout(1500);await p.screenshot({path:'s_home.png'});
const lv=+(process.argv[2]||4),song=process.argv[3]||'city-neon-120',map=process.argv[4];
await p.click('.lv .go[data-n="'+lv+'"]');
await p.evaluate(([lv,song])=>window.srRhythm.testStart(lv,song),[lv,song]);
if(map!=null)await p.evaluate(([m,lv,n])=>window.srRhythm.dbg(+m,!!+n,lv),[map,lv,process.argv[5]||0]);
await p.evaluate(()=>{const S=window.srRhythm;window.__bot={press:0,rel:0};const held={};
  setInterval(()=>{if(!S.run||S.paused)return;const t=S.now();if(S.nitro>=1)S.fire();
    for(const n of S.notes){if(n.t-t>0.05)break;if(!n.done&&t>=n.t-0.012&&t<n.t+0.1&&!n.__p){n.__p=1;S.press(n.l);window.__bot.press++;if(n.d>0)held[n.l]=n.t+n.d;else setTimeout(()=>S.release(n.l),60)}}
    for(const l in held){if(t>=held[l]-0.02){S.release(+l);delete held[l];window.__bot.rel++}}},3)});
const secs=+(process.env.SECS||14);const t0=Date.now();let k=0;
while(Date.now()-t0<secs*1000){await p.waitForTimeout(500);
  const st=await p.evaluate(()=>{const S=window.srRhythm;return {run:S.run,t:S.now()}});
  if(st.run&&st.t>3+k*4&&k<3){await p.screenshot({path:'s_play'+k+'.png'});k++}}
const r=await p.evaluate(()=>{const S=window.srRhythm;const t=S.now();const past=S.notes.filter(n=>n.t<t-0.2);
  return {t:+t.toFixed(1),audio:S.audio,noSound:S.noSound,notesPast:past.length,perf:S.perf,good:S.good,miss:S.miss,holds:S.holds,score:S.score,combo:S.combo,nUsed:S.nUsed,sfx:S.sfxq,st:S.stageq,bot:window.__bot}});
console.log(JSON.stringify(r),errs.slice(0,6),'requests',reqs.filter(u=>!u.includes('localhost')).slice(0,5));await b.close()})();
