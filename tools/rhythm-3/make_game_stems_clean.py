"""Game stems for the Road Rhythm game (v2, 10 Nov 2026).

Same 10 songs as music/ideas/moods10.py (same specs, same notes), rendered as TWO layers:
  lead = the part the player plays (the arp; in the intro and outro the pad chords)
  back = everything else (pad in the middle, sub bass, drums, found-sound texture)
Both layers get the same echo and the same 8D rotation, so lead+back = the full song.
It also writes the note list (times, pitches) that the game charts are made from.

Usage: python3 make_game_stems.py OUT_DIR [name ...]
"""
import subprocess, numpy as np, sys, os, json
from scipy.signal import butter, sosfilt
sr = 44100; M = '/mnt/project-files/music/'

def ld(p, ss=0, dur=None):
    c = ['ffmpeg', '-v', 'error', '-ss', str(ss)] + (['-t', str(dur)] if dur else []) + ['-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(sr), '-']
    return np.frombuffer(subprocess.check_output(c), dtype=np.float32).reshape(-1, 2).astype(np.float64)
def lp(x, f): return sosfilt(butter(2, f, 'lp', fs=sr, output='sos'), x, axis=0)
def hp(x, f): return sosfilt(butter(2, f, 'hp', fs=sr, output='sos'), x, axis=0)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
SC = {'maj': [0, 2, 4, 5, 7, 9, 11], 'min': [0, 2, 3, 5, 7, 8, 10], 'phd': [0, 1, 4, 5, 7, 8, 10]}
def tri(root, mode, deg):
    s = SC[mode]; n = lambda k: root + s[(deg + k) % 7] + 12 * ((deg + k) // 7)
    return [n(0), n(2), n(4), n(7)]
# copied from moods10.py: name, bpm, root, mode, degrees, lead, drums, arp subdivision, texture, texture gain
SPECS = [
 ('desert_dawn', 84, 57, 'maj', [0, 4, 5, 3], 'bell', 'none', 2, 'alula-wind.mp3', 0.35),
 ('sunset_drive', 100, 53, 'maj', [0, 5, 3, 4], 'pluck', 'soft', 4, 'shafa-road.mp3', 0.25),
 ('souq_bounce', 112, 50, 'phd', [0, 0, 3, 0], 'oud', 'hand', 4, 'shafa-noon.mp3', 0.18),
 ('city_neon', 120, 59, 'min', [0, 5, 2, 6], 'saw', 'four', 4, 'night-drive-jan3.mp3', 0.2),
 ('calm_sea', 72, 51, 'maj', [0, 2, 3, 4], 'bell', 'none', 2, 'alula-wind.mp3', 0.25),
 ('chase_hard', 150, 48, 'min', [0, 5, 6, 4], 'saw', 'drive', 4, 'supra-track-revs.mp3', 0.2),
 ('victory', 116, 55, 'maj', [0, 4, 5, 3], 'pluck', 'clap', 4, 'alula-convoy.mp3', 0.15),
 ('campfire', 80, 57, 'min', [0, 5, 2, 6], 'oud', 'none', 2, 'alula-wind_short.mp3', 0.3),
 ('mountain_taif', 92, 52, 'min', [0, 2, 5, 6], 'bell', 'soft', 2, 'taif-road-pass.mp3', 0.3),
 ('final_lap', 160, 54, 'min', [0, 6, 5, 6], 'saw', 'drive', 4, 'revs-jan23.mp3', 0.2),
]
GAME_ID = {'desert_dawn': 'desert-dawn-84', 'sunset_drive': 'sunset-drive-100', 'souq_bounce': 'souq-bounce-112',
           'city_neon': 'city-neon-120', 'calm_sea': 'calm-sea-72', 'chase_hard': 'chase-hard-150', 'victory': 'victory-116',
           'campfire': 'campfire-80', 'mountain_taif': 'mountain-taif-92', 'final_lap': 'final-lap-160'}

def lufs(x):
    p = subprocess.run(['ffmpeg', '-nostats', '-f', 'f32le', '-ac', '2', '-ar', str(sr), '-i', '-', '-af', 'ebur128', '-f', 'null', '-'],
                       input=x.astype(np.float32).tobytes(), capture_output=True)
    txt = p.stderr.decode(errors='ignore'); seg = txt[txt.rfind('Summary:'):]
    for line in seg.splitlines():
        if line.strip().startswith('I:'): return float(line.split()[1])
    return -16.0

def eight_d(x, lap):
    """8D: the highs circle the head (level + 0.6 ms ear delay + duller when behind), the bass stays in the centre. Linear, so lead+back still adds up."""
    N = len(x); t = np.arange(N) / sr; th = 2 * np.pi * t / lap
    low = lp(x, 160); hi = x - low; m = hi.mean(1)
    pan = np.sin(th); back = np.clip(-np.cos(th), 0, 1) * 0.55
    m = m * (1 - back) + lp(m, 2500) * back
    n = np.arange(N); md = 0.0006 * sr
    def fdel(sig, d):
        idx = n - d; i0 = np.floor(idx).astype(int); fr = idx - i0
        i0c = np.clip(i0, 0, N - 1); i1 = np.clip(i0 + 1, 0, N - 1)
        return sig[i0c] * (1 - fr) + sig[i1] * fr
    L = fdel(m, np.clip(pan, 0, 1) * md) * np.sqrt((1 - pan) / 2)
    R = fdel(m, np.clip(-pan, 0, 1) * md) * np.sqrt((1 + pan) / 2)
    return low + np.stack([L, R], 1) * 1.15 + hi * 0.15

def build(spec, od, nb=24):
    name, bpm, root, mode, degs, lead, drums, sub_, tex, tg = spec
    rng = np.random.default_rng(sum(map(ord, name)))
    beat = 60 / bpm; bar = beat * 4; N = int((nb * bar + 4) * sr)
    L = np.zeros((N, 2)); B = np.zeros((N, 2)); events = []
    def put(buf, s, t, g=1):
        i = int(t * sr)
        if s.ndim == 1: s = np.stack([s, s], 1)
        e = min(N, i + len(s)); buf[i:e] += s[:e - i] * g
    def note(m, d):
        t = np.arange(int(d * sr)) / sr; f = hz(m); y = np.zeros_like(t)
        if lead == 'bell':
            for k, a in ((1, 1), (2.76, .4), (5.4, .15)): y += a * np.sin(2 * np.pi * f * k * t)
            return y * np.exp(-t * 3) * 0.18
        if lead == 'oud':
            for k in range(1, 8): y += np.sin(2 * np.pi * f * k * t) / k ** 1.3
            return lp(y, 2600) * np.exp(-t * 6) * np.minimum(1, t / 0.003) * 0.25
        if lead == 'saw':
            y = 2 * ((t * f) % 1 - .5) + 2 * ((t * f * 1.006) % 1 - .5)
            return lp(y, 1800) * np.exp(-t * 7) * np.minimum(1, t / 0.004) * 0.12
        for k in (1, 2, 3, 4, 5): y += np.sin(2 * np.pi * f * k * t) / k
        return lp(y, 2200) * np.exp(-t * 9) * np.minimum(1, t / 0.004) * 0.2
    def sub(m, d):
        t = np.arange(int(d * sr)) / sr; return np.sin(2 * np.pi * hz(m - 12) * t) * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.1) * 0.5
    def pad(ns, d):
        t = np.arange(int(d * sr)) / sr; y = np.zeros_like(t)
        for n_ in ns:
            for dt in (-.005, .005): y += 2 * (((t * hz(n_) * (1 + dt)) % 1) - .5) * 0.07
        return lp(y, 900) * np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6)
    def kick():
        t = np.arange(int(.35 * sr)) / sr; return np.sin(2 * np.pi * np.cumsum(42 + 80 * np.exp(-t * 28)) / sr) * np.exp(-t * 8) * .9
    def snare(g=.35):
        t = np.arange(int(.3 * sr)) / sr; return hp(rng.standard_normal(len(t)), 1800) * np.exp(-t * 16) * g
    def hat():
        t = np.arange(int(.05 * sr)) / sr; return hp(rng.standard_normal(len(t)), 8000) * np.exp(-t * 70) * .12
    def tom(m=0):
        t = np.arange(int(.25 * sr)) / sr; return np.sin(2 * np.pi * (110 + m * 40) * t) * np.exp(-t * 14) * .5
    pat = [0, 1, 2, 3, 2, 1, 3, 2, 0, 1, 2, 3, 2, 1, 0, 1] if sub_ == 4 else [0, 2, 1, 3, 0, 2, 3, 1]
    step = beat / (4 if sub_ == 4 else 2)
    for b in range(nb):
        t0 = b * bar; deg = degs[(b // 2) % 4]; nts = tri(root, mode, deg)
        sec = 0 if b < 4 else 1 if b < 8 else 2 if b < 20 else 3
        lead_bar = sec >= 1 and not (sec == 3 and b >= 22)
        # the pad is the playable part where there is no arp (intro and outro)
        put(B if lead_bar else L, pad(nts, bar + .4), t0, .4)
        if not lead_bar:
            events.append({'k': 'pad', 't': round(t0, 4), 'd': round(bar, 4), 'bar': b, 'sec': sec, 'deg': deg, 'notes': nts})
        put(B, sub(nts[0], bar * .98), t0, 1 if sec >= 1 else .5)
        if lead_bar:
            for i, p in enumerate(pat):
                m = nts[p] + (12 if i % 8 in (3, 6) else 0)
                put(L, note(m, .5), t0 + i * step, .8 if sec > 1 else .6)
                events.append({'k': 'arp', 't': round(t0 + i * step, 4), 'm': m, 'i': i, 'steps': len(pat), 'bar': b, 'sec': sec, 'deg': deg})
        if sec >= 2 or (sec == 1 and b >= 6 and drums != 'none'):
            if drums in ('four', 'drive'):
                for q in range(4): put(B, kick(), t0 + q * beat, .9 if q % 2 == 0 else .5)
                put(B, snare(), t0 + beat, 1); put(B, snare(), t0 + 3 * beat, 1)
                for q in range(8 if drums == 'four' else 16): put(B, hat(), t0 + q * beat / (2 if drums == 'four' else 4), .9)
            elif drums == 'soft':
                put(B, kick(), t0, .5); put(B, kick(), t0 + 2 * beat, .4); put(B, hat(), t0 + beat, .8); put(B, hat(), t0 + 3 * beat, .8)
            elif drums == 'hand':
                for q, m in ((0, 0), (1.5, 1), (2, 0), (3, 1), (3.5, 2)): put(B, tom(m), t0 + q * beat, .8)
                put(B, snare(.2), t0 + beat, 1); put(B, snare(.2), t0 + 3 * beat, 1)
            elif drums == 'clap':
                put(B, kick(), t0, .7); put(B, kick(), t0 + 2 * beat, .7); put(B, snare(.45), t0 + beat, 1); put(B, snare(.45), t0 + 3 * beat, 1)
    # v3 (9 Dec 2026): NO found-sound texture at all (his 3 Dec rule: no wind / desert / dust sound in anything)
    def echo(a, ms, g):
        k = int(sr * ms / 1000); b_ = np.zeros_like(a); b_[k:] = a[:-k]; return b_ * g
    fx = lambda o: o + echo(o[:, ::-1], int(beat * 750), .2) + echo(o, int(beat * 1500), .1)
    L = fx(L); B = fx(B)
    # game mix: the playable layer must be clearly heard, so it sits about 5 dB under the backing (in the library mix it is ~16 dB under)
    i0, i1 = int(8 * bar * sr), int(20 * bar * sr)
    rl = np.sqrt(np.mean(L[i0:i1] ** 2)); rb = np.sqrt(np.mean(B[i0:i1] ** 2))
    lead_gain = float(min(5.0, 0.56 * rb / max(rl, 1e-9))); L *= lead_gain
    cut = int((nb * bar + 3) * sr); fo = int(2.5 * sr); fade = np.linspace(1, 0, fo)[:, None]
    L = L[:cut]; B = B[:cut]; L[-fo:] *= fade; B[-fo:] *= fade
    lap = 8 if bpm >= 140 else 10
    L = eight_d(L, lap); B = eight_d(B, lap)
    mix = L + B; g = .89 / np.abs(mix).max(); L *= g; B *= g; mix *= g
    I = lufs(mix); g2 = min(10 ** ((-16 - I) / 20), .97 / np.abs(mix).max()); L *= g2; B *= g2; mix *= g2
    gid = GAME_ID[name]
    def enc(x, dst, br='128k'):
        p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', str(sr), '-i', '-', '-b:a', br, dst], stdin=subprocess.PIPE)
        p.communicate(x.astype(np.float32).tobytes())
    enc(L, f'{od}/{gid}-lead-8D.mp3'); enc(B, f'{od}/{gid}-back-8D.mp3'); enc(mix, f'{od}/{gid}-mix-8D-check.mp3', '96k')
    json.dump({'id': gid, 'name': name, 'bpm': bpm, 'beat': beat, 'bar': bar, 'bars': nb, 'dur': round(cut / sr, 3),
               'root': root, 'mode': mode, 'sub': sub_, 'lead_gain': round(lead_gain, 3), 'lufs': round(lufs(mix), 1), 'events': events}, open(f'{od}/{gid}-notes.json', 'w'))
    return gid

if __name__ == '__main__':
    od = sys.argv[1]; os.makedirs(od, exist_ok=True); want = sys.argv[2:]
    for s in SPECS:
        if want and s[0] not in want: continue
        print(build(s, od), flush=True)
