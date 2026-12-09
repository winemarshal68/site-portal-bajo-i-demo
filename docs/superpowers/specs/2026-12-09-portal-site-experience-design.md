# Portal Bajo i demo site · experience design

Date: 2026-12-09 · Owner: Marshal · Builder: Claude · Status: draft for approval

## Intent
A private pitch site for Ismael Delgado that feels like walking into Portal itself, not a template with his photos on it ("lipstick on a pig"). On desktop the page reacts under the mouse, and every click takes the visitor somewhere: through the door, up the stairs, to a table. Phone gets the same journey, built for thumbs. The site is the doorway into the bigger demo (the TablaVista wine list, sala, and the Odoo till), and it must make the wine list and booking effortless.

## Goals
- First screen (built, approved 2026-12-09): the periwinkle enamel ground and the aluminium video-intercom. Ringing plays the intercom dialogue, the grille lights, and the door opens onto the room and the childhood story.
- Hover is alive on desktop: nameplates press, photos catch light (a slight parallax and a sheen following the pointer), dishes lift, and a robot tilts its head. Every hover effect also responds to keyboard focus.
- Clicks are journeys, not jumps. Moving between sections uses View Transitions (with a fallback crossfade) and the real photos as stage sets.
- **Reservar is a three-stage walk:**
  1. **Portal (street door).** Choose the experience: Menú de mercado (sala) or Vente X 20 (barra, Tuesday to Thursday midday, 10 places). Choose the party size.
  2. **Escalera (landing).** Pick the date and time from available demo slots. Add an optional allergy/intolerance note with the honest line "sala lo revisa con cocina". Enter name and phone (synthetic in the demo).
  3. **La mesa (your table).** Confirmation set as a place card on the tablecloth photo: name, guests, day and time, and the note acknowledged as pending kitchen review. Labelled "reserva de demostración".
  A progress rail (portal → escalera → mesa) always shows where you are. Back works, and the browser back button works (one history entry per stage). A visible "Llamar" link with the demo phone number is available at every stage.
- Sections: La experiencia · Vente X 20 · Vinos · La casa (El portal / El mercado / La mesa chapters, robots as the recurring detail) · Tienda (8 robots €60, mug €25, 2 sweatshirts €25, prices from the saved site, demo only, no checkout) · Visítanos (address, demo hours labelled, map link, access to confirm) · EN guest essentials (book, visit, wine).
- Vinos on the site: a teaser with "Por copas / Botellas" and two or three sample wines, then "Abrir la carta de vinos" → the TablaVista guest list for `portal-bajo-i-demo` (one shared list, same as the table QR). Until that venue exists, the link goes to a local sample page with the same fixture: G01 Tinto de la casa A 125 ml €7; B01 Blanco de la casa A €32; B02 Blanco de la casa B €34.

## Media (approach B-lite, chosen)
- Base: everything moves in code from real photos (3D door, slow camera drift, light). Free, sharp, honest.
- Up to three short AI clips (≤5 s, muted, no voice), each made from ONE real photo: the street door opening (local.webp), the camera arriving at a table (sala.webp), and optionally Ismael at the stove. Each clip plays over its own still and is dropped if it invents anything not in the photo. They play only on a user click, never autoplay with sound, and are skipped under reduced motion and on Save-Data.
- Sound: an optional intercom buzz and door click (generated SFX), off until the visitor turns sound on. No background audio. No synthesis of Ismael's voice; the intercom lines stay as subtitles.

## Non-goals
Real bookings, payments, shop checkout, live social feeds, a public launch, or a cloned voice.

## Anti-goals (failure even if it works)
- The fun blocks or slows a guest who just wants to book or see the wine.
- Any generated frame shows something that isn't in Portal.
- Phone feels like a cut-down desktop.
- It reads as a generic tasting-menu site.

## Constraints
Single static site, no framework or bundler (NexoGRX `site-*` rule). Self-hosted fonts (Bricolage Grotesque and Courier Prime). Spanish first. Demo labelling stays visible. noindex, behind Cloudflare Access. WCAG AA contrast, full keyboard path, reduced-motion path, works without JavaScript (stages become plain sections and the form posts nowhere but still shows the confirmation section).

## Approaches considered
- A: all code from real photos. Base layer, kept.
- B: A plus 2–3 AI clips for the big moments. **Chosen as B-lite**, with every clip backed by a still and removable.
- C: a full AI walkthrough video. Rejected: it would invent rooms Ismael knows.

## Calls made after the builder check (Claude's, correctable)
- **Structure.** One page, `index.html`. The intercom hero stays as the landing, and the sections scroll below it. The Reservar walk is a full-screen stage over the page, routed by hash (`#reservar/portal`, `#reservar/escalera`, `#reservar/mesa`) with one history entry per stage. View Transitions animate stage and section changes. Separate pages only for `/vinos/` (the local sample wine list, until TablaVista hosts it) and `/en/` (the guest essentials).
- **No JavaScript.** Reservar renders as a plain form in the flow, followed by a static sample confirmation marked "ejemplo". Nothing personal goes in the URL.
- **Booking state.** It lives in sessionStorage. Opening `#reservar/mesa` with no booking returns to stage 1. Back steps through the stages, and closing returns to where the visitor was.
- **Demo availability.** Computed from today: sala Tuesday to Saturday, 20:00–22:30 every 30 minutes; Vente X 20 Tuesday to Thursday 13:30, 10 places, showing places left. One slot is always shown as full, so the sold-out state is visible. Everything is labelled demo.
- **Contact.** "Llamar" uses a clearly fake demo number, so nothing reaches the venue's real phone during a pitch. The map links to the real public address, C. Azorín 8.

## Left to the builder
Exact easing and timing, hover details per element, which video model and credit spend (keep it under a few clips), the slot list for demo dates, file splitting if index.html gets unwieldy (still no build step), and how the booking hands off to TablaVista once the demo venue exists (decided in the TablaVista phase).
