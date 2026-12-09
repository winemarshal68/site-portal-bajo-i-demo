// /vinos/: the whole carta as a printable list, every in-stock bottle by style. Data: js/carta.js.
(() => {
  const { load, fallback, esc, eur } = window.PBI_CARTA;
  const main = document.getElementById('carta');
  const id = c => 'e-' + c.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-');

  function render(gs) {
    document.getElementById('idx').innerHTML = gs.map(g =>
      `<li><a href="#${id(g.cat)}">${esc(g.cat)} <small>${g.wines.length}</small></a></li>`).join('');
    document.getElementById('list').innerHTML = gs.map(g => `<section class="estilo" id="${id(g.cat)}" data-cat="${esc(g.cat)}" aria-labelledby="h-${id(g.cat)}">
      <h2 id="h-${id(g.cat)}">${esc(g.cat)} <small>${g.wines.length} ${g.wines.length === 1 ? 'botella' : 'botellas'}</small></h2>
      <ol>${g.wines.map(w => `<li><span><span class="nm">${esc(w.name)}</span><span class="meta">${esc([w.producer, w.vintage, w.grape, w.do].filter(Boolean).join(' · '))}</span></span><span class="pr">${eur(w.bottle)}${w.glass ? `<small>copa ${eur(w.glass)}</small>` : ''}</span></li>`).join('')}</ol>
    </section>`).join('');
  }

  render(fallback());
  load().then(gs => { render(gs); main.dataset.src = 'live'; }).catch(() => { main.dataset.src = 'fallback'; });
  document.querySelector('.print').addEventListener('click', () => print());
})();
