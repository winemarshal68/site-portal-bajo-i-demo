# Portal Bajo i demo site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the approved intercom first screen into the full private demo site: a living hover layer, all sections, the three-stage Reservar walk, a sample wine page, English essentials and 2–3 photo-born video clips, deployed behind Cloudflare Access.

**Architecture:** One static `index.html` (landing plus sections) with inline CSS. Plain JS: `js/slots.js` (pure demo-availability logic) and `js/reservar.js` (hash-routed stage walk with sessionStorage state). Separate static pages `vinos/index.html` and `en/index.html`. There is no build step. Tests use Node's built-in test runner for pure logic and Playwright in Docker for rendered behaviour (CLAUDE.md: never launch the Chrome app).

**Tech Stack:** HTML/CSS/vanilla JS, self-hosted Bricolage Grotesque and Courier Prime, View Transitions API with fallback, `node --test`, `mcr.microsoft.com/playwright:v1.57.0-noble`, Magnific/ElevenLabs image-to-video for clips, Cloudflare Pages and Access.

**Spec:** `docs/superpowers/specs/2026-12-09-portal-site-experience-design.md`

## Global Constraints
- Spanish first. English only for guest essentials (book, visit, wine).
- Every booking, price, stock count, phone number and hour is synthetic and visibly labelled "demo". Fixture: Menú de mercado €48 · G01 Tinto de la casa A 125 ml €7 · B01 Blanco de la casa A €32 · B02 Blanco de la casa B €34.
- Shop prices come from the saved site: robots €60 (RetroVolt, Max Headlift, RoboBarista, TeaTronic, BrewBorg, StereoVision, NeonNerd, Caffeinator), mug €25, sweatshirts €25. No checkout.
- No synthesis of Ismael's voice. No background audio. Sound stays off until the visitor turns it on.
- Clips: ≤5 s, muted, each made from one real photo, played only on a click, skipped under `prefers-reduced-motion` and Save-Data, and each backed by its still.
- Reservar and Vinos are reachable in one tap from every state.
- Works without JS. WCAG AA contrast. Full keyboard path. Visible focus.
- noindex (meta tag plus `X-Robots-Tag` header). Cloudflare Access gate. Nothing personal in URLs.
- The first-screen intercom as approved stays unchanged except where a task names it.

## Additions from scroll-craft (approved by Marshal 2026-12-09)
- **La casa is a "continuous world" scroll chapter.** A pinned stage (`position:sticky`, height ≈ 300svh) walks El portal → El mercado → La mesa. The door clip and the table clip scrub with scroll progress (`video.currentTime = progress * duration`; on fallback, crossfade the stills by progress). The arrival at the table is the one engineered peak: the most scroll room and the best asset, with quieter sections before it.
- **Feeling curve, one line per section:**
  - Hero: curiosity (the bell invites a press).
  - Experiencia: trust (plain terms: what is chosen and by whom).
  - Vente X 20: appetite (a quick weekday lunch, concrete).
  - Vinos: relief (prices visible now).
  - La casa: warmth, peaking at the table.
  - Tienda: play (the robots).
  - Visítanos: calm.
- **No scroll-jacking on Reservar, Vinos or Visítanos.** On phones and under reduced motion, La casa becomes three stacked chapters with stills.
- **Scroll check.** `tests/e2e/scroll.mjs` walks La casa at 10 scroll positions and asserts the visible frame changes between consecutive positions (no dead scroll) and the chapter text reaches opacity 1. Folded into Tasks 5 and 6.

## Review Focus
1. Browser Back/Forward and refresh mid-walk: expect stage-by-stage back, and a refresh on `#reservar/mesa` without a booking returns to stage 1 (Task 4).
2. Today is Sunday or Monday (no sala service): the date picker starts at the next service day and never shows an empty list (Task 3).
3. Rapid repeat clicks on the timbre, or opening Reservar mid-ring: there must be no stuck "speaking" state or leftover timers (Task 2).
4. A 320 px phone with the on-screen keyboard open: form fields stay visible and the progress rail does not cover inputs (Task 4).
5. JS off or reduced motion: every section and the booking form are readable and usable, and the door shows open without animation (Tasks 2, 4).

---

### Task 1: Test harness and repo hygiene

**Files:**
- Create: `tests/run-e2e.sh`, `tests/e2e/smoke.mjs`, `package.json` (scripts only, no deps committed), `.gitignore` (add `.impeccable/review/`, `.impeccable/mocks/`, `node_modules/`)
- Modify: `_headers` (add `X-Robots-Tag: noindex, nofollow` under `/*`; cache rule for `/assets/*`)

**Interfaces:**
- Produces: `tests/run-e2e.sh <file.mjs>` runs a Playwright script in Docker with the repo mounted read-only at `/site`, served by `python3 -m http.server 8080` inside the container, so pages load at `http://localhost:8080/`.

- [ ] **Step 1:** Write `smoke.mjs`: load `/` at 1440x900 and 390x844. Assert `#timbre` is visible, `a[href="#reservar"]` and `a[href="#vinos"]` are inside the first viewport, and there are no console errors.
- [ ] **Step 2:** Run `tests/run-e2e.sh tests/e2e/smoke.mjs`. Expected: PASS on the current page.
- [ ] **Step 3:** Commit `test: e2e harness and noindex header`.

### Task 2: Living hover layer and intercom hardening

**Files:** Modify `index.html` (CSS and inline script). Test: `tests/e2e/hover.mjs`.

**Interfaces:**
- Produces: CSS custom properties `--px`, `--py` (pointer position -1..1) set on `.hero` by one rAF-throttled `pointermove` listener. Any element with `data-live` reacts to them. `:focus-visible` mirrors `:hover` everywhere.

- [ ] **Step 1:** Write the tests:
  - (a) Hovering `.plate` moves `.knob` by translateY ≥1px, and keyboard focus does the same.
  - (b) Clicking `#timbre` three times in 300 ms leaves `#portero` without `.speaking` after 8 s, and `aria-pressed` agrees with `door.open`.
  - (c) With `reducedMotion:'reduce'`, one click shows the open door within 100 ms.
  - (d) With JS disabled, `#historia-texto` text is visible.
- [ ] **Step 2:** Run and confirm (b) and (d) fail on the current page.
- [ ] **Step 3:** Implement:
  - pointer parallax on the door photo (max 8 px) and a sheen across the aluminium that follows the pointer;
  - a robot head tilt on `[data-live="robot"]`;
  - guarded timbre clicks: ignore while `speaking`, and clear timers on reset;
  - a no-JS default: `.door` gets the `open` class unless JS removes it at boot.
- [ ] **Step 4:** Run `hover.mjs`: PASS. Run `smoke.mjs`: PASS.
- [ ] **Step 5:** Commit `feat: living hover layer, timbre guards, no-JS story`.

### Task 3: Demo availability logic

**Files:** Create `js/slots.js` (an ES module that is also loadable in the browser). Test: `tests/slots.test.mjs` (`node --test`).

**Interfaces:**
- Produces: `slotsFor(experience: 'mercado'|'barra', from: Date, days = 14) -> Array<{date:'YYYY-MM-DD', time:'HH:MM', left:number, full:boolean}>`.
  - Sala ('mercado'): Tuesday to Saturday, times 20:00, 20:30, 21:00, 21:30, 22:00, 22:30, left = 6.
  - Barra ('barra'): Tuesday to Thursday 13:30, left counts down from 10 by a stable per-date hash (2–10).
  - The first available Friday 21:00 (sala) and the first Wednesday (barra) are always `full:true, left:0`.
  - Times use Europe/Madrid calendar dates.

- [ ] **Step 1:** Write the tests:
  - from Monday 2026-12-07, the first mercado slot is 2026-12-08 20:00;
  - from Sunday 2026-12-13, the list is non-empty and starts on Tuesday 2026-12-15;
  - barra never returns Monday, Friday, Saturday or Sunday;
  - exactly one full slot per experience in a 14-day window;
  - the same `from` gives deep-equal output (deterministic).
- [ ] **Step 2:** Run `node --test tests/`. Expected: FAIL (module missing).
- [ ] **Step 3:** Implement `slotsFor`.
- [ ] **Step 4:** `node --test tests/`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: demo availability slots`.

### Task 4: Reservar walk (portal → escalera → mesa)

**Files:** Create `js/reservar.js`. Modify `index.html` (add the `#reservar` section: a plain form for no-JS plus the stage markup). Test: `tests/e2e/reservar.mjs`.

**Interfaces:**
- Consumes: `slotsFor` (Task 3).
- Produces:
  - routes `#reservar/portal`, `#reservar/escalera`, `#reservar/mesa`, one `history.pushState` each;
  - sessionStorage key `pbi-demo-booking`: `{experience, guests, date, time, note, name, phone, ts}`;
  - `openReservar(stage?: string)` exported on `window.PBI`, also used by every Reservar link.

**Stage content:**
- **Portal:** pick the experience and guests (1–8 sala, 1–4 barra), set on a still of the street door.
- **Escalera:** date chips and time chips from `slotsFor`. Full slots are shown disabled and struck through with "completo". Then the note field with the label "Alergias o intolerancias (sala lo revisa con cocina)", name, and phone with the placeholder "600 000 000 (demo)".
- **Mesa:** a place card over `sala.webp` with name, guests, day/time and the note marked "pendiente de revisar con cocina", plus "Reserva de demostración · no se ha enviado nada". Buttons: "Ver los vinos" and "Volver al inicio".
- **Every stage:**
  - a progress rail portal · escalera · mesa (`aria-current="step"`);
  - a "Llamar" link `tel:+34600000000` with the visible label "Llamar (demo)";
  - a close (×) button with `aria-label="Cerrar"`;
  - focus trapped in the open stage, Esc closes, and focus returns to the opener;
  - stage changes via `document.startViewTransition` when supported, otherwise a 250 ms crossfade, none under reduced motion.

- [ ] **Step 1:** Write the tests:
  - full path: mercado, 2 guests, first slot, note "sésamo", name "Invitada Demo" → the mesa card contains "Invitada Demo", "2", "sésamo", "pendiente";
  - Back from mesa → escalera with the fields kept;
  - loading `/#reservar/mesa` in a fresh context → URL ends `#reservar/portal`;
  - a full slot button is disabled;
  - the URL never contains "Invitada" or the phone number;
  - at 320x568 the focused input's bounding box is inside the viewport;
  - JS disabled: the plain form and the "ejemplo" confirmation are visible.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `reservar.mjs` and `smoke.mjs`: PASS.
- [ ] **Step 5:** Commit `feat: reservar walk with demo slots`.

### Task 5: Sections, sample wine page and English essentials

**Files:** Modify `index.html`. Create `vinos/index.html`, `en/index.html`. Copy assets already in `assets/img`. Test: `tests/e2e/sections.mjs`.

**Section content (Spanish copy is the builder's, in the PRODUCT.md voice; no superlatives; Guía Repsol Recomendado 2026 is the only recognition):**
- **La experiencia:** keep the existing band. Add "how it works" in three plain lines: you choose company and length; the kitchen chooses the dishes; tell us allergies when booking. Price shown as "Menú de mercado · 48 € (precio de demo)".
- **Vente X 20:** a bar lunch of 5 market courses (aperitivo, entrante, pescado, carne, postre), 10 per day, Tuesday to Thursday midday, drinks apart. CTA opens `openReservar` with barra preselected.
- **Vinos teaser:** two columns, Por copas and Botellas, with the three fixture wines and prices aligned on tabular numerals. CTA "Abrir la carta de vinos" → `/vinos/`.
- **La casa:** three chapters, each one photo plus 1–2 sentences and a forward link:
  - El portal (`local.webp`)
  - El mercado (`ismael-delgado-cocinando.webp` plus dated dish photos: "Ejemplo de pase · fecha por confirmar")
  - La mesa (`sala.webp` crop with the robot)
  Robot caption: "Los robots de la casa los monta Ismael con objetos de siempre."
- **Tienda:** 8 robots, mug and 2 sweatshirts with prices. Hover tilts the robot (`data-live="robot"`). The button reads "Pregunta en sala" (no checkout).
- **Visítanos:** C. Azorín 8, Ronda, 18004 Granada; a map link to Google Maps for that address; hours "por confirmar (demo)"; access "por confirmar".
- **`/vinos/`:** the fixture list; a "Ver como lista impresa" print stylesheet; a "Muestra · fecha 9 dic 2026" stamp; B01 shown as available here (availability toggling is the TablaVista phase).
- **`/en/`:** book, visit and wine in English, linking back to `/#reservar/portal` and `/vinos/`.

- [ ] **Step 1:** Write the tests: every header nav anchor resolves to an element; every `img` has non-empty `alt` or `alt=""` with `aria-hidden` context; `/vinos/` contains "7 €", "32 €" and "34 €"; `/en/` has `lang="en"`; no horizontal overflow at 320 px on all three pages.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run all e2e: PASS.
- [ ] **Step 5:** Commit `feat: sections, sample wine list, English essentials`.

### Task 6: Photo-born clips and opt-in sound

**Files:** Create `assets/video/door.mp4` and `assets/video/table.mp4` (optional: `stove.mp4`), each with a poster `.webp` and a sidecar `.json` holding the source photo and exact prompt. Optional `assets/audio/buzz.mp3` and `click.mp3`. Modify `index.html`. Test: extend `hover.mjs` and `reservar.mjs`.

**Interfaces:**
- Consumes: the timbre open sequence (Task 2) and the mesa stage (Task 4).
- Produces: `playClip(el: HTMLVideoElement): Promise<void>`. Resolves immediately (still shown) under reduced motion, Save-Data, or a load/play error.

- [ ] **Step 1:** Generate the door clip from `local.webp` (camera static, the doors swing inward, warm light spills, no new objects) and the table clip from `sala.webp` (a slow dolly toward the table with the robot, nothing added). Use one generation per clip; do not repeat a generation to retry. Check each frame for invented details: reject any that adds or moves objects, text or people. Encode H.264 at ≤900 px, ≤1.2 MB, muted.
- [ ] **Step 2:** Write the tests:
  - under reduced motion no `video` plays;
  - with `video` load blocked by route abort, the door still opens and the mesa card still shows;
  - the clip starts only after a click;
  - the sound toggle `#sonido` defaults to `aria-pressed="false"` and no `audio.play()` happens before it is pressed.
- [ ] **Step 3:** Implement: the door clip plays inside `.door` after the dialogue, then the room still; the table clip plays on entering mesa, under the place card; the SFX play only when sound is on.
- [ ] **Step 4:** Run all e2e: PASS.
- [ ] **Step 5:** Commit `feat: photo-born clips with still fallback, opt-in sound`.

### Task 7: Deploy behind Access, finish review, docs

**Files:** Modify `.github/workflows/*.yml` only if needed (TABLAVISTA_SLUG stays empty until the TablaVista phase creates `portal-bajo-i-demo`). Create `.impeccable/surfaces` brief (direction contract) and `DESIGN.md` (via the documenter).

- [ ] **Step 1:** Create a Cloudflare Access application for `site-portal-bajo-i-demo.pages.dev` and `*.site-portal-bajo-i-demo.pages.dev`, with an allow policy for Marshal's email and an OTP login, using `$CLOUDFLARE_API_TOKEN`. Verify: `curl -sI https://site-portal-bajo-i-demo.pages.dev/` returns 302 to `cloudflareaccess.com`.
- [ ] **Step 2:** Push to main (pre-customer phase: authorized). Verify that the Actions deploy is green.
- [ ] **Step 3:** Run `impeccable first-viewport`, then `detect`, then the finish reviewer and the documenter. Apply one fix batch.
- [ ] **Step 4:** Run all tests again. Commit `docs: design system and direction contract`.
