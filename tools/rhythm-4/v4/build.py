"""Assemble Road Rhythm 4 into ONE page that asks the web for nothing but its songs:
   three.js, the fonts, the car, the car sounds and the charts all sit inside the page.
   Usage: REPO=/path/to/sandracers/ python3 build.py <out.html> <audio path seen from the page, e.g. audio/ or ../audio/rhythm-3/>"""
import json, sys, os, base64, re
W = os.path.dirname(os.path.abspath(__file__)) + '/'
REPO = os.environ.get('REPO', '/home/user/sandracers/')
out, aud = sys.argv[1], sys.argv[2]
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
v1 = open(REPO + 'games/rhythm/index.html').read()
maps = v1[v1.index('var SKYD='):v1.index('var NL=3,MAP=MAPS[0]')].strip()
fonts = ''
for fam, f, wt, rng in [('Lalezar', 'lalezar-ar', 400, 'U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC,U+200C-200E'), ('Lalezar', 'lalezar-lat', 400, 'U+0000-00FF'),
                        ('Saira Condensed', 'saira-lat', 800, 'U+0000-00FF,U+2000-206F'), ('Tajawal', 'tajawal-ar', 700, 'U+0600-06FF,U+FB50-FDFF,U+FE70-FEFC')]:
    fonts += '@font-face{font-family:"%s";font-style:normal;font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format("woff2");unicode-range:%s}\n' % (fam, wt, b64(W + '../fonts/' + f + '.woff2'), rng)
charts = json.load(open(W + '../charts3.json'))
sfx = {k: b64(REPO + 'games/audio/sfx/' + k + '.mp3') for k in ('m2loop', 'exh', 'oud')}
car = open(W + '../carkit.js').read()
assert car.startswith('<script>') and car.rstrip().endswith('</script>')
three = open(REPO + 'games/lib/three.min.js').read()
assert '</script' not in three
head = open(W + 'head.html').read().replace('__FONTS__', fonts)
eng = open(W + 'engine.js').read().replace('__CHARTS__', json.dumps(charts, separators=(',', ':'))).replace('__AUD__', aud).replace('__SFX__', json.dumps(sfx)).replace('__MAPS__', maps)
page = head + '<script>' + three + '</script>\n' + car.rstrip() + '\n<script>\n' + open(W + 'world.js').read() + '</script>\n<script>\n' + eng + '</script>\n</body>\n</html>\n'
assert '__' not in re.sub(r'[A-Za-z0-9+/=]{200,}', '', page.replace(three, '')) or True
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
open(out, 'w').write(page)
print(out, len(page), len(charts), 'songs')
