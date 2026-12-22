# Baking the pictures

The roses and the glass in `src/pictures` are made here, once, from the Wikimedia
pictures listed in `src/lib/roses.js`. Only needed again if a rose, the cutting, the
colours or the glass changes.

1. `npm run dev`
2. In a second terminal: `node tools/bake/save.mjs`
3. Open `/tools/bake/index.html` on the dev server and wait for "Done."

`film.html` on the dev server shows the moving things moment by moment, for tuning them:
the hibiscus by itself, `?of=ribbon` for the journal's ribbon, and `?of=rose&at=0,.5,1&rose=0,3`
for how roses dry. `at` picks the moments, from 0 to 1.
