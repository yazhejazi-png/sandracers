// plays a whole song with the bot (nitro fired when ready), then follows the game to the next stage; pause and resume in the middle
const {chromium}=require('playwright');
const URL=process.env.URL||'http://localhost:8123/games/rhythm-3/index.html';
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:420,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const bad=[];p.on('requestfailed',r=>bad.push(r.url()));p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});
await p.goto(URL);await p.waitForTimeout(800);
const lv=+(process.argv[2]||5),song=process.argv[3]||'final-lap-160';
await p.click('.lv .go[data-n="'+lv+'"]');
await p.evaluate(([lv,song])=>window.srRhythm.testStart(lv,song),[lv,song]);
await p.evaluate(()=>{const S=window.srRhythm;window.__bot={press:0,rel:0,fired:0};const held={};
  setInterval(()=>{if(!S.run||S.paused)return;const t=S.now();if(S.nitro>=1){S.fire();window.__bot.fired++}
    for(const n of S.notes){if(n.t-t>0.05)break;if(!n.done&&t>=n.t-0.012&&t<n.t+0.1&&!n.__p){n.__p=1;S.press(n.l);window.__bot.press++;if(n.d>0)held[n.l]=n.t+n.d;else setTimeout(()=>S.release(n.l),60)}}
    for(const l in held){if(t>=held[l]-0.02){S.release(+l);delete held[l];window.__bot.rel++}}},3)});
const q=()=>p.evaluate(()=>{const S=window.srRhythm;return {run:S.run,paused:S.paused,t:+S.now().toFixed(2),audio:S.audio,score:S.score,combo:S.combo,perf:S.perf,good:S.good,miss:S.miss,holds:S.holds,nUsed:S.nUsed,nitro:+S.nitro.toFixed(2),st:S.stageq,end:!document.getElementById('end').hidden,endT:document.getElementById('endT').textContent,stars:document.getElementById('stars').textContent,acc:document.getElementById('stAcc').textContent}});
let paused=false,shotN=false,log=[];const t0=Date.now();let first=null;
while(Date.now()-t0<(+(process.env.SECS||120))*1000){await p.waitForTimeout(400);const s=await q();
  if(!first&&s.run)first=s.st.id;
  if(s.run&&s.t>8&&!paused){paused=true;await p.click('#pause');await p.waitForTimeout(1500);const a=await q();await p.screenshot({path:'f_pause.png'});await p.waitForTimeout(700);const b2=await q();log.push(['pause',a.paused,a.t,b2.t]);await p.click('#pRes');await p.waitForTimeout(600);const c=await q();log.push(['resume',c.paused,c.t,c.audio])}
  if(s.run&&s.nUsed>0&&!shotN){shotN=true;await p.waitForTimeout(700);await p.screenshot({path:'f_nitro.png'});log.push(['nitro',s.t])}
  if(s.end){await p.screenshot({path:'f_end.png'});log.push(['end',s]);break}}
await p.waitForTimeout(6500);const s2=await q();log.push(['after',s2.st,s2.run,s2.t]);
await p.evaluate(()=>window.srRhythm.pause());await p.waitForTimeout(300);await p.click('#pHome');await p.waitForTimeout(600);await p.click('#mOne');await p.click('.lv .go[data-n="'+lv+'"]');await p.waitForTimeout(500);await p.screenshot({path:'f_songs.png'});
const best=await p.evaluate(()=>localStorage.getItem('sr-rr3-best'));
console.log(JSON.stringify(log),'\nbest',best,'\nerrs',errs.slice(0,6),bad.slice(0,6));await b.close()})();
