# Road Rhythm 4 «إيقاع الطريق ٤» (9 Dec 2026)

Version 3 (`tools/rhythm-3/`, `games/rhythm-3/`) stays as it is. Version 4 is the same game (same charts, same level feel, same 18 wind-free songs in `games/audio/rhythm-3/`) with:

- **Graphics at the Sand Cup's level**: the glossy car kit of the track game (`carkit.js`, lifted from `games/track-5/`), real sun shadows, rolling land beside the road, a grained road with kerbs, drawn clouds, the real Arabian winter night sky.
- **Eight cars** with a picker on the home screen. «تمن» (the short black GR Yaris, white wheels, blank plates) is `buildTamn()` inside `carkit.js` (from the dune game's v8 patch). The long pickups are drawn a little smaller so every car fits its lane.
- **A small playable lesson before the options** (his ask of 9 Dec: people did not understand what to do): the road waits at the line until the player presses, then runs free, then a long note, then the nitro. A first-time player sees only the lesson button; the options open after it (or after "I know how"). Kept on the device under `sr-rr4-tut`.

Build: `cd v4 && REPO=/path/to/sandracers/ python3 build.py <out.html> <audio path seen from the page>` (the repo page uses `../audio/rhythm-3/`).
Test: serve the built page with its `audio/` on port 8124, then `node t4.js tut` (the whole lesson with a human-like bot) or `node t4.js play <car> <lanes> <map> <night> <song>`.
Tested by a bot only; nobody has played or heard it yet.
