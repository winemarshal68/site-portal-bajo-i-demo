// Reservar walk: portal → escalera → mesa. Demo only: nothing leaves the browser.
// State lives in sessionStorage; nothing personal ever goes in the URL.
import { slotsFor } from './slots.js';

const KEY = 'pbi-demo-booking';
const STAGES = ['portal', 'escalera', 'mesa'];
const root = document.documentElement;
const sec = document.getElementById('reservar');
const form = document.getElementById('res-form');
const $ = s => sec.querySelector(s);
const stageEl = n => sec.querySelector(`[data-stage="${n}"]`);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmtDay = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const fmtChip = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const day = iso => new Date(iso + 'T12:00:00Z');

let opener = null, current = null, preHash = '';

const load = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = patch => { const b = { ...load(), ...patch }; sessionStorage.setItem(KEY, JSON.stringify(b)); return b; };
const radio = name => form.querySelector(`input[name="${name}"]:checked`)?.value;
const experience = () => radio('experiencia') || 'mercado';

// La barra seats at most 4: hide 5–8 and clamp, whichever stage we are on.
function syncExp() {
  const barra = experience() === 'barra';
  sec.classList.toggle('barra-mode', barra);
  if (barra && +radio('personas') > 4) form.querySelector('input[name="personas"][value="4"]').checked = true;
}

function renderDates() {
  const exp = experience();
  syncExp();
  const slots = slotsFor(exp);
  const byDate = Map.groupBy ? Map.groupBy(slots, s => s.date) : slots.reduce((m, s) => m.set(s.date, [...(m.get(s.date) || []), s]), new Map());
  const b = load();
  const dates = $('.dates');
  dates.querySelectorAll('label:not(.nojs)').forEach(l => l.remove());
  for (const [date, list] of byDate) {
    const allFull = list.every(s => s.full);
    const label = document.createElement('label');
    label.innerHTML = `<input type="radio" name="fecha" value="${date}"${allFull ? ' disabled' : ''}><span>${fmtChip.format(day(date))}${allFull ? ' <small>completo</small>' : ''}</span>`;
    dates.append(label);
  }
  const pick = [...dates.querySelectorAll('input[name="fecha"]:not(:disabled)')].find(i => i.value === b.date)
    || dates.querySelector('input[name="fecha"]:not(:disabled)');
  if (pick) pick.checked = true;
  renderTimes(slots);
}

function renderTimes(slots = slotsFor(experience())) {
  const date = radio('fecha');
  const times = $('.times');
  const keep = radio('hora') || load().time;
  times.querySelectorAll('label:not(.nojs)').forEach(l => l.remove());
  for (const s of slots.filter(s => s.date === date)) {
    const label = document.createElement('label');
    const extra = s.full ? ' <small>completo</small>' : experience() === 'barra' ? ` <small>quedan ${s.left}</small>` : '';
    label.innerHTML = `<input type="radio" name="hora" value="${s.time}"${s.full ? ' disabled' : ''}><span>${s.time}${extra}</span>`;
    times.append(label);
  }
  const pick = [...times.querySelectorAll('input:not(:disabled)')].find(i => i.value === keep);
  if (pick) pick.checked = true;
}

function renderCard(b) {
  const exp = b.experience === 'barra' ? 'Vente X 20 · barra' : 'Menú de mercado';
  $('.pc-mesa').textContent = `Mesa para ${b.guests}`;
  $('.pc-exp').textContent = exp;
  $('.pc-name').textContent = b.name;
  $('.pc-when').textContent = `${fmtDay.format(day(b.date))} · ${b.time}`;
  $('.pc-note').textContent = b.note ? `Nota: ${b.note} · pendiente de revisar con cocina` : 'Sin alergias indicadas · sala lo confirmará contigo';
}

function photoFor(stage) {
  if (stage === 'escalera' && experience() === 'barra') return 'barra';
  return stage;
}

function show(stage) {
  const b = load();
  if (stage === 'mesa' && !b.ts) return history.replaceState(history.state, '', '#reservar/portal'), show('portal');
  const apply = () => {
    syncExp();
    for (const n of STAGES) stageEl(n).hidden = n !== stage;
    sec.querySelectorAll('.rail li').forEach(li => {
      const i = STAGES.indexOf(li.dataset.step), c = STAGES.indexOf(stage);
      li.toggleAttribute('aria-current', i === c); if (i === c) li.setAttribute('aria-current', 'step');
      li.classList.toggle('done', i < c);
    });
    sec.dataset.stage = stage;
    const ph = photoFor(stage);
    sec.querySelectorAll('.res-photo img').forEach(img => img.classList.toggle('on', img.dataset.for === ph));
    $('.res-h').textContent = stage === 'mesa' ? 'Ya tienes mesa.' : 'Reservar';
    if (stage === 'escalera') renderDates();
    if (stage === 'mesa') renderCard(b);
    // Focus after the stage is in the DOM: the chosen day on escalera, the card on mesa.
    const st = stageEl(stage);
    const target = stage === 'mesa' ? st : stage === 'escalera'
      ? st.querySelector('input[name=fecha]:checked, input[name=fecha]:not(:disabled)')
      : st.querySelector('input:checked, input, button');
    requestAnimationFrame(() => target?.focus({ preventScroll: stage === 'portal' }));
  };
  const first = current === null;
  current = stage;
  sec.dataset.ready = '';
  const settled = () => { if (current === stage) sec.dataset.ready = stage; };
  if (!first && !reduce && document.startViewTransition) document.startViewTransition(apply).finished.finally(settled); else { apply(); settled(); }
}

function open(stage) {
  if (!root.classList.contains('res-open')) {
    opener = opener || document.activeElement;
    root.classList.add('res-open');
    document.querySelectorAll('body > header, body > main, body > footer').forEach(el => el.inert = true);
  }
  show(stage);
}

// One teardown for every way out (×, Escape, "Volver al inicio", browser Back).
function teardown() {
  current = null;
  root.classList.remove('res-open');
  document.querySelectorAll('body > header, body > main, body > footer').forEach(el => el.inert = false);
  const o = opener; opener = null;
  if (o && o.isConnected) o.focus({ preventScroll: true });
}

// Walk entries carry {pbi: n}, n = how many walk entries deep. Closing goes back past all of them,
// so Back afterwards leaves the site instead of reopening the walk.
const depth = () => history.state?.pbi || 0;
function go(stage) { history.pushState({ pbi: depth() + 1 }, '', '#reservar/' + stage); route(); }
function close() {
  if (depth()) history.go(-depth()); // hashchange → route → teardown
  else { history.replaceState(null, '', preHash || location.pathname + location.search); teardown(); }
}

function route() {
  const m = location.hash.match(/^#reservar(?:\/(\w+))?$/);
  if (!m) { if (root.classList.contains('res-open')) teardown(); return; }
  const stage = STAGES.includes(m[1]) ? m[1] : 'portal';
  if (!depth()) { // opened from a link or a typed URL: put the plain page underneath the walk
    history.replaceState(null, '', location.pathname + location.search);
    history.pushState({ pbi: 1 }, '', '#reservar/' + stage);
  } else if (!m[1]) history.replaceState(history.state, '', '#reservar/portal');
  open(stage);
}

// Every Reservar link opens the walk; data-exp preselects an experience.
document.addEventListener('click', e => {
  const a = e.target.closest('a[href="#reservar"]');
  if (!a) return;
  e.preventDefault();
  opener = a;
  if (!location.hash.startsWith('#reservar')) preHash = location.hash;
  if (a.dataset.exp) { const r = form.querySelector(`input[name="experiencia"][value="${a.dataset.exp}"]`); if (r) r.checked = true; }
  history.pushState({ pbi: 1 }, '', '#reservar/portal');
  route();
});

form.addEventListener('change', e => {
  if (e.target.name === 'experiencia') { save({ experience: experience(), date: null, time: null }); renderDates(); }
  if (e.target.name === 'fecha') renderTimes();
});

$('[data-stage="portal"] .next').addEventListener('click', () => {
  save({ experience: experience(), guests: +(radio('personas') || 2) });
  go('escalera');
});
// Back one stage; if the walk started here (typed URL), step to portal without leaving the site.
$('[data-stage="escalera"] .back').addEventListener('click', () => {
  if (depth() > 1) history.back();
  else { history.replaceState(history.state, '', '#reservar/portal'); route(); }
});

form.addEventListener('submit', e => {
  e.preventDefault();
  const err = $('#res-err');
  const name = $('#res-nombre').value.trim(), phone = $('#res-tel').value.trim();
  const date = radio('fecha'), time = radio('hora');
  const missing = !date || !time ? 'Elige un día y una hora.' : !name ? 'Falta tu nombre.' : !phone ? 'Falta un teléfono.' : '';
  err.hidden = !missing; err.textContent = missing;
  if (missing) return (!date || !time ? $('.dates input') : !name ? $('#res-nombre') : $('#res-tel'))?.focus();
  save({ experience: experience(), guests: +(radio('personas') || 2), date, time, note: $('#res-nota').value.trim(), name, phone, ts: Date.now() });
  go('mesa');
});

$('.close').addEventListener('click', close);
$('.home').addEventListener('click', e => { e.preventDefault(); close(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('res-open')) close(); });

// Restore fields from an earlier visit this session.
const saved = load();
if (saved.experience) { const r = form.querySelector(`input[name="experiencia"][value="${saved.experience}"]`); if (r) r.checked = true; }
if (saved.guests) { const r = form.querySelector(`input[name="personas"][value="${saved.guests}"]`); if (r) r.checked = true; }
for (const [id, k] of [['res-nota', 'note'], ['res-nombre', 'name'], ['res-tel', 'phone']]) if (saved[k]) $('#' + id).value = saved[k];

window.PBI = Object.assign(window.PBI || {}, { openReservar: (stage = 'portal') => { if (!location.hash.startsWith('#reservar')) preHash = location.hash; go(stage); } });
addEventListener('hashchange', route);
route();
