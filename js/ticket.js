// "Tu reserva": a running ticket beside the booking walk. Reads the form only; js/reservar.js owns the walk.
(() => {
  const form = document.getElementById('res-form'), tk = document.getElementById('ticket');
  if (!form || !tk) return;
  const MENU = { mercado: ['Menú de mercado · sala', 48], barra: ['Vente X 20 · barra', 20] };
  const $ = id => document.getElementById(id);
  const val = n => form.querySelector(`input[name="${n}"]:checked`);
  function update() {
    const [name, price] = MENU[val('experiencia')?.value] || MENU.mercado;
    const n = +(val('personas')?.value || 2);
    const dia = val('fecha'), hora = val('hora');
    $('tk-exp').textContent = name;
    $('tk-pers').textContent = `${n} ${n === 1 ? 'persona' : 'personas'}`;
    $('tk-dia').textContent = dia ? dia.closest('label').textContent.replace(/\s+/g, ' ').trim() : 'se elige en la escalera';
    $('tk-hora').textContent = hora ? hora.value : '—';
    $('tk-tot').textContent = `${n * price} € (${n} × ${price} €)`;
  }
  form.addEventListener('change', update);
  // Day and time chips are re-rendered by the walk without a change event.
  new MutationObserver(update).observe(form, { childList: true, subtree: true });
  addEventListener('hashchange', () => setTimeout(update));
  update();
})();
