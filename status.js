// ✦ ZENTRALER SCHALTER für den Commission-Status auf allen Seiten ✦
// true  = "Commissions open"  (Badge leuchtet, Knöpfe führen zum Formular)
// false = "Commissions closed" (Badge grau, Knöpfe führen zur Kontaktseite, Hinweis auf der Request-Seite)
// Nach dem Ändern: ?v= bei status.js in allen 6 Seiten hochzählen und hochladen.
const COMMISSIONS_OFFEN = false;

(function () {
  if (COMMISSIONS_OFFEN) return;
  const css = document.createElement('style');
  css.textContent = `
    a.status.zu, .offen-knopf.zu { animation: none !important; color: var(--cream-dim); border-color: rgba(236,223,191,.35); }
    a.status.zu::before, .offen-knopf.zu i { animation: none !important; color: var(--cream-dim); background: var(--cream-dim); box-shadow: none; }
    .offen-knopf.zu span { color: var(--cream-dim); }
    .zu-hinweis { margin: 18px 0; padding: 14px 18px; border: 1.5px dashed rgba(236,223,191,.35); border-radius: 16px; color: var(--cream-dim); font-style: italic; }`;
  document.head.appendChild(css);

  document.querySelectorAll('a.status').forEach(a => {
    a.classList.add('zu'); a.textContent = 'Commissions closed'; a.href = 'contact.html'; a.title = 'Commissions are closed right now';
  });
  const knopf = document.querySelector('.offen-knopf');
  if (knopf) { knopf.classList.add('zu'); knopf.href = 'contact.html'; knopf.innerHTML = '<i aria-hidden="true"></i>Commissions closed <span>· say hi ✦</span>'; }
  const satz = document.querySelector('[data-offen-satz]');
  if (satz) satz.textContent = 'Commissions are closed right now, but feel free to say hi!';
  // Request-Seite: Hinweis über dem Formular
  const form = document.querySelector('[data-formular]');
  if (form) form.insertAdjacentHTML('beforebegin', '<p class="zu-hinweis">Commissions are closed right now ✦ You can still send a request, but I can only start once they open again. Questions? Message me on the <a href="contact.html">contact page</a>.</p>');
})();
