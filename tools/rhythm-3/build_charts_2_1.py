"""Road Rhythm 2.1 charts (11 Nov 2026): the same method as build_charts.py (version 2), made a bit easier.
His words after playing version 2: "it became very hard but nice ... you went extreme, make it a bit easier".
What changed against version 2:
- fewer notes on every level (about a third fewer): Easy about 1.3 notes a second in the full sections, Medium 2.1, Hard 3.3
  (version 2 was 2.0, 3.2 and 5.0), and a larger minimum gap, so Easy never has two notes closer than 0.45 s;
- calmer hands: on Easy the next note is never more than one lane away, on Medium never more than two;
- fewer two-note chords: Medium only every four bars, Hard at the chord changes (version 2: chord changes / every bar).

Road Rhythm v2 charts (10 Nov 2026): notes made from the songs' real notes, Guitar Hero style.

- The 10 generated songs: the notes come straight from the song's own note list (make_game_stems.py writes it).
- The 4 older songs (oud, warm, night, race; no note list kept): onsets and pitches measured from the audio.
Then, per level (3, 4, 5 lanes), the notes are thinned like a Guitar Hero chart: strong beats first,
a minimum gap and a notes-per-second budget per level; quieter sections get fewer notes.
Lanes follow the melody (higher note = lane further right, same note = same lane).
Long notes (hold) where the music holds (intro/outro pad chords, held notes); two-lane chords on Medium/Hard.

Usage: python3 build_charts.py STEMS_DIR AUDIO_DIR OUT.json
"""
import json, sys, os, glob, subprocess, bisect
import numpy as np

# jump: (seconds, lanes) pairs: when the next note comes sooner than `seconds`, it is at most `lanes` lanes away
LEVELS = {3: dict(rate=1.3, gap=.45, chords=None,     jump=[(1.2, 1)],           holds=6),
          4: dict(rate=2.1, gap=.30, chords='block2', jump=[(.45, 1), (1.2, 2)], holds=7),
          5: dict(rate=3.3, gap=.18, chords='block',  jump=[(.30, 2)],           holds=8)}
HOLD_MAX = 2.6

def metric(i, steps):
    """beat strength of position i in a bar of `steps` equal steps (16 or 8)"""
    q = steps // 4  # steps per beat
    if i == 0: return 5.0
    if i == steps // 2: return 4.0
    if i % q == 0: return 3.0
    if q >= 2 and i % (q // 2) == 0: return 2.0
    return 1.0

def reduce_level(cands, holds, bpm, bars, lv, dens_of_bar):
    """pick the notes for one level; cands: dicts t,m,pri,bar ; holds: dicts t,d,m,bar (always kept)"""
    P = LEVELS[lv]; beat = 60 / bpm; bar = 4 * beat
    sel = []  # sorted times
    taken = []
    hold_times = sorted(h['t'] for h in holds)
    def ok(t):
        k = bisect.bisect_left(sel, t)
        if k > 0 and t - sel[k - 1] < P['gap'] - 1e-6: return False
        if k < len(sel) and sel[k] - t < P['gap'] - 1e-6: return False
        # keep clear of the long notes (start .. end)
        for h in holds:
            if h['t'] - P['gap'] < t < h['t'] + h['d'] + P['gap'] * .5: return False
        return True
    for h in holds: bisect.insort(sel, h['t'])
    by_bar = {}
    for c in cands: by_bar.setdefault(c['bar'], []).append(c)
    for b in sorted(by_bar):
        budget = max(1, int(round(P['rate'] * bar * dens_of_bar(b))))
        n = 0
        for c in sorted(by_bar[b], key=lambda c: (-c['pri'], c['t'])):
            if n >= budget: break
            if ok(c['t']):
                bisect.insort(sel, c['t']); taken.append(c); n += 1
    taken.sort(key=lambda c: c['t'])
    return taken

def lanes_for(notes, nl, block_len, song_mean=None):
    """melody -> lanes. Inside a block (2 bars, one chord) same pitch = same lane and higher = further right;
    each block sits left or right by how high its notes are compared with the rest of the song (balanced over the song)."""
    out = []; blocks = {}
    for n in notes: blocks.setdefault(int(n['t'] // block_len), []).append(n)
    keys = sorted(blocks); means = np.array([np.mean([n['m'] for n in blocks[k]]) for k in keys])
    order = means.argsort().argsort() if len(keys) > 1 else np.zeros(1)
    rnd = lambda v: int(np.floor(v + .5))
    for bi, k in enumerate(keys):
        ns = blocks[k]; ps = sorted(set(n['m'] for n in ns)); cnt = len(ps)
        q = order[bi] / max(1, len(keys) - 1)              # 0 = lowest block of the song, 1 = highest
        step = 1.0 if cnt <= 1 else min(1.0, (nl - 1) / (cnt - 1))
        half = (cnt - 1) / 2 * step
        center = half + q * ((nl - 1) - 2 * half)           # keeps the whole block inside the lanes
        for n in ns:
            r = ps.index(n['m'])
            out.append((n, int(np.clip(rnd(center + (r - (cnt - 1) / 2) * step), 0, nl - 1))))
    return out

def calm_lanes(rows, jump):
    """keep the hands calm: when notes follow each other quickly, the next lane is at most `jump` lanes away"""
    if not jump: return rows
    rows.sort(key=lambda r: (r[0], r[1])); prev = None
    for r in rows:
        if prev is not None:
            for secs, lanes in jump:
                if r[0] - prev[0] < secs:
                    if abs(r[1] - prev[1]) > lanes: r[1] = prev[1] + (lanes if r[1] > prev[1] else -lanes)
                    break
        prev = r
    return rows

def add_chords(rows, nl, mode, bpm, bars_sec_ok, t0=0.0):
    """second lane on strong notes (block2: every four bars, block: chord changes every two bars, bar: every bar)"""
    if not mode: return rows
    beat = 60 / bpm; bar = 4 * beat; blen = 2 * bar
    times = {}
    for r in rows: times.setdefault(round(r[0], 4), []).append(r)
    extra = []; done = set()
    for r in rows:
        t, l, d, src = r
        if not bars_sec_ok(t): continue
        unit = {'block2': 2 * blen, 'block': blen}.get(mode, bar)
        pos = (t - t0) / unit
        if abs(pos - round(pos)) * unit > .02: continue
        key = int(round(pos))
        if key in done: continue
        done.add(key)
        l2 = l + 2 if l + 2 <= nl - 1 else l - 2
        if l2 < 0 or any(x[1] == l2 for x in times.get(round(t, 4), [])): continue
        extra.append([t, l2, d, src])
    return sorted(rows + extra, key=lambda r: (r[0], r[1]))

# ---------- the 10 generated songs ----------
def chart_generated(js):
    bpm = js['bpm']; beat = js['beat']; bar = js['bar']; ev = js['events']
    song_mean = np.mean([e['m'] for e in ev if e['k'] == 'arp'])
    cands = []
    for e in ev:
        if e['k'] != 'arp': continue
        i, steps = e['i'], e['steps']
        acc = .6 if i % 8 in (3, 6) else 0
        cands.append({'t': e['t'], 'm': e['m'], 'pri': metric(i, steps) + acc, 'bar': e['bar'], 'sec': e['sec']})
    degs_seen = sorted(set(e['deg'] for e in ev))
    holds = []
    for e in ev:
        if e['k'] != 'pad': continue
        holds.append({'t': e['t'], 'd': round(min(bar - .5 * beat, HOLD_MAX), 3), 'm': e['notes'][0], 'bar': e['bar'], 'deg': e['deg']})
    sec_of_bar = {e['bar']: e['sec'] for e in ev}
    dens = lambda b: .6 if sec_of_bar.get(b, 2) == 1 else 1.0
    res = {}
    for lv in LEVELS:
        taken = reduce_level(cands, holds, bpm, js['bars'], lv, dens)
        rows = [[n['t'], l, 0, 'a'] for n, l in lanes_for(taken, lv, 2 * bar, song_mean)]
        for h in holds:
            r = degs_seen.index(h['deg']); cnt = len(degs_seen)
            l = int(round(r / max(1, cnt - 1) * (lv - 1))) if cnt > 1 else (lv - 1) // 2
            rows.append([h['t'], l, h['d'], 'h'])
        rows = calm_lanes(rows, LEVELS[lv]['jump'])
        rows.sort(key=lambda r: (r[0], r[1]))
        mode = LEVELS[lv]['chords']
        rows = add_chords(rows, lv, mode, bpm, lambda t: sec_of_bar.get(int(t // bar), 0) != 1)
        res[lv] = [[round(r[0], 3), r[1], round(r[2], 3)] for r in rows]
    return res

# ---------- the 4 older songs: measured from the audio ----------
SR = 22050; HOP = 128; NFFT = 1024
def load_mono(p):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'])
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)
def stft_mag(x, n=NFFT, hop=HOP):
    nf = 1 + (len(x) - n) // hop
    idx = np.arange(n)[None, :] + hop * np.arange(nf)[:, None]
    return np.abs(np.fft.rfft(x[idx] * np.hanning(n), axis=1))

def chart_measured(path, bpm0, dur):
    x = load_mono(path); S = stft_mag(x); fr = np.fft.rfftfreq(NFFT, 1 / SR); fps = SR / HOP
    band = (fr > 150) & (fr < 5000)
    L = np.log1p(30 * S[:, band]); flux = np.maximum(0, np.diff(L, axis=0)).sum(1); flux = np.concatenate([[0], flux])
    energy = np.sqrt((S[:, band] ** 2).mean(1))
    tt = np.arange(len(flux)) / fps + NFFT / 2 / SR  # frame centre, not frame start
    def fl(t): return np.interp(t, tt, flux)
    # tempo and beat phase that best fit the onsets
    best = None
    for b in np.arange(bpm0 - 2.5, bpm0 + 2.5001, .02):
        beat = 60 / b; grid = np.arange(0, dur - 1, beat / 4)
        for ph in np.arange(0, beat / 4, .004):
            v = fl(grid + ph).mean()
            if best is None or v > best[0]: best = (v, b, ph)
    _, bpm, ph = best; beat = 60 / bpm; bar = 4 * beat; step = beat / 4
    # beat 1 of the bar: the beat with the strongest low-end hits (kick / bass), on the beat grid
    lowb = (fr > 30) & (fr < 200)
    Ll = np.log1p(30 * S[:, lowb]); fl_low = np.concatenate([[0], np.maximum(0, np.diff(Ll, axis=0)).sum(1)])
    def fll(t): return np.interp(t, tt, fl_low)
    best1 = None
    for k in range(16):
        g = np.arange(ph + k * step, dur - 1, bar)
        v = fll(g).mean() + .6 * fll(g + 2 * beat).mean() + .3 * (fll(g + beat).mean() + fll(g + 3 * beat).mean())
        if best1 is None or v > best1[0]: best1 = (v, k)
    t_bar0 = ph + best1[1] * step
    while t_bar0 - bar > -1e-6: t_bar0 -= bar
    p95 = np.percentile(flux, 95); w = int(2 * fps)
    med = np.array([np.median(flux[max(0, i - w):i + w]) for i in range(0, len(flux), 32)]); medt = np.arange(0, len(flux), 32) / fps
    rms_s = np.convolve(energy, np.ones(int(fps * 2)) / int(fps * 2), 'same'); p90 = np.percentile(rms_s, 90)
    long_n = 4096; win = np.hanning(long_n); f2 = np.fft.rfftfreq(long_n, 1 / SR)
    def pitch(t):
        """pitch of the NEW sound at t: spectrum after the onset minus the spectrum before it (so pads and bass that keep ringing drop out)"""
        n2 = 2048; w2 = np.hanning(n2); fq = np.fft.rfftfreq(n2, 1 / SR)
        a = int((t - .012) * SR) - n2; b = int((t + .012) * SR)
        if a < 0 or b + n2 > len(x): return None
        pre = np.abs(np.fft.rfft(x[a:a + n2] * w2)); post = np.abs(np.fft.rfft(x[b:b + n2] * w2))
        d = np.maximum(0, post - pre)
        band = (fq > 180) & (fq < 2200)
        if d[band].max() <= 0: return None
        k = np.argmax(np.where(band, d, 0)); f0 = fq[k]
        for div in (2, 3):  # prefer the fundamental if it is there too
            kk = int(round(k / div))
            if fq[kk] > 90 and d[max(0, kk - 1):kk + 2].max() > .45 * d[k]: f0 = fq[kk]; break
        return int(round(69 + 12 * np.log2(f0 / 440)))
    cands = []; g = t_bar0; i = 0
    while g < dur - 2:
        if g >= 0:
            a, b_ = int((g - .035 - NFFT / 2 / SR) * fps), int((g + .035 - NFFT / 2 / SR) * fps) + 1
            pk = flux[max(0, a):b_].max() if b_ > 0 else 0
            lm = np.interp(g, medt, med)
            if pk > max(1.6 * lm, .12 * p95):
                m = pitch(g)
                if m is not None:
                    pos = i % 16; barno = i // 16
                    cands.append({'t': round(g, 4), 'm': m, 'pri': metric(pos, 16) + min(1.0, pk / p95) * .8, 'bar': barno,
                                  'amp': pk, 'dens': .6 if np.interp(g, tt, rms_s) < .5 * p90 else 1.0})
        g += step; i += 1
    dens_bar = {}
    for c in cands: dens_bar[c['bar']] = min(dens_bar.get(c['bar'], 1.0), c['dens'])
    song_mean = np.median([c['m'] for c in cands])
    def hold_len(t, gap):
        i0 = int((t + .02 - NFFT / 2 / SR) * fps); e0 = energy[i0:i0 + int(.06 * fps)].mean()
        j = i0; lim = int((t - NFFT / 2 / SR + min(gap - .5 * beat, HOLD_MAX)) * fps)
        while j < min(lim, len(energy) - 1) and energy[j] > .35 * e0: j += 1
        return j / fps + NFFT / 2 / SR - t
    res = {}
    for lv in LEVELS:
        taken = reduce_level(cands, [], bpm, 0, lv, lambda b: dens_bar.get(b, 1.0))
        rows = []
        for k, (n, l) in enumerate(lanes_for(taken, lv, 2 * bar, song_mean)):
            rows.append([n['t'], l, 0, 'a'])
        rows.sort(key=lambda r: r[0])
        # long notes where the sound rings on into a gap of 1.5 beats or more; only the longest few, spread over the song
        # (with fewer notes almost every gap would qualify, and a level made of long notes only is not easier)
        cand_h = []
        for k, r in enumerate(rows):
            nxt = rows[k + 1][0] if k + 1 < len(rows) else dur - 2
            gap = nxt - r[0]
            if gap >= 1.5 * beat:
                h = hold_len(r[0], gap)
                if h >= beat: cand_h.append((h, k))
        keep = []
        for h, k in sorted(cand_h, reverse=True):
            if len(keep) >= LEVELS[lv]['holds']: break
            if all(abs(rows[k][0] - rows[j][0]) >= 4.0 for _, j in keep): keep.append((h, k))
        for h, k in keep: rows[k][2] = round(h, 3)
        rows = calm_lanes(rows, LEVELS[lv]['jump'])
        rows = add_chords(rows, lv, LEVELS[lv]['chords'], bpm, lambda t: True, t_bar0)
        res[lv] = [[round(r[0] + 0.0, 3), r[1], round(r[2], 3)] for r in rows]
    return res, bpm, t_bar0

if __name__ == '__main__':
    stems, audio, out = sys.argv[1:4]
    charts = {}
    for p in sorted(glob.glob(os.path.join(stems, '*-notes.json'))):
        js = json.load(open(p))
        charts[js['id']] = {'bpm': js['bpm'], 'dur': js['dur'], 'stems': 1, 'bar0': 0, 'levels': chart_generated(js)}
        print(js['id'], {k: len(v) for k, v in charts[js['id']]['levels'].items()}, flush=True)
    OLD = [('oud-132', 132, 46.0), ('warm-96', 96, 53.0), ('night-108', 108, 56.3), ('race-140', 140, 43.1)]
    for sid, b, d in OLD:
        lv, bpm, t0 = chart_measured(os.path.join(audio, f'mood-{sid}.mp3'), b, d)
        charts[sid] = {'bpm': round(bpm, 3), 'dur': d, 'stems': 0, 'bar0': round(t0, 3), 'levels': lv}
        print(sid, round(bpm, 2), round(t0, 3), {k: len(v) for k, v in lv.items()}, flush=True)
    json.dump(charts, open(out, 'w'), separators=(',', ':'))
