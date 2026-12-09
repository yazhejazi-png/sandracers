const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const vw=+(process.env.VW||420),vh=+(process.env.VH||800);
const p=await b.newPage({viewport:{width:vw,height:vh}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const reqs=[];p.on('request',r=>reqs.push(r.url()));
await p.goto('http://localhost:8124/index.html');await p.waitForTimeout(2500);await p.screenshot({path:'q_first.png'});
const mode=process.argv[2]||'tut';
if(mode==='tut'){
 await p.click('#tGo');
 // a human-like bot: presses 0.5 s after the road waits; holds; fires nitro
 await p.evaluate(()=>{const S=window.srRhythm;window.__log=[];let fzAt=0;const held={};
  setInterval(()=>{if(!S.run||!S.tut)return;const t=S.now(),U=S.tut;
   if(U.step===3&&S.nitro>=1){if(!fzAt)fzAt=performance.now();if(performance.now()-fzAt>1500){S.fire();fzAt=0}return}
   for(const n of S.notes){if(n.done||n.__p)continue;
     if(n.fz){if(t>=n.t-1e-6){if(!fzAt)fzAt=performance.now();if(performance.now()-fzAt>900){fzAt=0;n.__p=1;S.press(n.l);if(n.d>0)held[n.l]=n.t+n.d;else setTimeout(()=>S.release(n.l),80)}}break}
     if(t>=n.t-0.02&&t<n.t+0.15){n.__p=1;S.press(n.l);if(n.d>0)held[n.l]=n.t+n.d;else setTimeout(()=>S.release(n.l),80)}}
   for(const l in held){if(t>=held[l]+0.05){S.release(+l);delete held[l]}}},5)});
 let last=-1,shots=0;const t0=Date.now();
 while(Date.now()-t0<150000){await p.waitForTimeout(400);
  const st=await p.evaluate(()=>{const S=window.srRhythm;return {tut:S.tut?S.tut.step:-9,fr:S.tut&&S.tut.fr?1:0,t:S.now(),hold:S.hold.some(Boolean),nit:S.now()<S.nEnd,end:!document.getElementById('tutEnd').hidden}});
  if(st.end){await p.screenshot({path:'q_tutEnd.png'});break}
  if(st.tut!==last&&(st.fr||st.tut===1||st.tut>=3)){ if(st.tut===1||st.tut===4)await p.waitForTimeout(2600); if(st.tut===2){await p.waitForTimeout(1500)} await p.screenshot({path:'q_tut'+st.tut+'.png'});last=st.tut;console.log('step',st.tut,'t',st.t.toFixed(1))}
 }
 console.log(JSON.stringify(await p.evaluate(()=>{const S=window.srRhythm;return {perf:S.perf,good:S.good,miss:S.miss,holds:S.holds,nUsed:S.nUsed,known:localStorage.getItem('sr-rr4-tut')}})));
 await p.click('#tDone');await p.waitForTimeout(800);await p.click('#carX');await p.waitForTimeout(1500);await p.screenshot({path:'q_home_tamn.png'});
 console.log('car',await p.evaluate(()=>window.srRhythm.carq));
}else{
 await p.evaluate(()=>localStorage.setItem('sr-rr4-tut','1'));await p.reload();await p.waitForTimeout(2000);
 const car=process.argv[3]||'zarqa',lv=+(process.argv[4]||4),map=process.argv[5],night=process.argv[6]||0,song=process.argv[7]||'city-neon-120';
 for(let i=0;i<8;i++){if(await p.evaluate(()=>window.srRhythm.carq)===car)break;await p.click('#carX')}
 await p.waitForTimeout(1200);await p.screenshot({path:'q_home_'+car+'.png'});
 await p.click('.lv .go[data-n="'+lv+'"]');
 await p.evaluate(([lv,song])=>window.srRhythm.testStart(lv,song),[lv,song]);
 if(map!=null)await p.evaluate(([m,lv,n])=>window.srRhythm.dbg(+m,!!+n,lv),[map,lv,night]);
 await p.evaluate(()=>{const S=window.srRhythm;const held={};
  setInterval(()=>{if(!S.run||S.paused)return;const t=S.now();if(S.nitro>=1)S.fire();
    for(const n of S.notes){if(n.t-t>0.05)break;if(!n.done&&t>=n.t-0.012&&t<n.t+0.1&&!n.__p){n.__p=1;S.press(n.l);if(n.d>0)held[n.l]=n.t+n.d;else setTimeout(()=>S.release(n.l),60)}}
    for(const l in held){if(t>=held[l]-0.02){S.release(+l);delete held[l]}}},3)});
 const secs=+(process.env.SECS||12),tag=process.env.TAG||'play';const t0=Date.now();let k=0;
 while(Date.now()-t0<secs*1000){await p.waitForTimeout(500);const st=await p.evaluate(()=>{const S=window.srRhythm;return {run:S.run,t:S.now()}});
  if(st.run&&st.t>3+k*3&&k<2){await p.screenshot({path:'q_'+tag+k+'.png'});k++}}
 console.log(JSON.stringify(await p.evaluate(()=>{const S=window.srRhythm;return {t:+S.now().toFixed(1),audio:S.audio,perf:S.perf,good:S.good,miss:S.miss,score:S.score,st:S.stageq,car:S.carq,songs:S.SONGS.length}})));
}
console.log(errs.slice(0,6),'outside',reqs.filter(u=>!u.includes('localhost')).slice(0,5));await b.close()})();
