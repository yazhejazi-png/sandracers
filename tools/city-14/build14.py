#!/usr/bin/env python3
"""Build «مدينة ساند ريسرز ١٤ · Sand Racers City 14»: ONE html file that asks the web for nothing.

   City 14 = City 12 with the billiards in real 3D («بلياردو الرمل ٤»: pool3/index.html, made by pool3/mk_pool3.py from
   Sand Billiards 2 + pool3/pool3d.js). Everything else is as in City 12 (see build.py.txt in City 12's kit):

   The front door (hub13/) shows the city gate in real 3D with the same world builder and car kit as Sand Cup.
   Each game page is kept as it was made, with small changes: a little script first (sound comes from the city's page,
   saves fall back to memory, a way back to the city), its sound loader and a «المدينة · City» button. The pages sit
   inside the file as base64 text blocks (g:<key>), their sounds as base64 blocks (a:<path>).

   It also writes the HOSTED page (out14/web/): the same city as index.html with the games (g/*.html) and the sounds
   (snd/**) as files beside it, the offline file cut into parts (off/p*.txt) that the page's «حمّلها» button joins, checks
   and saves, and kit/ (these sources, so a later version can be built from the page alone).

   Usage: python3 pool3/mk_pool3.py && python3 build14.py [out.html]
   Needs: src/cup/index.html + game.js + three_inl.js + carkit_inl.js + a/*.mp3 (Sand Cup 3), src/rhythm/index_artifact.html
   + src/rhythm/audio/** (Road Rhythm 5), src/pool/index.html (Sand Billiards 2), fonts/srline.woff2,
   src/rhythm/tools/rhythm-5/fonts/*.woff2."""
import base64, glob, hashlib, os, re, sys

B = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = sys.argv[1] if len(sys.argv) > 1 else B + 'out14/SandRacersCity14_offline.html'
VERSION = os.environ.get('CITY_VERSION', '14.0')


def rd(p): return open(B + p, encoding='utf-8').read()
def b64f(p): return base64.b64encode(open(B + p, 'rb').read()).decode()
def b64s(s): return base64.b64encode(s.encode('utf-8')).decode()


def once(s, old, new, what):
    assert s.count(old) == 1, '%s: found %d times' % (what, s.count(old))
    return s.replace(old, new)


# ---------------------------------------------------------------- the little script every game gets first
PRELUDE = r"""<script>/* inside «مدينة ساند ريسرز»: sounds come from the city's page, saves fall back to memory, and there is a way back */
(function(){var P=window.parent,n=0,wait={};window.__SR_CITY=1;
try{var gp=navigator.getGamepads;if(gp){try{gp.call(navigator);}catch(e){navigator.getGamepads=function(){return[];};}}}catch(e){}
try{var t='__sr_t';localStorage.setItem(t,'1');localStorage.removeItem(t);}
catch(e){try{var mem;try{mem=P.__srMem||(P.__srMem={});}catch(x){mem={};}
var shim={getItem:function(k){return Object.prototype.hasOwnProperty.call(mem,k)?mem[k]:null},setItem:function(k,v){mem[k]=String(v)},removeItem:function(k){delete mem[k]},clear:function(){for(var k in mem)delete mem[k]},key:function(i){return Object.keys(mem)[i]||null}};
Object.defineProperty(window,'localStorage',{value:shim,configurable:true});}catch(e2){}}
window.__srAudio=function(path){return new Promise(function(ok,no){var id=++n;wait[id]=[ok,no];try{P.postMessage({sr:'audio',id:id,path:path},'*');}catch(e){delete wait[id];no(e);}});};
window.__srExit=function(){try{P.postMessage({sr:'exit'},'*');}catch(e){}};
document.addEventListener('click',function(e){var t=e.target;while(t&&t.nodeType===1){if(t.hasAttribute('data-srexit')){e.preventDefault();e.stopPropagation();window.__srExit();return;}t=t.parentNode;}},true);
window.addEventListener('message',function(e){var d=e.data;if(!d||d.sr!=='audio'||e.source!==P)return;var w=wait[d.id];if(!w)return;delete wait[d.id];if(d.err||!d.buf)w[1](new Error('audio'));else w[0](d.buf);});
})();</script>
<style>
button.srcity{position:absolute;top:max(8px,env(safe-area-inset-top));left:max(8px,env(safe-area-inset-left));z-index:60;display:flex;flex-direction:row;align-items:center;gap:6px;width:auto;height:auto;min-width:0;min-height:40px;margin:0;padding:4px 13px 4px 10px;background:rgba(41,28,19,.92);border:2px solid #FDBF6A;border-radius:99px;box-shadow:0 3px 0 #120b07;color:#FBF3E6;font:700 13.5px/1.1 system-ui,"Noto Sans Arabic","Segoe UI",Tahoma,sans-serif;direction:rtl;text-align:right;cursor:pointer;pointer-events:auto;touch-action:manipulation;text-shadow:none;letter-spacing:0}
button.srcity:active{transform:translateY(2px);box-shadow:0 1px 0 #120b07}
button.srcity svg{width:24px;height:22px;flex:none;display:block;filter:none;margin:0}
button.srcity span{display:block;color:#FBF3E6;font:inherit;letter-spacing:0;text-transform:none}
button.srcity small{display:block;font:800 10px/1.15 system-ui,sans-serif;letter-spacing:.12em;color:#FDBF6A;direction:ltr;text-align:right}
</style>"""

PILL = ('<button type="button" class="srcity"%s data-srexit aria-label="ارجع للمدينة · Back to the city">'
        '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M3 21V11a9 9 0 0 1 18 0v10z" fill="#73B2D5"/><circle cx="12" cy="12" r="3.6" fill="#FDBF6A"/>'
        '<path d="M3 21v-4q5-4 9-1.5t9-2.5v8z" fill="#D48741"/><path d="M3 21V11a9 9 0 0 1 18 0v10" fill="none" stroke="#FDBF6A" stroke-width="2.2"/></svg>'
        '<span>المدينة<small>CITY</small></span></button>')


def with_prelude(html, name):
    html = once(html, '<meta charset="utf-8">', '<meta charset="utf-8">\n' + PRELUDE, name + ' head')
    html = re.sub(r'<meta name="claude:[^>]*>\s*', '', html)
    return html


def no_inline_handlers(html, name):
    body = re.sub(r'[A-Za-z0-9+/=]{300,}', '', html)
    m = re.search(r'<[a-zA-Z][^<>]*\son[a-z]+\s*=\s*["\']', body)
    assert not m, '%s has an inline handler: %s' % (name, m.group(0)[-80:])


def no_web(html, name):
    """nothing in the page may point at the web (the three.js licence text and xmlns are words, not requests)"""
    body = re.sub(r'[A-Za-z0-9+/=]{300,}', '', html)
    for m in re.finditer(r'''(?:src|href)\s*=\s*["']?\s*(https?:)?//|url\(\s*["']?\s*(https?:)?//|@import|fetch\(\s*["']https?:|importScripts|XMLHttpRequest''', body):
        ctx = body[max(0, m.start() - 60):m.end() + 60].replace('\n', ' ')
        if 'XMLHttpRequest' in ctx and name in ('cup', 'rr', 'hub', 'pool'):   # three.js keeps a file loader that the games never call
            continue
        raise AssertionError('%s points at the web: %s' % (name, ctx))


# ---------------------------------------------------------------- Sand Cup 3
cup = rd('src/cup/index.html')
cup = with_prelude(cup, 'cup')
cup = once(cup, "fetch('a/' + k + '.mp3').then(r => r.arrayBuffer())", "window.__srAudio('cup/a/' + k + '.mp3')", 'cup sound loader')
cup = once(cup, '<section id="home" class="screen">', '<section id="home" class="screen">\n    ' + PILL % '', 'cup home')
cup = once(cup, '<button id="pHome"><b>الرئيسية</b><span>Home</span></button></nav>',
           '<button id="pHome"><b>الرئيسية</b><span>Home</span></button><button id="pCity" type="button" data-srexit><b>المدينة</b><span>Back to the city</span></button></nav>', 'cup pause')
# the Fold's cover screen held upright is narrow: keep the lesson card, the speed box and the buttons off each other
i = cup.rindex('</style>')
cup = cup[:i] + """
@media (max-width:520px) and (orientation:portrait){
  #lesson{top:calc(max(10px,env(safe-area-inset-top)) + 150px);width:min(470px,94vw)}
  #dash{bottom:calc(max(16px,env(safe-area-inset-bottom)) + clamp(70px,17vmin,104px) + 12px);transform:translateX(-50%) scale(.8);transform-origin:bottom center}
  #count{top:34%}#toast{top:40%}#chips{top:47%}
  #rot{bottom:auto;top:calc(max(10px,env(safe-area-inset-top)) + 124px)}
}
""" + cup[i:]
no_web(cup, 'cup'); no_inline_handlers(cup, 'cup')

# ---------------------------------------------------------------- Road Rhythm 5
rr = rd('src/rhythm/index_artifact.html')
rr = with_prelude(rr, 'rr')
rr = once(rr, 'return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r.arrayBuffer()})', 'return window.__srAudio("rr/"+u)', 'rr sound loader')
assert rr.count('var AUD="audio/"') == 1
rr = once(rr, '<div class="ov" id="start">', '<div class="ov" id="start">\n  ' + PILL % ' style="left:calc(58px + env(safe-area-inset-left,0px));top:calc(10px + env(safe-area-inset-top,0px))"', 'rr home')
rr = once(rr, '<button class="go alt" id="pHome" type="button">الرئيسية<small>HOME</small></button></div>',
          '<button class="go alt" id="pHome" type="button">الرئيسية<small>HOME</small></button></div>\n'
          '  <button class="go alt" id="pCity" type="button" style="margin-top:8px;width:100%" data-srexit>ارجع للمدينة<small>BACK TO THE CITY</small></button>', 'rr pause')
no_web(rr, 'rr'); no_inline_handlers(rr, 'rr')

# ---------------------------------------------------------------- Sand Billiards 4 (the 3D table, every car its own model; made by pool3/mk_pool3.py)
pool = rd('pool3/index.html')
assert 'function init3d()' in pool and 'window.SRW=(function(){' in pool
pool = with_prelude(pool, 'pool')
pool = once(pool, '<div class="ov" id="ovMenu">', '<div class="ov" id="ovMenu">' + PILL % ' style="position:fixed"', 'pool menu')
pool = once(pool, '<button class="ib" id="bSnd">🔊</button>', '<button class="ib" id="bCity" type="button" data-srexit>المدينة<br><small style="font-weight:500">City</small></button><button class="ib" id="bSnd">🔊</button>', 'pool top bar')
assert 'ثاني' not in pool and '—' not in pool and 'fonts.googleapis' not in pool
no_web(pool, 'pool'); no_inline_handlers(pool, 'pool')

# ---------------------------------------------------------------- the front door
cupjs = rd('src/cup/game.js')
world = cupjs[cupjs.index("'use strict';"):cupjs.index('/* Part 3:')]
world = once(world, "c.fillText('كأس الرمل   ·   SAND CUP', 512, 66);",
             "{ const tx = 'WELCOME   ·   يا هلا', tw = c.measureText(tx).width; if (tw > 950) c.font = '700 ' + Math.floor(60 * 950 / tw) + 'px \"SR Line\",\"Segoe UI\",Tahoma,sans-serif'; c.fillText(tx, 512, 66); }", 'gate banner')
three = rd('src/cup/three_inl.js')
kit = rd('src/cup/carkit_inl.js')
hubjs = rd('hub13/hub.js')
for name, js in (('three', three), ('kit', kit), ('world', world), ('hub', hubjs)):
    assert '</script' not in js.lower(), name

F = 'src/rhythm/tools/rhythm-5/fonts/'
fonts = '@font-face{font-family:"SR Line";font-style:normal;font-weight:700;font-display:block;src:url(data:font/woff2;base64,%s) format("woff2")}\n' % b64f('fonts/srline.woff2')
for fam, f, wt, rng in (('Lalezar', 'lalezar-ar', 400, 'U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC,U+200C-200E'), ('Lalezar', 'lalezar-lat', 400, 'U+0000-00FF'),
                        ('Saira Condensed', 'saira-lat', 800, 'U+0000-00FF,U+2000-206F'), ('Tajawal', 'tajawal-ar', 700, 'U+0600-06FF,U+FB50-FDFF,U+FE70-FEFC')):
    fonts += '@font-face{font-family:"%s";font-style:normal;font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format("woff2");unicode-range:%s}\n' % (fam, wt, b64f(F + f + '.woff2'), rng)

ICON = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="40" fill="#291C13"/><g transform="translate(0 16)">'
        '<path d="M14 166V92a86 86 0 0 1 172 0v74z" fill="#73B2D5"/><circle cx="100" cy="92" r="40" fill="#FDBF6A"/><path d="M14 120q46-30 90-8t82-12v66H14z" fill="#D48741"/>'
        '<path d="M78 166l18-48h8l18 48z" fill="#291C13"/><path d="M14 166V92a86 86 0 0 1 172 0v74" fill="none" stroke="#FDBF6A" stroke-width="9"/></g></svg>')

blocks = []
for key, page in (('cup', cup), ('rr', rr), ('pool', pool)):
    blocks.append('<script type="text/plain" id="g:%s">%s</script>' % (key, b64s(page)))
sounds = []
for p in sorted(glob.glob(B + 'src/cup/a/*.mp3')):
    sounds.append(('cup/a/' + os.path.basename(p), p))
root = os.path.realpath(B + 'src/rhythm/audio') + '/'
for p in sorted(glob.glob(root + '**/*.mp3', recursive=True)):
    sounds.append(('rr/audio/' + os.path.relpath(p, root).replace(os.sep, '/'), p))
assert len(sounds) == 41, len(sounds)
raw = 0
for path, p in sounds:
    data = open(p, 'rb').read(); raw += len(data)
    blocks.append('<script type="application/octet-stream" id="a:%s">%s</script>' % (path, base64.b64encode(data).decode()))

SEARCH = ('Sand Racers City 14 is a game hub with a 3D desert city gate as its home screen. Tap one of three cards to play a 3D arcade racing cup, '
          'a 3D rhythm driving game, or a 3D 9-ball billiards game where cars are the balls on a giant table in the desert. Dune colours, Arabic and English labels. '
          'A Save button stores one offline HTML file that plays without internet.')
assert len(SEARCH) < 600 and '"' not in SEARCH

HUB_CSS, HUB_BODY = rd('hub13/hub.css'), rd('hub13/hub_body.html').rstrip()


def make_page(head_extra, before_hub, tail):
    return '''<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>مدينة ساند ريسرز ١٤ · Sand Racers City 14</title>
%s<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#291C13">
<meta name="color-scheme" content="dark">
<meta name="robots" content="noindex,nofollow">
<meta name="sr-build" content="city %s">
<link rel="icon" href="data:image/svg+xml;base64,%s">
<style>
%s%s</style>
</head>
<body>
%s
<script>%s</script>
<script>%s</script>
<script>
%s</script>
%s<script>
%s</script>
%s
</body>
</html>
''' % (head_extra, VERSION, b64s(ICON), fonts, HUB_CSS, HUB_BODY, three, kit, world, before_hub, hubjs, tail)


# ---------------------------------------------------------------- 1. the ONE offline file
page = make_page('', '', '\n'.join(blocks))
no_web(page[:page.index('<script type="text/plain" id="g:cup">')], 'hub')

os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
data = page.encode('utf-8')
open(OUT, 'wb').write(data)
print(OUT)
print('bytes', len(data), '(%.1f MB)' % (len(data) / 1e6), 'sha256', hashlib.sha256(data).hexdigest())
print('games', {k: len(v) for k, v in (('cup', cup), ('rr', rr), ('pool', pool))}, 'sounds', len(sounds), 'raw %.1f MB' % (raw / 1e6))


# ---------------------------------------------------------------- 2. the hosted page (the same city, its files beside it)
import json, shutil
WEB = B + 'out14/web/'
shutil.rmtree(WEB, ignore_errors=True)
for d in ('g', 'off', 'kit'):
    os.makedirs(WEB + d)
for key, html in (('cup', cup), ('rr', rr), ('pool', pool)):
    open(WEB + 'g/%s.html' % key, 'w', encoding='utf-8').write(html)
for path, p in sounds:
    os.makedirs(os.path.dirname(WEB + 'snd/' + path), exist_ok=True)
    shutil.copyfile(p, WEB + 'snd/' + path)

# the offline file in parts under 15 MB, cut only where a cut cannot land inside a letter
NPART = -(-len(data) // (14 * 1000 * 1000))
cuts = [0]
for k in range(1, NPART):
    c = len(data) * k // NPART
    while data[c] & 0xC0 == 0x80: c += 1
    cuts.append(c)
cuts.append(len(data))
parts = []
for k in range(NPART):
    chunk = data[cuts[k]:cuts[k + 1]]
    chunk.decode('utf-8')                                   # every part is whole text on its own
    name = 'p%d.txt' % k
    open(WEB + 'off/' + name, 'wb').write(chunk)
    parts.append({'name': name, 'bytes': len(chunk), 'sha256': hashlib.sha256(chunk).hexdigest()})
assert sum(x['bytes'] for x in parts) == len(data) and max(x['bytes'] for x in parts) < 15 * 1000 * 1000
OFFNAME = 'SandRacersCity14.html'
off = {'name': OFFNAME, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(), 'parts': parts}
web = make_page('<meta name="claude:search" content="%s">\n' % SEARCH,
                "<script>window.__SR_MODE='web';window.__SR_OFF=%s;</script>\n" % json.dumps(off, separators=(',', ':')), '')
no_web(web, 'hub'); no_inline_handlers(web, 'hub')
assert web.index('<meta name="claude:search"') == web.index('</title>') + len('</title>\n')
open(WEB + 'index.html', 'w', encoding='utf-8').write(web)

# the kit: what a later version needs to build this again
for src, dst in (('build14.py', 'build14.py.txt'), ('hub13/hub.js', 'hub.js.txt'), ('hub13/hub.css', 'hub.css.txt'), ('hub13/hub_body.html', 'hub_body.html.txt'),
                 ('pool3/mk_pool3.py', 'mk_pool3.py.txt'), ('pool3/pool3d.js', 'pool3d.js.txt'), ('src/pool/index.html', 'pool2_index.html.txt'),
                 ('tools/test_city.js', 'test_city.js.txt'), ('tools/test_web.js', 'test_web.js.txt'), ('tools/test_pool3.js', 'test_pool3.js.txt'),
                 ('tools/shots3.js', 'shots3.js.txt'), ('tools/shot.js', 'shot.js.txt'), ('kit_README14.txt', 'README.txt')):
    if os.path.exists(B + src): shutil.copyfile(B + src, WEB + 'kit/' + dst)
    else: print('kit: missing', src)
shutil.copyfile(B + 'fonts/srline.woff2', WEB + 'kit/srline.woff2')

listing, total = [], 0
for r, _, fs in os.walk(WEB):
    for f in sorted(fs):
        full = os.path.join(r, f); n = os.path.getsize(full); total += n
        listing.append({'as': os.path.relpath(full, WEB).replace(os.sep, '/'), 'path': full, 'bytes': n})
listing.sort(key=lambda x: x['as'])
json.dump({'offline': off, 'files': listing}, open(B + 'out14/web_manifest.json', 'w'), indent=1)
print('web', WEB, 'files', len(listing), 'total %.1f MB' % (total / 1e6), 'index %.2f MB' % (os.path.getsize(WEB + 'index.html') / 1e6),
      'parts', [x['bytes'] for x in parts])
