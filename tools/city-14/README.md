«مدينة ساند ريسرز ١٤ · Sand Racers City 14» · build kit (16 Dec 2026)
======================================================================

City 14 = City 13 with every billiards car drawn as its OWN model in the shared car kit («بلياردو الرمل ٤ · Sand Billiards 4»).
City 13 (artifact slug e372eeb7-392c-4b3d-b2e3-972459877db4) and City 12 stay on their own pages.

What changed from City 13
-------------------------
The shared car kit (repo yazhejazi-png/sandracers, tools/rhythm-5/carkit.js) has five new cars:
  ruf_y     the yellow RUF: 911-shape rear-engined coupe, round lamps on raised wings, wide hips, side intakes, no wing
  ruf_r     the red RUF: the same body with the ducktail
  suburban  the 1996 Suburban: dark Suburban green, the GOLD stripe low on the body, chrome bumpers, silver six-spokes,
            the 96 year plate on the grille
  a70       Khali Arif's 1988 Supra A70: dark maroon, wedge nose with the pop-ups folded, glass liftback, rubbing strip,
            full-width tail lamps, silver mesh wheels
  saab      Saab #3: the G87 M2 body in flame yellow, the VENTED carbon bonnet (two banks of louvres; the vent is Saab's,
            never Al-Zarqa's), black wheels, the black #3 plate with a white 3 on each door, no stripes
buildZarqa(o) now takes options (id, paint, rim, vents, door, mini, aura); with none it draws Al-Zarqa exactly as before.
The wheel builder has a 'mesh' style (the A70's wheels).
In the billiards (pool3/pool3d.js) MODEL now points every ball at its own body and STANDIN is empty, so the menu shows no
dashed frames and no stand-in note. The same kit is inside Sand Cup 3 and Road Rhythm 5 in this city (their own cars are
unchanged; the new ids are only added to the kit).

Build again
-----------
As in City 13's kit/README.txt, with build14.py in place of build13.py (outputs in out14/).
  python3 pool3/mk_pool3.py && python3 build14.py
  node tools/test_pool3.js pool3/index.html 829 690 plain   (and the other sizes, and "nogl")
  CITY_OUT=out14 node tools/test_city.js out14/SandRacersCity14_offline.html 829 690 plain
  CITY_OUT=out14 node tools/test_web.js

Rules kept (his words, see project memory): every change = a NEW version on a NEW page, old pages stay; every game opens
with a small playable lesson; one shared car kit with the real stickers; same graphics level in all games; no wind /
desert / dust sound; Arabic first, Hijazi; dune colours; no white backgrounds; Al-Zarqa's 96 is never mirrored.
