<!-- impeccable:product-schema 3 -->
# Portal Bajo i · private prospect demo

## Purpose
A private NexoGRX pitch for Ismael Delgado, chef-owner of Portal Bajo i (C. Azorín 8, Ronda, 18004 Granada). One evening told across three connected surfaces: the restaurant's website, the TablaVista guest wine list and staff view, and an isolated Odoo till. Source of truth for evidence: `../elbajoi.com/dossier/`.

## Users and jobs
- **Ismael and his sala team** (the audience of the pitch): see their own restaurant, recognise its story, and see the first service problem solved.
- **Guests** (the people the surfaces serve): a first-time visitor, often arriving by recommendation, understands the idea in seconds, reserves, and at the table reads the wine list with prices and availability without waiting for the single printed copy.
- **Sala staff**: see the booking and the dietary note, mark a bottle unavailable, offer a substitute, and keep the private course sequence.

## Mechanism
Market cooking with a largely blind tasting: guests choose the company and how far to extend the menu, and the kitchen chooses the dishes. The site must explain the experience while keeping the dishes a surprise. The wine list is the one thing guests should be able to open immediately.

## Constraints and truth
- Spanish first. English covers guest essentials: booking, visit and wine.
- Desktop and phone carry equal weight (Marshal, 2026-12-09). Reservar and Vinos must be within reach before scrolling on both.
- All bookings, prices, stock, contacts and the till are synthetic and labelled as demo. Prices from the fixture: Menú de mercado €48, Blanco de la casa A €32, Blanco de la casa B €34, Tinto de la casa A 125 ml €7. The receipt is €137.
- Unconfirmed venue facts (hours, tasting price, capacity, access) are shown as labelled demo values.
- Venue photos from the saved site are allowed in this private demo for Ismael (Marshal, 2026-12-09). Clearance is pending, and no public use is allowed before approval.
- Use the vector wordmark `assets/portal-bajo-i.svg` from the original artwork.
- Hosting: an unlisted Cloudflare Pages site, noindex, gated by Cloudflare Access.
- Accessibility: the story interaction is keyboard-operable and readable without JavaScript or motion, with visible focus, legible prices and no background audio.

## Voice
Warm, plain and a little playful, in the household voice of a childhood building ("baja, que está la comida"). Use no superlatives and invent no awards. Guía Repsol Recomendado 2026 is the only recognition that is safe to state.

## Platform
web

## Stack
Plain static HTML/CSS/JS, single site, no framework or bundler (NexoGRX `site-*` rule). Delegated to Claude.
