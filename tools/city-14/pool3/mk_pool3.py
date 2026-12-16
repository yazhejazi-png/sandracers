#!/usr/bin/env python3
"""Build «بلياردو الرمل ٤ · Sand Billiards 4» (pool3/index.html) from Sand Billiards 2 (src/pool/index.html).

   The game is the same one (rules, physics, computer player, lesson, sounds). What changes is the picture: the table now
   stands in real 3D in the same desert world as Sand Cup (its world builder, wrapped as window.SRW) and the balls are the
   shared car kit's cars (window.TrackCars). pool3d.js holds the scene; this script splices it in and swaps the drawing and
   the finger-to-table mapping. When WebGL is missing or fails, the page falls back to the 2D table it had.

   Usage: python3 pool3/mk_pool3.py      (writes pool3/index.html, one file that asks the web for nothing)"""
import base64, os, re, sys

B = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'


def rd(p): return open(B + p, encoding='utf-8').read()
def b64f(p): return base64.b64encode(open(B + p, 'rb').read()).decode()


def once(s, old, new, what):
    assert s.count(old) == 1, '%s: found %d times' % (what, s.count(old))
    return s.replace(old, new)


html = rd('src/pool/index.html')

# ---------------------------------------------------------------- head: name, fonts, the 3D canvas
html = once(html, '<title>بلياردو الرمل · Sand Billiards</title>', '<title>بلياردو الرمل ٤ · Sand Billiards 4</title>', 'title')
SEARCH = ('Sand Billiards 4 is a 3D 9-ball pool game where real-size cars are the balls: they roll on a giant road-brown table that '
          'stands in a desert with palms, a ring road and a city behind. Starts with a small playable lesson, then play against the '
          'computer, two players or practice. Arabic first with English under it, dune sky-blue, peach and orange colours. '
          'Also known as billiards, pool, snooker, 9-ball.')
assert len(SEARCH) < 600 and '"' not in SEARCH
html = re.sub(r'<meta name="claude:search" content="[^"]*">', lambda m: '<meta name="claude:search" content="%s">' % SEARCH, html, count=1)
assert SEARCH in html
html = once(html, '<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;700;900&display=swap" rel="stylesheet">\n', '', 'web font')

F = 'src/rhythm/tools/rhythm-5/fonts/'
FONTS = ('@font-face{font-family:"SR Line";font-style:normal;font-weight:700;font-display:block;src:url(data:font/woff2;base64,%s) format("woff2")}\n'
         '@font-face{font-family:"Tajawal";font-style:normal;font-weight:700;font-display:swap;src:url(data:font/woff2;base64,%s) format("woff2");unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFC}\n'
         % (b64f('fonts/srline.woff2'), b64f(F + 'tajawal-ar.woff2')))
html = once(html, 'font-family:Cairo,Tahoma,"Segoe UI",sans-serif;', 'font-family:Tajawal,system-ui,"Noto Sans Arabic","Segoe UI",Tahoma,sans-serif;', 'body font')
n = html.count('Cairo')
html = html.replace('Cairo', 'Tajawal,system-ui,sans-serif')
assert n >= 8, n
CSS3 = """
/* version 3: the 3D picture fills the window behind the bars */
#gl{position:fixed;inset:0;width:100%;height:100%;display:block}
body.d3 #bg{display:none}
body.d3 #top{background:linear-gradient(#26150de8,#26150da6)}
body.d3 #bar{background:linear-gradient(#26150da6,#26150de8)}
body.d3 .ov{background:linear-gradient(#26150d4d,#26150db3)}
body.d3 .card{background:linear-gradient(#3a2418f2,#26150df2)}
.card h2{font-family:"SR Line",system-ui,sans-serif;letter-spacing:.03em}
.lineup .note{grid-column:1/-1;justify-content:center;background:none;font-size:11px;opacity:.92;text-align:center}
.lineup .note span{display:block}
@media (max-width:420px){.lineup{grid-template-columns:repeat(2,1fr)}.card{padding:12px 10px}.card h1{font-size:24px}}
/* a short wide screen (the Fold's cover held sideways): the lesson card stands beside the table instead of taking its height */
@media (max-height:470px) and (orientation:landscape){
 body.d3 #lesson{position:fixed;z-index:6;right:max(8px,env(safe-area-inset-right));left:auto;top:50%;transform:translateY(-50%);width:min(36vw,310px);max-height:calc(100vh - 132px);overflow:auto;margin:0;padding:7px 10px}
 body.d3 #lesson b{font-size:13px}body.d3 #lesson small{font-size:11px}
 .card{padding:10px 14px}.arch{display:none}
}
"""
html = once(html, '<style>\n:root{', '<style>\n' + FONTS + ':root{', 'style start')
i = html.index('</style>')
html = html[:i] + CSS3 + html[i:]
html = once(html, '<div id="bg"></div>\n', '<div id="bg"></div>\n<canvas id="gl"></canvas>\n', 'gl canvas')
html = once(html, '<h1>بلياردو الرمل</h1><h2>Sand Billiards · 9-Ball with the cars</h2>', '<h1>بلياردو الرمل ٤</h1><h2>SAND BILLIARDS 4 · 9-BALL WITH THE CARS</h2>', 'menu title')

# ---------------------------------------------------------------- the words: Hijazi, and no long dashes
for old, new in (('جولة ثانية', 'جولة تانية'), ('دور الثاني', 'دور التاني'), ('الحين دخّل', 'دحين دخّل'), ('لاعبين اثنين', 'لاعبين اتنين'),
                 ("'حطّ البيضا وين تبي'", "'حطّ البيضا فين ما تبغى'"),
                 ('وخلّ الزر «ضرب».', 'وبعدين اضغط «ضرب».')):
    assert html.count(old) == 1, old
    html = html.replace(old, new)
assert html.count('الخصم يحطّها وين يبي') == 2
html = html.replace('الخصم يحطّها وين يبي', 'الخصم يحطّها فين ما يبغى')
html = html.replace('مرة ثانية', 'مرة تانية').replace(' — ', ' · ').replace("'—'", "'-'")
for bad in ('ثاني', '—', 'يبي', 'تبي', 'الحين', 'وين ', 'اثنين'):
    assert bad not in html, bad

# ---------------------------------------------------------------- the engine: three.js, the car kit, Sand Cup's world builder
three, kit = rd('src/cup/three_inl.js'), rd('src/cup/carkit_inl.js')
cupjs = rd('src/cup/game.js')
world = cupjs[cupjs.index("'use strict';"):cupjs.index('/* Part 3:')]
world = once(world, "c.fillText('كأس الرمل   ·   SAND CUP', 512, 66);",
             "{ const tx = 'SAND BILLIARDS   ·   بلياردو الرمل', tw = c.measureText(tx).width; if (tw > 950) c.font = '700 ' + Math.floor(60 * 950 / tw) + 'px \"SR Line\",\"Segoe UI\",Tahoma,sans-serif'; c.fillText(tx, 512, 66); }", 'gate banner')
world = once(world, "half(cutL ? 766 : 258, 'الطريق الرئيسي', 'Main road', cutL ? 1 : -1, '#FBF3E6');", "half(cutL ? 766 : 258, 'طريق الطاولة', 'Table road', cutL ? 1 : -1, '#FBF3E6');", 'fork sign')
srw = ('/* Sand Cup\'s world builder (sky, sun, clouds, sand, road, palms, rocks, tents, city), kept as it is and wrapped so its names stay inside */\n'
       'window.SRW=(function(){\n' + world +
       '\nreturn {buildTrack:buildTrack,buildGround:buildGround,makeWorld:makeWorld,makeEnv:makeEnv,cnv:cnv,tex:tex,col:col,rng:rng,sstep:sstep,clamp:clamp,lerp:lerp,TAU:TAU,DOOR_96:DOOR_96};\n})();')
p3 = rd('pool3/pool3d.js')
for name, js in (('three', three), ('kit', kit), ('world', srw), ('pool3d', p3)):
    assert '</script' not in js.lower(), name
html = once(html, '<script>\n"use strict";\n/* ============ constants ============ */',
            '<script>%s</script>\n<script>%s</script>\n<script>\n%s\n</script>\n<script>\n"use strict";\n/* ============ constants ============ */' % (three, kit, srw), 'engine scripts')

# ---------------------------------------------------------------- the game script: draw in 3D, map the finger to the 3D table
html = once(html, "const cv=$('#cv'),ctx=cv.getContext('2d');",
            "const cv=$('#cv'),ctx=cv.getContext('2d'),glc=$('#gl');\n"
            "/* 3D needs WebGL and the three scripts above; without them the game keeps its 2D table */\n"
            "const USE3D=(()=>{try{if(!(window.THREE&&window.SRW&&window.TrackCars))return false;const c=document.createElement('canvas');return !!(c.getContext('webgl')||c.getContext('experimental-webgl'))}catch(e){return false}})();", 'canvas')
html = once(html, '/* ============ rendering ============ */', p3 + '\n/* ============ rendering ============ */', 'scene')
html = once(html, 'function toTable(e){const r=cv.getBoundingClientRect();', 'function toTable(e){if(T3)return T3.toTable(e);const r=cv.getBoundingClientRect();', 'toTable')
html = once(html, 'function resize(){\n', 'function resize(){\n if(T3){T3.fit();return}\n', 'resize')
old_draw = """ // draw
 const d=VIEW.dpr;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
 ctx.setTransform(d*VIEW.s,0,0,d*VIEW.s,d*VIEW.tx,d*VIEW.ty);
 drawTable(ctx);
 drawPlaceHint(ctx);
 for(const b of G.balls){if(b.out&&(!b.fall||b.fall.t>=.3))continue;drawBall(ctx,b,now)}
 drawAim(ctx);
 requestAnimationFrame(frame);"""
new_draw = """ // draw
 if(T3){try{T3.render(now,dt)}catch(e){fail3d(e)}}
 if(!T3){
 const d=VIEW.dpr;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
 ctx.setTransform(d*VIEW.s,0,0,d*VIEW.s,d*VIEW.tx,d*VIEW.ty);
 drawTable(ctx);
 drawPlaceHint(ctx);
 for(const b of G.balls){if(b.out&&(!b.fall||b.fall.t>=.3))continue;drawBall(ctx,b,now)}
 drawAim(ctx);
 }
 requestAnimationFrame(frame);"""
html = once(html, old_draw, new_draw, 'draw')
old_boot = """resize();
if(!store.get('lesson',0)){startLesson()}else{openMenu()}
requestAnimationFrame(frame);
window.SBG=G;window.SBX={shoot,resolveShot,physics,CARS,lessonSetup,cpuPlan};"""
new_boot = """function fail3d(e){T3=null;try{console.warn('3D off: '+(e&&e.message||e))}catch(x){}glc.style.display='none';document.body.classList.remove('d3');resize()}
let booted=false;
function boot(){
 if(booted)return;booted=true;
 if(USE3D){try{init3d();document.body.classList.add('d3');
   glc.addEventListener('webglcontextlost',e=>{e.preventDefault();if(T3)fail3d('the phone took the 3D picture away')})}catch(e){fail3d(e)}}else glc.style.display='none';
 resize();
 if(!store.get('lesson',0)){startLesson()}else{openMenu()}
 last=performance.now();requestAnimationFrame(frame);
}
window.SBG=G;window.SBX={shoot,resolveShot,physics,CARS,lessonSetup,cpuPlan,use3d:USE3D,get t3(){return T3},get booted(){return booted}};
/* the gate's banner is written with the Sand Racers font, so wait for it (it is inside the page) but never for long */
if(USE3D){try{document.fonts.load('700 60px "SR Line"','SAND').then(boot,boot)}catch(e){}setTimeout(boot,1500)}else boot();"""
html = once(html, old_boot, new_boot, 'boot')

# the line-up shows the 3D cars; the cars whose own model is not in the kit yet are marked
html = once(html, "document.querySelectorAll('.gc').forEach(cn=>{const k=+cn.dataset.k,cc=cn.getContext('2d');garageDraw(cc,k)});",
            "document.querySelectorAll('.gc').forEach(cn=>{const k=+cn.dataset.k;if(!(T3&&T3.thumb(k,cn)))garageDraw(cn.getContext('2d'),k)});", 'thumbs')
html = once(html, """return '<div class="'+(c.ruf?'ruf':'')+'"><canvas""", """return '<div class="'+((T3?STANDIN[k]:c.ruf)?'ruf':'')+'"><canvas""", 'stand-in mark')
html = once(html, """<span>البيضا = تمن (لفّة السدو 1/8)<small>The cue car = Tamn GR Yaris, Sadu rally wrap</small></span></div>';""",
            """<span>البيضا = تمن (لفّة السدو 1/8)<small>The cue car = Tamn GR Yaris, Sadu rally wrap</small></span></div>'+
  (T3&&Object.keys(STANDIN).length?'<div class="note"><span>الإطار المنقّط = شكل مؤقت من طقم السيارات لين ينرسم موديلها<small>Dashed frame = a temporary body from the car kit until its own model is drawn</small></span></div>':'');""", 'stand-in note')

# ball in hand: the cue car waits over the head spot until the finger touches the table (a finger has no hover)
html = once(html, "'Tap the table to place the cue car');G.state='place'}", "'Tap the table to place the cue car');G.state='place';G.hover=null}", 'place hover')

# a little dust when a car is hit hard, and at the shot
html = once(html, "G.state='roll';G.drag=null;sfx('rev',power);", "G.state='roll';G.drag=null;sfx('rev',power);if(T3)T3.dust(c.x,c.y,power);", 'shot dust')
html = once(html, "c.vx+=imp*nx;c.vy+=imp*ny;sfx('hit',rv/1200);", "c.vx+=imp*nx;c.vy+=imp*ny;sfx('hit',rv/1200);if(T3&&rv>420)T3.dust((a.x+c.x)/2,(a.y+c.y)/2,rv/2200);", 'hit dust')

# ---------------------------------------------------------------- checks
body = re.sub(r'[A-Za-z0-9+/=]{300,}', '', html)
m = re.search(r'<[a-zA-Z][^<>]*\son[a-z]+\s*=\s*["\']', body)
assert not m, 'inline handler: ' + m.group(0)[-80:]
for m in re.finditer(r'''(?:src|href)\s*=\s*["']?\s*(https?:)?//|url\(\s*["']?\s*(https?:)?//|@import|fetch\(\s*["']https?:|importScripts''', body):
    raise AssertionError('points at the web: ' + body[max(0, m.start() - 60):m.end() + 60].replace('\n', ' '))
assert html.count('<meta charset="utf-8">') == 1
assert html.index('<meta name="claude:search"') == html.index('</title>') + len('</title>\n')

out = B + 'pool3/index.html'
open(out, 'w', encoding='utf-8').write(html)
print(out, len(html.encode('utf-8')), 'bytes')
