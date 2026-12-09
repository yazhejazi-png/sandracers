# Is the AlUla wind recording inside a music piece? A matched filter: the piece against slices of the wind file
# (forward and reversed). Prints a z-score per piece: the tallest correlation peak over the usual level of the correlation.
import subprocess, numpy as np, pathlib, sys, json
from scipy.signal import fftconvolve, butter, sosfilt
M = pathlib.Path('/mnt/project-files/music/'); SR = 16000
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
hp = butter(4, 300, 'hp', fs=SR, output='sos')          # the wind lives above the music's bass
def prep(x): x = sosfilt(hp, x); return x / (np.sqrt(np.mean(x ** 2)) + 1e-12)
def score(x, tpl):
    c = fftconvolve(x, tpl[::-1], mode='valid'); a = np.abs(c)
    i = int(np.argmax(a)); return float(a[i] / (np.median(a) + 1e-12)), i / SR
WIND = {n: prep(load(M / 'found_sounds' / n)) for n in ('alula-wind.mp3', 'alula-wind_short.mp3')}
def test(p):
    x = prep(load(p)); best = (0, None)
    for n, w in WIND.items():
        for L in (3.0,):
            m = int(L * SR)
            for s0 in range(0, len(w) - m + 1, m):                  # each 3 s slice of the wind
                for rev in (False, True):
                    t = w[s0:s0 + m]; t = t[::-1] if rev else t
                    z, at = score(x, t)
                    if z > best[0]: best = (z, (n, round(s0 / SR, 1), 'rev' if rev else 'fwd', round(at, 1)))
    return best
if __name__ == '__main__':
    files = [pathlib.Path(a) for a in sys.argv[1:]]
    out = {}
    for f in files:
        z, where = test(f); out[f.name] = (round(z, 1), where)
        print(f'{f.name:48s} z {z:7.1f}  {where}', flush=True)
