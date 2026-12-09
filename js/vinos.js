// La caja de vinos: one LP per wine style, the bottles on the back cover.
// ONE CARTA, EVERY SURFACE: the carta loads live from TablaVista (api-menu). window.WINES (js/wines-fallback.js)
// is the embedded copy shown first and kept if the feed cannot be reached.
// Sample data for the demo: La Higuera's carta until Portal Bajo i's own is published.
(() => {
  const FEED = 'https://api-menu.nexogrx.es/menu/la-higuera-demo/all';
  const PER_LP = 10, MIN_STYLE = 5;
  const SKIN = { Blancos: ['#efe6bf', '#2b2a1c'], Rosados: ['#f0b9a6', '#4a1d14'], Espumosos: ['#1d1f22', '#e8dcb4'], Tintos: ['#5a1420', '#f1d9c8'],
    Naranjas: ['#e3782c', '#2a1606'], Generosos: ['#b67a2c', '#1f1206'], Dulces: ['#2e1a12', '#e9b97a'] };
  const SPARE = [['#c9d3c0', '#1d2a18'], ['#d7cde6', '#251a35'], ['#e8e2d4', '#1b1a18']];
  const vinos = document.getElementById('vinos'), crate = document.getElementById('crate'), bk = document.getElementById('back');
  // Carta order: sparkling first, then white, orange, rosé, red, fortified, sweet. Unknown styles go last.
  const ORDER = ['Espumosos', 'Blancos', 'Naranjas', 'Rosados', 'Tintos', 'Generosos', 'Dulces'];
  const rank = c => { const i = ORDER.indexOf(c); return i < 0 ? ORDER.length : i; };
  const inOrder = gs => [...gs].sort((a, b) => rank(a.cat) - rank(b.cat));
  let groups = inOrder(window.WINES || []), openIdx = -1;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const eur = v => v == null ? '' : v.toLocaleString('es-ES', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
  const skin = (cat, i) => SKIN[cat] || SPARE[i % SPARE.length];
  const bars = (lbl, n) => !n ? '' : `<span>${lbl} ${[1, 2, 3, 4, 5].map(k => `<i class="${k <= n ? 'f' : ''}"></i>`).join('')}</span>`;

  // Feed → crate: styles with at least MIN_STYLE bottles; up to PER_LP in-stock bottles spread across the price range.
  function fromFeed(cats) {
    return (cats || []).filter(c => (c.items || []).length >= MIN_STYLE).map(c => {
      const ok = c.items.filter(w => w.in_stock !== false && w.price_bottle_eur != null).sort((a, b) => a.price_bottle_eur - b.price_bottle_eur);
      const k = Math.min(PER_LP, ok.length);
      const pick = Array.from({ length: k }, (_, j) => ok[Math.round(j * (ok.length - 1) / Math.max(1, k - 1))]);
      return { cat: c.name, n: c.items.length, wines: pick.map(w => ({ name: w.name, producer: w.producer, vintage: w.vintage, grape: w.grape,
        do: w.appellation?.name, bottle: w.price_bottle_eur, glass: w.price_glass_eur, c: w.cuerpo, a: w.acidez, t: w.tanino })) };
    }).filter(g => g.wines.length);
  }

  const cover = (g, i) => `<span class="cover"><span class="b">b°_i</span><span class="w">${esc(g.cat.toLowerCase())}</span><span class="v">${g.n} vinos</span></span>`;

  function render() {
    crate.style.setProperty('--n', groups.length);
    crate.innerHTML = groups.map((g, i) => {
      const [bg, fg] = skin(g.cat, i);
      return `<button class="lp" style="--i:${i};--bg:${bg};--fg:${fg}" type="button" aria-expanded="${i === openIdx}" aria-controls="back" data-i="${i}" aria-label="${esc(g.cat)}: ${g.wines.length} botellas">${cover(g, i)}</button>`;
    }).join('');
    if (openIdx >= groups.length) openIdx = -1;
    showBack();
  }

  function showBack() {
    if (openIdx < 0) { bk.hidden = true; bk.innerHTML = ''; return; }
    const g = groups[openIdx], [bg, fg] = skin(g.cat, openIdx);
    bk.innerHTML = `<div class="mini" style="--bg:${bg};--fg:${fg}">${cover(g, openIdx)}</div><div><h3>${esc(g.cat)}<small>${g.wines.length} de ${g.n} botellas</small></h3><ol>${g.wines.map((w, j) =>
      `<li><span class="n">${String(j + 1).padStart(2, '0')}</span><span><span class="nm">${esc(w.name)}</span><span class="meta">${esc([w.producer, w.vintage, w.grape, w.do].filter(Boolean).join(' · '))}</span><span class="vu">${bars('cuerpo', w.c)}${bars('acidez', w.a)}${bars('tanino', w.t)}</span></span><span class="pr">${eur(w.bottle)}${w.glass ? `<small>copa ${eur(w.glass)}</small>` : ''}</span></li>`).join('')}</ol></div>`;
    bk.hidden = false;
  }

  crate.addEventListener('click', e => {
    const b = e.target.closest('.lp'); if (!b) return;
    const i = +b.dataset.i;
    openIdx = openIdx === i ? -1 : i;
    crate.querySelectorAll('.lp').forEach(x => x.setAttribute('aria-expanded', +x.dataset.i === openIdx));
    showBack();
  });

  render();
  const ctl = new AbortController(); setTimeout(() => ctl.abort(), 6000);
  fetch(FEED, { signal: ctl.signal })
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(d => {
      const live = fromFeed(d.wine_categories);
      if (!live.length) return;
      groups = inOrder(live); openIdx = -1; render();
      vinos.dataset.src = 'live';
    })
    .catch(() => { vinos.dataset.src = 'fallback'; });
})();
