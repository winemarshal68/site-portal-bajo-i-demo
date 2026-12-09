# Portal Bajo i — "Cara A" redesign (2026-12-09)

Supersedes the look of `2026-12-09-portal-site-experience-design.md` (intercom / timbre). The booking walk
(`js/reservar.js`, `js/slots.js`) and its rules stay; only its styling changes.

## Why
Marshal rejected the intercom site and three record sketches as "AI-looking". He approved the
"Cara A" sketch (`.impeccable/mocks/record/e-cara-a.html`) and said "build it". References studied:
Sketch London gallery (one playful object, tiny UI), Plénitude (the room drawn as pattern, quiet type),
David Toutain team (full-bleed candid photos, names on the image).

## The idea
The restaurant's own vinyl placemats become the site's object. The menu is a record.
- **Cara A = Menú de mercado** (sala, noches, 48 € demo). Tracks are "pase 1…7 · sorpresa": the guest
  chooses how many, the kitchen chooses which. The house's main record, so it plays first (Marshal, 2026-12-09: the A-side is the hit, the B-side the limited extra).
- **Cara B = Vente X 20** (barra, M–X–J 13:30, 10 plazas, 20 €, five courses: aperitivo, entrante,
  pescado, carne, postre — from his Instagram). Each course is a track; its album cover is one of his
  Instagram dish photos. Flip the record to reach it.
- **Vinos = la caja**: a crate of LPs, one per wine style. Pulling one out shows the bottles as the
  back-cover tracklist. Sample data: La Higuera's carta, loaded live from
  `api-menu.nexogrx.es/menu/la-higuera-demo/all`, embedded copy as fallback. Labelled as sample.
- **La casa = créditos del disco**: full-bleed real photos (Ismael at the market, at the stove, the
  placemats, the room) with liner-note credits.
- **Merch = la tienda**: the house robots, mug and sweatshirts at the shop's real prices.

## Rules kept
Spanish first, desktop = phone, Reservar and Vinos in the first viewport, demo data labelled, phone
number stays the demo one, Guía Repsol Recomendado 2026 the only recognition. Dish names are not
invented: tracks are course names; covers say the photo is from a past service.

## Calls made (Claude)
- Sound: music, needle and crackle are generated in Magnific; nothing plays until the visitor presses
  "Poner la aguja" (an explicit act, so not background audio); "Sonido" mutes it.
- Type: Questrial (close to his lowercase wordmark), one family. Palette: linen, ink, label orange.
- `/vinos/` (table QR list, TablaVista phase) and `/en/` keep their content; restyle is a follow-up.
