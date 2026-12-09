// ONE CARTA, EVERY SURFACE: the wine carta for this site, live from TablaVista (api-menu), normalised once.
// window.WINES (js/wines-fallback.js) is the embedded copy used when the feed cannot be reached.
// Sample data for the demo: La Higuera's carta until Portal Bajo i's own is published.
window.PBI_CARTA = (() => {
  const FEED = 'https://api-menu.nexogrx.es/menu/la-higuera-demo/all';
  // Carta order: sparkling, white, orange, rosé, red, fortified, sweet. Unknown styles go last.
  const ORDER = ['Espumosos', 'Blancos', 'Naranjas', 'Rosados', 'Tintos', 'Generosos', 'Dulces'];
  const rank = c => { const i = ORDER.indexOf(c); return i < 0 ? ORDER.length : i; };
  const inOrder = gs => [...gs].sort((a, b) => rank(a.cat) - rank(b.cat));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const eur = v => v == null ? '' : v.toLocaleString('es-ES', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';

  // Feed → [{cat, n, wines}]: in-stock bottles with a price, cheapest first.
  function fromFeed(cats) {
    return inOrder((cats || []).map(c => ({
      cat: c.name, n: (c.items || []).length,
      wines: (c.items || []).filter(w => w.in_stock !== false && w.price_bottle_eur != null)
        .sort((a, b) => a.price_bottle_eur - b.price_bottle_eur)
        .map(w => ({ name: w.name, producer: w.producer, vintage: w.vintage, grape: w.grape, do: w.appellation?.name,
          bottle: w.price_bottle_eur, glass: w.price_glass_eur, c: w.cuerpo, a: w.acidez, t: w.tanino })),
    })).filter(g => g.wines.length));
  }

  function load() {
    const ctl = new AbortController(); setTimeout(() => ctl.abort(), 6000);
    return fetch(FEED, { signal: ctl.signal })
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(d => { const g = fromFeed(d.wine_categories); if (!g.length) throw new Error('empty carta'); return g; });
  }

  return { load, fallback: () => inOrder(window.WINES || []), esc, eur };
})();
