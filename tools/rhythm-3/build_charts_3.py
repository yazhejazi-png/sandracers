"""Road Rhythm 3 charts (9 Dec 2026). The 2.1 charts stay as they are (he has not tried 2.1 yet, so the difficulty is not touched),
minus oud-132 (the AlUla wind recording is inside that song: his 3 Dec rule), plus the five lo-fi songs of the album
«Sand Racers - Audience of One», charted from the audio with the same method as the older one-layer songs.
Usage: python3 build_charts_3.py <2.1 charts.json> <album folder> <out.json>"""
import json, sys, os
import build_charts_2_1 as B
old, album, out = sys.argv[1:4]
charts = json.load(open(old)); charts.pop('oud-132')
import subprocess
ALBUM = [('corniche-slow-82', 'corniche_slow_82', 82), ('last-light-74', 'last_light_74', 74), ('long-road-76', 'long_road_76', 76),
         ('rain-glass-70', 'rain_glass_70', 70), ('tea-dash-68', 'tea_dash_68', 68)]
for sid, f, bpm in ALBUM:
    p = os.path.join(album, f + '_v1_8D.mp3')
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))
    lv, b, t0 = B.chart_measured(p, bpm, d)
    charts[sid] = {'bpm': round(b, 3), 'dur': round(d, 2), 'stems': 0, 'bar0': round(t0, 3), 'album': 1, 'levels': {str(k): v for k, v in lv.items()}}
    print(sid, round(b, 2), round(t0, 3), round(d, 1), {k: len(v) for k, v in lv.items()}, flush=True)
json.dump(charts, open(out, 'w'), separators=(',', ':'))
print(len(charts), 'songs')
