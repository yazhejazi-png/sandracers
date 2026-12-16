(function(){
"use strict";
/* Road Rhythm 4 (9 Dec 2026): version 3 with the Sand Cup's level of graphics, eight cars with «تمن», and a small playable lesson before the options.
   Road Rhythm 3 notes: The charts are the 2.1 charts (made from the songs' own notes; the chart tools are in the build folder):
   [time, lane, hold seconds] per level (3, 4 or 5 lanes). Songs with stems have two layers: the lead (what you play; it goes quiet
   when you miss) and the backing. New in 3: a real 3D road with «الزرقا», nitro, a song list, best results kept on the device,
   pause, gamepad, a quiet engine that follows the combo. No wind, desert or dust sound anywhere (the song layers were made again without it). */
var CHARTS=__CHARTS__;
var NAMES={"city-neon-120":["ليل المدينة","City Neon"],"souq-bounce-112":["السوق","Souq Bounce"],"night-108":["سهرة الليل","Night Drive"],
 "victory-116":["النصر","Victory"],"warm-96":["دفا","Warm"],"race-140":["سباق","Race"],"chase-hard-150":["مطاردة","Chase"],"final-lap-160":["اللفة الأخيرة","Final Lap"],
 "calm-sea-72":["هدوء البحر","Calm Sea"],"campfire-80":["سهرة النار","Campfire"],"desert-dawn-84":["فجر الصحرا","Desert Dawn"],"mountain-taif-92":["جبال الطايف","Taif Mountain"],"sunset-drive-100":["غروب الطريق","Sunset Drive"],
 "corniche-slow-82":["كورنيش على مهل","Corniche Slow"],"last-light-74":["آخر ضي","Last Light"],"long-road-76":["الطريق الطويل","Long Road"],"rain-glass-70":["مطر على القزاز","Rain on Glass"],"tea-dash-68":["شاهي على الطبلون","Tea on the Dash"]};
var SONGS=Object.keys(CHARTS).map(function(id){var c=CHARTS[id];return {id:id,bpm:c.bpm,dur:c.dur,stems:c.stems,album:c.album||0,bar0:c.bar0,ar:(NAMES[id]||[id])[0],en:(NAMES[id]||[id,id])[1]}});
var AUD="__AUD__",SFX=__SFX__;
var BPM=120,BEAT=.5,DUR=50,OFF=0,SONG=SONGS[0];
__MAPS__
var LANECOL=["#73B2D5","#FDBF6A","#E9794A","#9bd68a","#c79bf0"];
var NL=3,MAP=MAPS[0],NIGHT=false,mapOrder=[],nightFlag=[];
/* level feel: exactly version 2.1's table (he has not tried 2.1 yet, so the difficulty is not touched) */
var LVL={3:{spd:.90,early:.26,late:.20,perf:.10,stray:0,tail:.45},
         4:{spd:1.0,early:.22,late:.17,perf:.09,stray:0,tail:.30},
         5:{spd:1.12,early:.18,late:.14,perf:.08,stray:1,tail:.20}};
var SPD=1,EARLY=.26,LATE=.2,PERFECT=.1,STRAY=0,TAIL=.45,LEADIN=2.4,ROAD=38,FAR=108,NITRO_T=8;
var $=function(id){return document.getElementById(id)};
var cv=$("c"),world=window.RRWorld(cv,MAPS,LANECOL);
function rng(s){return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function makeNotes(){
  var rows=(CHARTS[SONG.id].levels[NL])||[],out=[];
  rows.forEach(function(r){out.push({t:r[0],l:r[1],d:r[2],done:0,held:0,hT:0,hEnd:0,gone:0})});
  return out;
}

/* ---- state ---- */
var store={get:function(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
var off=0;try{off=parseInt(localStorage.getItem("sr-rhythm-off")||"0",10)||0}catch(e){}
var muted=false;try{muted=localStorage.getItem("sr-music")==="off"}catch(e){}
var BEST=store.get("sr-rr4-best",null)||store.get("sr-rr3-best",{}),MODE="all";
/* the cars: the same eight bodies and safe names as the other Sand Racers games; «تمن» is the short black hatch */
var CARS=[["zarqa","الزرقا","Al-Zarqa"],["tamn","تمن","Tamn"],["habtain","حبتين","Habtain"],["sawda","السودا","Al-Sawda"],["habba","حبة ونص","Habba w Nus"],["jeep","الجيب","The 4x4"],["banafsaji","البنفسجية","The Purple"],["burtuqali","البرتقالية","The Orange"]]
  .filter(function(c){return world.cars.indexOf(c[0])>=0});
var CI=Math.max(0,CARS.map(function(c){return c[0]}).indexOf(store.get("sr-rr4-car","zarqa")));
function paintCar(){var c=CARS[CI],n=$("carN");n.textContent=c[1];var s=document.createElement("small");s.textContent=c[2];n.appendChild(s);world.setCar(c[0])}
function carStep(d){CI=(CI+d+CARS.length)%CARS.length;store.set("sr-rr4-car",CARS[CI][0]);paintCar()}
var S={pr:[0,0,0,0,0],down:[0,0,0,0,0],hold:[null,null,null,null,null],run:0,loading:0,paused:0,audio:0,noSound:0,notes:[],lane:1,score:0,sf:0,combo:0,best:0,perf:0,good:0,miss:0,holds:0,
  clock0:0,t0:0,lat:0,stall:0,nitro:0,nEnd:-9,nUsed:0,tFreeze:0,home:1,tut:null,tT:0};
var order=[],si=0,TOT={notes:0,perf:0,good:0},b0=null,nextTimer=0;
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x}return a}

/* ---- sound: Web Audio, two layers per song, plus the car (his real M2 recordings) ---- */
var AC=null,master=null,leadG=null,backG=null,srcs=[],BUF={},CUR=null,FXB={},eng=null;
function ac(){
  if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=muted?0:1;master.connect(AC.destination);loadSfx()}catch(e){AC=null}}
  if(AC&&AC.state==="suspended"&&!S.paused)AC.resume();return AC;
}
function loadSfx(){Object.keys(SFX).forEach(function(k){try{var bin=atob(SFX[k]),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  AC.decodeAudioData(u.buffer,function(b){FXB[k]=b},function(){})}catch(e){}})}
function one(k,v,rate,when){if(!AC||!FXB[k])return;try{var x=AC.createBufferSource(),g=AC.createGain();x.buffer=FXB[k];if(rate)x.playbackRate.value=rate;g.gain.value=v;x.connect(g);g.connect(master);x.start(AC.currentTime+(when||0))}catch(e){}}
function engine(q,on){ /* the engine follows the speed (here: the combo): quiet when slow, louder and higher as it climbs, full only on nitro */
  if(!AC||!FXB.m2loop)return;
  if(!eng){var s=AC.createBufferSource(),g=AC.createGain();g.gain.value=0;s.buffer=FXB.m2loop;s.loop=true;s.connect(g);g.connect(master);s.start();eng={s:s,g:g}}
  var t=AC.currentTime,k=Math.pow(q,1.5);eng.s.playbackRate.setTargetAtTime(.62+.78*q,t,.12);eng.g.gain.setTargetAtTime(on?.03+.10*k:0,t,.1);
}
function urls(s){return s.stems?[AUD+"stems/"+s.id+"-lead-8D.mp3",AUD+"stems/"+s.id+"-back-8D.mp3"]:[AUD+"mood-"+s.id+"-8D.mp3"]}
function load(s){
  if(!AC)return Promise.reject(new Error("no audio"));
  if(BUF[s.id])return BUF[s.id];
  var p=Promise.all(urls(s).map(function(u){
    return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r.arrayBuffer()})
      .then(function(b){return new Promise(function(res,rej){AC.decodeAudioData(b,res,rej)})});
  }));
  BUF[s.id]=p;p.catch(function(){delete BUF[s.id]});return p;
}
function stopAudio(){srcs.forEach(function(s){try{s.stop()}catch(e){}});srcs=[];leadG=backG=null}
function play(bufs,songT){ /* songT: where the song is right now (below zero = still rolling in) */
  stopAudio();var c=AC.currentTime,t0=c-songT,late=t0<=c+.02;
  leadG=AC.createGain();leadG.gain.value=1;leadG.connect(master);
  backG=AC.createGain();backG.gain.value=1;backG.connect(master);
  bufs.forEach(function(b,i){var s=AC.createBufferSource();s.buffer=b;s.connect(i===0?leadG:backG);
    if(late)s.start(c+.06,Math.min(Math.max(0,songT+.06),Math.max(0,b.duration-.05)));else s.start(t0);srcs.push(s)});
  S.t0=t0;S.audio=1;S.noSound=0;S.stall=0;
}
function rejoin(){ /* the sound engine came back while the game ran on the clock: pick the song up where the game is */
  if(!CUR||!AC||AC.state!=="running"||!S.run||S.audio||S.paused)return;
  var tt=now();if(tt>DUR-1.5)return;S.lat=outLat();
  try{play(CUR,tt+S.lat-off/1000)}catch(e){S.audio=0;S.noSound=1}
}
function outLat(){var l=AC?(AC.outputLatency||AC.baseLatency||0):0;return l>0&&l<.3?l:0}
function now(){ /* song time in seconds; starts below zero while the first notes roll in */
  if(S.paused)return S.tFreeze;
  if(S.tut)return S.tT;
  if(S.audio&&AC)return AC.currentTime-S.t0-S.lat+off/1000;
  return (performance.now()-S.clock0)/1000-LEADIN+off/1000;
}
function leadOn(){if(!leadG)return;var t=AC.currentTime;leadG.gain.cancelScheduledValues(t);leadG.gain.setTargetAtTime(1,t,.01)}
function leadOff(){
  if(!leadG)return;var t=AC.currentTime;leadG.gain.cancelScheduledValues(t);
  if(SONG.stems)leadG.gain.setTargetAtTime(.08,t,.02);
  else{leadG.gain.setTargetAtTime(.3,t,.02);leadG.gain.setTargetAtTime(1,t+.45,.08)}
  buzz();
}
var SIL=null;
function mediaChannel(on){
  try{if(navigator.audioSession)navigator.audioSession.type=on?"playback":"auto"}catch(e){}
  try{
    if(!on){if(SIL)SIL.pause();return}
    if(!SIL){var n=4000,b=new Uint8Array(44+n),v=new DataView(b.buffer),i,str="";
      [0x52494646,0,0x57415645,0x666d7420].forEach(function(x,k){v.setUint32(k*4,x)});v.setUint32(4,36+n,true);
      v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);
      v.setUint32(36,0x64617461);v.setUint32(40,n,true);for(i=44;i<b.length;i++)b[i]=128;
      for(i=0;i<b.length;i++)str+=String.fromCharCode(b[i]);
      SIL=new Audio("data:audio/wav;base64,"+btoa(str));SIL.loop=true;SIL.preload="auto";SIL.setAttribute("playsinline","");SIL.setAttribute("x-webkit-airplay","deny");
      try{SIL.disableRemotePlayback=true}catch(e){}}
    var p=SIL.play();if(p&&p.catch)p.catch(function(){});
  }catch(e){}
}
function buzz(){ /* a soft dead-string thud for a miss (a tone, never a hiss) */
  if(!AC)return;try{var t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type="triangle";o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(70,t+.09);
    g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.0001,t+.11);o.connect(g);g.connect(master);o.start(t);o.stop(t+.13)}catch(e){}
}

/* ---- screens ---- */
var SCR=["start","songs","pausev","end","tutEnd"];
function show(id){SCR.forEach(function(k){$(k).hidden=k!==id});var kn=!!store.get("sr-rr4-tut",0);$("first").hidden=kn;$("opts").hidden=!kn;$("tut").hidden=$("tutSkip").hidden=!(S.tut&&!id);$("hud").classList.toggle("tutm",!!S.tut);if(!S.tut||id)$("tutNow").hidden=true;$("hud").hidden=!!S.home;$("pause").hidden=!(S.run||S.loading)||S.paused}
function goHome(){clearTimeout(nextTimer);S.tut=null;S.run=0;S.loading=0;S.paused=0;S.home=1;stopAudio();CUR=null;if(AC&&AC.state==="suspended")AC.resume();mediaChannel(false);
  world.setStage(MAPS[0],false,3,ROAD);show("start")}
function starsTxt(n){return "★".repeat(n)+"☆".repeat(3-n)}
function bestOf(id){return (BEST[id]&&BEST[id][NL])||null}
function openSongs(){
  var box=$("list");box.textContent="";
  SONGS.forEach(function(s){var b=document.createElement("button"),bs=bestOf(s.id);b.type="button";b.setAttribute("data-id",s.id);
    b.appendChild(document.createTextNode(s.ar));
    if(s.album){var em=document.createElement("em");em.textContent="الألبوم";b.appendChild(em)}
    var sm=document.createElement("small");sm.textContent=s.en+" · "+Math.round(s.bpm)+" BPM";b.appendChild(sm);
    var st=document.createElement("i");st.textContent=bs?starsTxt(bs.st)+"  "+bs.s:"☆☆☆";b.appendChild(st);
    b.onclick=function(){startRun([s])};box.appendChild(b)});
  show("songs");
}

/* ---- a run: every song once in random order (or the one song picked), day map then night map ---- */
function startRun(list){
  S.tut=null;ac();mediaChannel(true);order=list.length>1?shuffle(list):list.slice();mapOrder=shuffle(MAPS);nightFlag=order.map(function(_,i){return list.length>1?i%2===1:Math.random()<.5});si=0;
  S.score=0;S.sf=0;S.best=0;S.perf=S.good=S.miss=S.holds=0;S.nitro=0;S.nEnd=-9;S.nUsed=0;TOT={notes:0,perf:0,good:0};S.home=0;
  beginStage();
}
S.testStart=function(nl,id){NL=nl;var s=SONGS.filter(function(x){return x.id===id})[0];startRun([s||SONGS[0]].concat(SONGS.filter(function(x){return x.id!==id}).slice(0,1)));order=[order[0]===s?order[0]:order[1],order[0]===s?order[1]:order[0]];beginStage()};
function beginStage(){
  clearTimeout(nextTimer);stopAudio();CUR=null;S.paused=0;if(AC&&AC.state==="suspended")AC.resume();
  MAP=mapOrder[si%mapOrder.length];NIGHT=nightFlag[si];
  SONG=order[si];BPM=SONG.bpm;BEAT=60/BPM;OFF=SONG.bar0;DUR=SONG.dur-.4;
  var L=LVL[NL];SPD=L.spd;EARLY=L.early;LATE=L.late;PERFECT=L.perf;STRAY=L.stray;TAIL=L.tail;
  world.setStage(MAP,NIGHT,NL,ROAD*SPD);buildPads();
  S.notes=makeNotes();S.lane=Math.floor((NL-1)/2);S.combo=0;S.hold=[null,null,null,null,null];S.down=[0,0,0,0,0];
  S.run=0;S.audio=0;S.noSound=0;S.stall=0;S.loading=1;S.clock0=performance.now();S.nEnd=-9;
  b0={perf:S.perf,good:S.good,miss:S.miss,holds:S.holds,sf:S.sf,best:S.best,nitro:S.nitro};
  var lab=$("label");lab.textContent="المرحلة "+(si+1)+" من "+order.length+" · "+SONG.ar+" · "+MAP.ar+(NIGHT?" بالليل":" بالنهار");
  var sm=document.createElement("small");sm.textContent="Stage "+(si+1)+" of "+order.length+" · "+SONG.en+" · "+MAP.en+(NIGHT?" · night":" · day");lab.appendChild(sm);
  show(null);hud(true);
  var my=si,song=SONG;
  load(song).then(function(bufs){
    if(my!==si||SONG!==song||!S.loading)return;
    S.loading=0;CUR=bufs;S.lat=outLat();play(bufs,-LEADIN);S.run=1;show(null);var nx=order[si+1];if(nx)load(nx);
  }).catch(function(){
    if(my!==si||SONG!==song)return;
    S.loading=0;S.audio=0;S.noSound=1;S.clock0=performance.now();S.run=1;show(null);   /* no sound file: play on the clock */
  });
}
function restartStage(){S.perf=b0.perf;S.good=b0.good;S.miss=b0.miss;S.holds=b0.holds;S.sf=b0.sf;S.score=Math.floor(S.sf);S.best=b0.best;S.nitro=b0.nitro;beginStage()}
function stars(pct){return pct>.85?3:pct>.6?2:pct>.3?1:0}
function end(abandon){ /* the song is over: next song, or the final results */
  S.run=0;S.loading=0;stopAudio();CUR=null;S.hold=[null,null,null,null,null];S.nEnd=-9;
  var n=S.notes.length,p=S.perf-b0.perf,gd=S.good-b0.good,acc=n?(p+gd*.6)/n:0,stp=stars(acc),sc=Math.floor(S.sf-b0.sf);
  TOT.notes+=n;TOT.perf+=p;TOT.good+=gd;delete BUF[SONG.id];
  if(!abandon){var o=BEST[SONG.id]||(BEST[SONG.id]={}),was=o[NL];if(!was||sc>was.s)o[NL]={s:sc,st:Math.max(stp,was?was.st:0)};else if(stp>was.st)was.st=stp;store.set("sr-rr4-best",BEST)}
  var last=abandon||si>=order.length-1;
  if(last)mediaChannel(false);
  if(!last){
    $("endT").textContent="خلصت المرحلة "+(si+1);$("endH").textContent="STAGE "+(si+1)+" DONE";
    $("stars").textContent=starsTxt(stp);$("stScore").textContent=sc;$("stAcc").textContent=Math.round(acc*100)+"%";$("stCombo").textContent=S.best;
    var nx=order[si+1],nm=mapOrder[(si+1)%mapOrder.length];
    $("endS").textContent="الأغنية الجاية: "+nx.ar+" · "+nm.ar+(nightFlag[si+1]?" بالليل":" بالنهار")+" · المرحلة "+(si+2)+" من "+order.length;
    $("endE").textContent="Next song: "+nx.en+" · "+nm.en+(nightFlag[si+1]?" (night)":" (day)")+" · Stage "+(si+2)+" of "+order.length;
    setBtn($("again"),"الجاية","NEXT");$("again").onclick=function(){si++;beginStage()};
    show("end");
    nextTimer=setTimeout(function(){si++;beginStage()},5000);
  }else{
    var ta=TOT.notes?(TOT.perf+TOT.good*.6)/TOT.notes:0,st=stars(ta);
    $("stars").textContent=starsTxt(st);$("stScore").textContent=S.score;$("stAcc").textContent=Math.round(ta*100)+"%";$("stCombo").textContent=S.best;
    $("endS").textContent="أصلي "+S.perf+" · حلو "+S.good+" · وأفا "+S.miss+" · نوتات طويلة "+S.holds+" · نيترو "+S.nUsed+" · "+(si+1)+(si?" مراحل":" مرحلة");
    $("endE").textContent="Perfect "+S.perf+" · Good "+S.good+" · Missed "+S.miss+" · Long notes "+S.holds+" · Nitro "+S.nUsed+" · "+(si+1)+(si?" stages":" stage");
    $("endT").textContent=abandon?"وقفت هنا":st>=3?"أسطورة الخط!":st>=1?"حلو!":"جرّب مرة تانية";$("endH").textContent=abandon?"STOPPED HERE":st>=3?"LEGEND OF THE ROAD":st>=1?"NICE":"TRY AGAIN";
    setBtn($("again"),"مرة تانية","AGAIN");var again=order.slice();$("again").onclick=function(){startRun(again)};
    show("end");if(!abandon){one("oud",.5);if(st>=3){one("exh",.3,1,.5);one("exh",.3,1.15,.75)}}
  }
}
function setBtn(b,ar,en){b.textContent=ar;var s=document.createElement("small");s.textContent=en;b.appendChild(s)}

/* ---- the lesson: a small game before the options. The road waits at the line until the player presses (so nobody can fail the first
   notes), then it runs free; then a long note; then the nitro. Each step repeats until it works. ---- */
var TUT=[
 {ar:"لمّا الحبّة توصل الخط، اضغط على مسارها",en:"When a note reaches the line, press its lane"},
 {ar:"حلو! دحين بدون وقوف: امسك الإيقاع",en:"Nice! Now without stopping: keep the beat"},
 {ar:"النوتة الطويلة: اضغط وخلّيك ضاغط لين يخلص الذيل",en:"The long note: press and keep holding to the end of the tail"},
 {ar:"الضربات الحلوة تعبّي النيترو. هو مليان دحين: ولّعه!",en:"Good hits fill the nitro. It is full now: fire it!"},
 {ar:"نقاطك دبل طول ما النيترو شغّال. كمّل!",en:"Double points while the nitro burns. Keep going!"}];
var RETRY={ar:"قريب! نعيدها مرة تانية",en:"Close! Once more"};
function tutNotes(rows,gap){var t0=(Math.ceil((S.tT+(gap||3))/BEAT))*BEAT;return rows.map(function(r){return {t:t0+r[0]*BEAT,l:r[1],d:(r[2]||0)*BEAT,fz:r[3]?1:0,done:0,held:0,hT:0,hEnd:0,gone:0}})}
function tutSay(m,k){$("tutA").textContent=m.ar;$("tutE").textContent=m.en;$("tutP").textContent="●".repeat(Math.min(4,k+1))+"○".repeat(Math.max(0,3-k))}
function tutStep(k,retry){
  var U=S.tut;U.step=k;U.h0=S.perf+S.good;U.wait=0;U.fired=0;S.hold=[null,null,null,null,null];
  if(k===0)S.notes=tutNotes([[0,1,0,1],[4,0,0,1],[8,2,0,1]]);
  else if(k===1)S.notes=tutNotes([[0,1],[2,0],[4,2],[6,1],[8,0],[10,2]]);
  else if(k===2)S.notes=tutNotes([[0,1,4,1]]);
  else if(k===3){S.notes=[];S.nitro=1;S.nEnd=-9}
  else if(k===4)S.notes=tutNotes([[0,1],[2,2],[4,0],[6,1]],2.2);
  tutSay(retry?{ar:RETRY.ar+" · "+TUT[k].ar,en:RETRY.en+" · "+TUT[k].en}:TUT[k],k);
}
function startTut(){
  clearTimeout(nextTimer);stopAudio();CUR=null;ac();mediaChannel(true);S.paused=0;if(AC&&AC.state==="suspended")AC.resume();
  NL=3;MAP=MAPS[0];NIGHT=false;SONG={id:"lesson",ar:"التعليم",en:"Lesson",stems:0};BPM=100;BEAT=.6;OFF=0;DUR=1e9;
  var L=LVL[3];SPD=L.spd;EARLY=.3;LATE=.24;PERFECT=L.perf;STRAY=0;TAIL=L.tail;
  world.setStage(MAP,false,3,ROAD*SPD);S.home=0;S.loading=0;S.audio=0;S.noSound=0;S.run=1;S.tut={step:0};S.tT=0;
  S.score=0;S.sf=0;S.best=0;S.combo=0;S.perf=S.good=S.miss=S.holds=0;S.nitro=0;S.nEnd=-9;S.nUsed=0;S.lane=1;S.down=[0,0,0,0,0];
  buildPads();var lab=$("label");lab.textContent="التعليم";var sm=document.createElement("small");sm.textContent="The lesson";lab.appendChild(sm);
  show(null);hud(true);tutStep(0);
}
function tutEnd(){store.set("sr-rr4-tut",1);S.tut=null;S.run=0;S.hold=[null,null,null,null,null];mediaChannel(false);one("oud",.45);show("tutEnd")}
function tutTick(dt){
  var U=S.tut,t=S.tT+dt,fr=null,i,n;
  for(i=0;i<S.notes.length;i++){n=S.notes[i];if(n.fz&&!n.done&&t>=n.t){t=n.t;fr=n;break}}
  S.tT=t;
  if(U.fr!==fr){U.fr=fr;var tn=$("tutNow");tn.hidden=!fr;padEls.forEach(function(b,k){b.classList.toggle("hint",!!fr&&k===fr.l)});
    if(fr){var e=world.edges(),w=(e.x1-e.x0)/NL;tn.style.left=(e.x0+(fr.l+.5)*w)+"px";tn.style.top=(e.y-cv.clientHeight*.1)+"px"}}
  if(U.wait>0){U.wait-=dt;if(U.wait<=0){if(U.next>4)tutEnd();else tutStep(U.next,U.retry)}return}
  if(U.step===3){if(nitroOn(t)){U.wait=.01;U.next=4;U.retry=0}return}
  if(!S.notes.length)return;
  var last=S.notes[S.notes.length-1];if(t<last.t+last.d+.7)return;
  for(i=0;i<S.notes.length;i++){n=S.notes[i];if(!n.done||(n.held===1))return}
  var hits=S.perf+S.good-U.h0,ok=U.step===1?hits>=4:U.step===2?last.held===3:U.step===4?hits>=2:true;
  U.retry=ok?0:1;U.next=ok?(U.step===2?3:U.step+1):U.step;U.wait=.5;
}
function pluck(l){ /* a soft plucked note per lane for the lesson (it has no song of its own) */
  if(!AC)return;try{var t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type="triangle";o.frequency.value=[196,246.94,293.66][l]||220;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.22,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.5);o.connect(g);g.connect(master);o.start(t);o.stop(t+.55)}catch(e){}
}

/* ---- pause ---- */
function pause(){if(!S.run||S.paused)return;for(var l=0;l<5;l++){if(S.hold[l])release(l);S.down[l]=0}
  S.tFreeze=now();S.pT=performance.now();S.paused=1;if(AC&&S.audio){try{AC.suspend()}catch(e){}}show("pausev")}
function resume(){if(!S.paused)return;if(!S.audio)S.clock0+=performance.now()-S.pT;S.paused=0;S.stall=0;if(AC){try{AC.resume()}catch(e){}}show(null)}

/* ---- input: one button per lane; hold it for a long note ---- */
var KEYSET="asdfg";
function nitroOn(t){return (t==null?now():t)<S.nEnd}
function mult(){return (1+Math.min(3,Math.floor(S.combo/10)))*(nitroOn()?2:1)}
function fill(v){if(nitroOn())return;S.nitro=Math.min(1,S.nitro+v)}
function fire(){ /* nitro: double points for a few seconds, flames, his real exhaust */
  if(!S.run||S.paused||S.nitro<1||nitroOn())return;var t=now();S.nEnd=t+NITRO_T;S.nitro=0;S.nUsed++;world.flames(true);
  one("exh",.34,1);one("exh",.3,1.12,.16);one("exh",.26,.94,.34);
}
function press(l){
  S.pr[l]=performance.now();S.down[l]=1;
  if(AC&&AC.state!=="running"&&!S.paused){try{AC.resume()}catch(e){}}
  if(!S.run||S.paused)return;
  S.lane=l;var t=now(),best=null;
  for(var i=0;i<S.notes.length;i++){var n=S.notes[i];if(n.l!==l||n.done)continue;var dt=t-n.t;
    if(dt>=-EARLY&&dt<=LATE&&(!best||Math.abs(dt)<Math.abs(t-best.t)))best=n;if(n.t-t>EARLY)break}
  if(best){
    var pf=Math.abs(t-best.t)<PERFECT;best.done=pf?1:2;if(pf)S.perf++;else S.good++;
    S.combo++;S.best=Math.max(S.best,S.combo);S.sf+=(pf?100:60)*mult();S.score=Math.floor(S.sf);fill(pf?1/26:1/52);
    leadOn();fx(l,pf?"perfect":"good");if(S.tut)pluck(l);
    if(best.d>0){best.held=1;best.hT=Math.max(t,best.t);S.hold[l]=best}
  }else{
    /* a press with no note: on Hard it costs the combo when a note is right there in another lane (wrong button) */
    var near=false;for(var j=0;j<S.notes.length;j++){var m=S.notes[j];if(!m.done&&Math.abs(t-m.t)<.22){near=true;break}if(m.t-t>.3)break}
    if(near&&STRAY){S.combo=0;leadOff();fx(l,"stray")}
  }
}
function release(l){
  S.down[l]=0;var n=S.hold[l];if(!n)return;S.hold[l]=null;var t=now();
  if(t<n.t+n.d-TAIL){n.held=2;n.hEnd=t}else{n.held=3;S.holds++;fill(1/20);fx(l,"hold")}
}
function tickHolds(t){
  for(var l=0;l<5;l++){var n=S.hold[l];if(!n)continue;
    var tt=Math.min(t,n.t+n.d);if(tt>n.hT){S.sf+=(tt-n.hT)*150*mult();S.score=Math.floor(S.sf);n.hT=tt}
    if(t>=n.t+n.d){n.held=3;S.hold[l]=null;S.holds++;fill(1/20);fx(l,"hold")}}
}
function judge(t){
  for(var i=0;i<S.notes.length;i++){var n=S.notes[i];if(n.t-t>1)break;
    if(!n.done&&t-n.t>LATE){n.done=3;n.gone=t;S.miss++;S.combo=0;fx(n.l,"miss");leadOff();world.miss()}}
}
function laneOfKey(k){var li=KEYSET.indexOf(String(k).toLowerCase());if(k==="ArrowLeft")li=0;else if(k==="ArrowRight")li=NL-1;else if(k==="ArrowDown"||k==="ArrowUp")li=Math.floor(NL/2);return (String(k).length===1||String(k).indexOf("Arrow")===0)?li:-1}
addEventListener("keydown",function(e){if(e.repeat)return;var k=e.key;
  if(k===" "||k==="Spacebar"){if(S.run){fire();e.preventDefault()}return}
  if(k==="Escape"||k==="p"||k==="P"){if(S.paused)resume();else pause();return}
  var li=laneOfKey(k);if(li>=0&&li<NL&&(S.run||S.loading)){press(li);e.preventDefault()}});
addEventListener("keyup",function(e){var li=laneOfKey(e.key);if(li>=0&&li<NL){release(li)}});
var PT={};
cv.addEventListener("pointerdown",function(e){if(S.home)return;var r=cv.getBoundingClientRect(),l=world.laneAt(e.clientX-r.left);PT[e.pointerId]=l;press(l);e.preventDefault()});
function ptUp(e){var l=PT[e.pointerId];if(l!=null){delete PT[e.pointerId];var still=false;for(var k in PT)if(PT[k]===l)still=true;if(!still)release(l)}}
cv.addEventListener("pointerup",ptUp);cv.addEventListener("pointercancel",ptUp);cv.addEventListener("pointerleave",ptUp);
/* gamepad (Retroid and friends): D-pad for the left lanes, face buttons for the right ones, a shoulder button for nitro, Start to pause */
var PADMAP={3:[[14,13],[15,12,2,3],[1,0]],4:[[14,13],[15,12],[2,3],[1,0]],5:[[14],[15,13,12],[2],[3,0],[1]]},PADLAB={3:["◀","▶","B"],4:["◀","▶","X","B"],5:["◀","▶","X","Y","B"]},padWas={},padOn=false;
function pollPad(){
  var gp=null,all=navigator.getGamepads?navigator.getGamepads():[];for(var i=0;i<all.length;i++)if(all[i]&&all[i].connected){gp=all[i];break}
  if(!gp){if(padOn){padOn=false;buildPads()}return}
  if(!padOn){padOn=true;buildPads()}
  var B=function(i){return gp.buttons[i]&&gp.buttons[i].pressed},m=PADMAP[NL];
  for(var l=0;l<NL;l++){var d=m[l].some(B),k="l"+l;if(d&&!padWas[k])press(l);else if(!d&&padWas[k])release(l);padWas[k]=d}
  var nz=[4,5,6,7].some(B);if(nz&&!padWas.n)fire();padWas.n=nz;
  var st=B(9);if(st&&!padWas.s){if(S.paused)resume();else pause()}padWas.s=st;
}

/* ---- HUD ---- */
var padEls=[];
function buildPads(){
  var box=$("pads"),e=world.edges(),w=(e.x1-e.x0)/NL,lab=padOn?PADLAB[NL]:["A","S","D","F","G"];box.textContent="";padEls=[];
  for(var i=0;i<NL;i++){var b=document.createElement("b");b.className="en";b.textContent=lab[i];b.style.left=(e.x0+i*w+4)+"px";b.style.width=(w-8)+"px";b.style.borderColor=LANECOL[i];b.style.color=LANECOL[i];box.appendChild(b);padEls.push(b)}
}
function fx(l,kind){
  if(kind!=="stray")world.burst(l,kind==="hold"?"good":kind);
  var txt={perfect:"أصلي!",good:"حلو",miss:"وأفا",stray:"",hold:"كفو!"}[kind];if(!txt)return;
  var e=world.edges(),w=(e.x1-e.x0)/NL,el=document.createElement("i");el.textContent=txt;el.style.left=(e.x0+(l+.5)*w)+"px";el.style.top=(e.y-cv.clientHeight*.07)+"px";
  el.style.color=kind==="perfect"?"#FDBF6A":kind==="miss"?"#E9794A":"#F8EBD6";$("judge").appendChild(el);setTimeout(function(){el.remove()},620);
  if(kind!=="miss"&&S.combo>0&&S.combo%10===0){var c=$("combo");c.classList.add("pop");setTimeout(function(){c.classList.remove("pop")},140)}
}
var hudC={};
function setT(id,v){if(hudC[id]!==v){hudC[id]=v;$(id).textContent=v}}
function hud(reset,t){
  if(reset)hudC={};
  setT("score",String(S.score));
  var cb=S.combo>=3?"COMBO "+S.combo:"",m=mult();
  if(hudC.cb!==cb+m){hudC.cb=cb+m;var c=$("combo");c.textContent=cb;if(cb||m>1){var b=document.createElement("b");b.textContent="x"+m;c.appendChild(b)}}
  var pr=Math.min(1,Math.max(0,(t||0)/DUR));$("bar").firstElementChild.style.width=(pr*100).toFixed(1)+"%";
  var on=nitroOn(t),nz=$("nitro"),lv=on?Math.max(0,(S.nEnd-t)/NITRO_T):S.nitro;nz.firstElementChild.firstElementChild.style.height=(lv*100).toFixed(0)+"%";
  var cls=on?"on":S.nitro>=1?"ready":"";if(hudC.nz!==cls){hudC.nz=cls;nz.className=cls;$("flash").className=on?"on":""}
  var T=performance.now();for(var i=0;i<padEls.length;i++){var d=S.down[i]||T-S.pr[i]<120;if(padEls[i]._on!==d){padEls[i]._on=d;padEls[i].classList.toggle("on",!!d);padEls[i].style.background=d?LANECOL[i]:""}}
  var bn=$("banner"),msg=S.tut?null:S.loading?["لحظة، الأغنية بتتحمّل…","Loading the song…"]:(S.run&&t<-.25)?[SONG.ar,SONG.en+(S.noSound?" · no sound":"")]:(S.run&&!on&&S.nitro>=1&&(T%2400)<1500)?["النيترو جاهز! ولّعه","NITRO READY · SPACE / L1 / the blue button"]:null,key=msg?msg[0]:"";
  if(hudC.bn!==key){hudC.bn=key;bn.hidden=!msg;if(msg){bn.textContent=msg[0];var s=document.createElement("small");s.textContent=msg[1];bn.appendChild(s)}}
}

/* ---- the loop ---- */
var lastF=performance.now();
function frame(){
  requestAnimationFrame(frame);
  var T=performance.now(),dt=Math.min(.1,(T-lastF)/1000);lastF=T;pollPad();
  if(S.tut&&S.run&&!S.paused)tutTick(dt);
  var t=S.run?now():(S.loading?-LEADIN:0);
  if(S.run&&!S.paused){
    if(S.audio){S.lat+=(outLat()-S.lat)*.02;
      /* the sound engine is not running (blocked or interrupted): after a moment carry on silently on the clock, never freeze */
      if(AC.state!=="running"){if(!S.stall)S.stall=T;else if(T-S.stall>1500){stopAudio();S.audio=0;S.noSound=1;S.stall=0;S.clock0=T-(t+LEADIN-off/1000)*1000}}
      else S.stall=0}
    else if(CUR)rejoin();
    if(t>=DUR)return end();
    judge(t);tickHolds(t);
  }
  var vis=[];
  if(S.run){for(var i=0;i<S.notes.length;i++){var n=S.notes[i];if((n.t-t)*ROAD*SPD>FAR)break;if(n.t+n.d-t<-.5&&!(n.done===3&&t-n.gone<.4))continue;vis.push(n)}}
  var on=S.run&&nitroOn(t),q=on?1:.22+.6*Math.min(1,S.combo/40);
  engine(q,S.run&&!S.paused);
  world.tick({t:t,dt:dt,beat:S.home?0:BEAT,off:OFF,lane:S.home?1:S.lane,down:S.down,hold:S.hold,notes:vis,nitro:on,idle:S.home,paused:S.paused});
  if(!S.home)hud(false,t);
}

/* ---- buttons ---- */
Array.prototype.forEach.call(document.querySelectorAll(".lv .go[data-n]"),function(b){b.onclick=function(){NL=+b.getAttribute("data-n");ac();if(MODE==="one")openSongs();else startRun(SONGS)}});
$("mAll").onclick=function(){MODE="all";$("mAll").classList.add("sel");$("mOne").classList.remove("sel")};
$("mOne").onclick=function(){MODE="one";$("mOne").classList.add("sel");$("mAll").classList.remove("sel")};
$("sBack").onclick=function(){show("start")};$("sAll").onclick=function(){startRun(SONGS)};
$("pRes").onclick=resume;$("pAgain").onclick=function(){if(S.tut)startTut();else restartStage()};
$("carP").onclick=function(){carStep(-1)};$("carX").onclick=function(){carStep(1)};
$("tGo").onclick=startTut;$("tAgain").onclick=startTut;$("tutSkip").onclick=function(ev){ev.stopPropagation();store.set("sr-rr4-tut",1);goHome()};
$("tSkip0").onclick=function(){store.set("sr-rr4-tut",1);show("start")};$("tDone").onclick=goHome;$("pHome").onclick=goHome;$("eHome").onclick=goHome;
$("pause").onclick=function(e){e.stopPropagation();pause()};$("nitroB").addEventListener("pointerdown",function(e){e.stopPropagation();e.preventDefault();fire()});
function paintOff(){$("offV").textContent=off+" ms"}
$("offM").onclick=function(){off-=20;sv()};$("offP").onclick=function(){off+=20;sv()};
function sv(){try{localStorage.setItem("sr-rhythm-off",String(off))}catch(e){}paintOff()}paintOff();
var mb=$("mute");
function paintM(){mb.textContent=muted?"♪̸":"♪"}paintM();
mb.onclick=function(e){e.stopPropagation();muted=!muted;try{localStorage.setItem("sr-music",muted?"off":"on")}catch(x){}
  paintM();if(master)master.gain.setTargetAtTime(muted?0:1,AC.currentTime,.02)};
document.addEventListener("visibilitychange",function(){if(document.hidden&&S.run)pause()});
function onSize(){world.resize();if(!S.home)buildPads()}
addEventListener("resize",onSize);

S.now=now;S.press=press;S.release=release;S.fire=fire;S.pause=pause;S.resume=resume;S.SONGS=SONGS;S.MAPS=MAPS;
Object.defineProperty(S,"feelq",{get:function(){return {spd:SPD,early:EARLY,late:LATE,perf:PERFECT,stray:STRAY,tail:TAIL}}});
Object.defineProperty(S,"leadq",{get:function(){return leadG?leadG.gain.value:-1}});
Object.defineProperty(S,"stageq",{get:function(){return {si:si,n:order.length,id:SONG.id,night:NIGHT,map:MAP.en,nl:NL}}});
Object.defineProperty(S,"sfxq",{get:function(){return Object.keys(FXB)}});
S.dbg=function(i,n,nl){MAP=MAPS[i];NIGHT=n;world.setStage(MAP,n,nl||NL,ROAD)};
window.srRhythm=S;
S.startTut=startTut;S.carStep=carStep;Object.defineProperty(S,"carq",{get:function(){return CARS[CI][0]}});
world.resize();world.setStage(MAPS[0],false,3,ROAD);paintCar();show("start");frame();
})();
