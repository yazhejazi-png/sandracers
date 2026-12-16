# Road Rhythm 5 «إيقاع الطريق ٥» (9 Dec 2026)

Version 4 (`tools/rhythm-4/`, `games/rhythm-4/`) stays. Version 5 = version 4 with the cars' real stickers (his ask: the stickers right on every car in every game).

## The shared car kit with stickers: `tools/rhythm-5/carkit.js`

`window.TrackCars(THREE, env, door96)` gives `{ VIS, build(id), ids, ride(id) }` for eight cars (the track game's seven + `tamn`). Other games should take THIS file.

- «الزرقا»: the roshan 96 on both doors. The picture now sits inside the kit, so a game that passes no door picture still gets it.
- «تمن»: her real livery, drawn from his photos of 26-27 Nov 2026: the bonnet stripe (green band with the 96 and the palm, white shemagh, red Sadu), the «تمن 1/8» plate on each door, the red Sadu teeth under the rear plate, the small arch badge. No bonnet scoop (the real bonnet is flat). Plates blank.
- The other six cars carry no stickers in the canon, so they are unchanged.

Build and test as in `tools/rhythm-4/README.md` (`v5/build.py`, `t4.js`); `car_shot.js` photographs a car from any side through `window.__cam = [x, y, z]`.

## 16 Dec 2026: five more cars in the kit

`ruf_y` (yellow RUF), `ruf_r` (red RUF, ducktail), `suburban` (1996 Suburban, green with the gold stripe low, 96 year plate),
`a70` (Khali Arif's maroon Supra A70, pop-ups folded, mesh wheels) and `saab` (Saab #3: the G87 body in yellow with the
vented carbon bonnet, black wheels, the black #3 door plates). `buildZarqa(o)` takes options for the Saab; with none it draws
Al-Zarqa as before. Games pick cars by their own lists, so the new ids change nothing in Sand Cup 3 or Road Rhythm 5.
First used by Sand Billiards 4 in City 14 (`tools/city-14/`).
