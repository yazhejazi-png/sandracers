# Road Rhythm 3 «إيقاع الطريق ٣» build parts (9 Dec 2026)

Version 3 = version 2.1's notes and feel (untouched: he has not tried 2.1 yet) on a real 3D road.

- `v3/head.html`, `v3/world.js` (three.js road, scenery, car, notes), `v3/engine.js` (timing, sound, screens), `v3/build.py`.
- Build: `REPO=/path/to/sandracers/ python3 v3/build.py <out.html> <audio path seen from the page>`.
  Site page: `games/rhythm-3/index.html` with `../audio/rhythm-3/`. Preview page: `index.html` with `audio/` published beside it (28 mp3 files).
- One page holds everything except the songs: three.js, fonts (Lalezar, Saira Condensed, Tajawal), the car (`car3d.js`, «الزرقا» from the dune game), three car sounds, the charts.
- Songs (18): the 10 two-layer songs were rendered again with NO found-sound texture (`make_game_stems_clean.py`; rule of 3 Dec 2026: no wind, desert or dust sound),
  `warm-96`, `night-108`, `race-140` as before, plus five lo-fi songs of the album «Sand Racers - Audience of One» charted from the audio (`build_charts_3.py`).
  `oud-132` is left out: the AlUla wind recording is inside that song. `wind_test.py` scores: every song here 9.3 to 13.1, `long-road-76` 16.0 (songs with the wind score 20 to 160).
- Tests (local server at the repo root on port 8123): `tests/shot.js <lanes> <songId> [map index] [night 0/1]` (bot + screenshots),
  `tests/full.js <lanes> <songId>` (a whole song, pause and resume, nitro, the end card, the next stage, the song list, the saved best).
- New in 3: 3D road and scenery per map (day and night), the car slides under its lane, nitro (fills on perfect hits, double points, flames, his real exhaust),
  song list with best results kept on the device, pause, gamepad, a quiet engine that follows the combo, drawn home screen with the dune-arch logo.
- Bot-tested only: nobody has heard or played it by hand yet.
