// ✦ Commission-Status auf allen Seiten ✦
// Umschalten über den Knopf in der Atelier-App. Die App schreibt status.json und den Wert unten.
// Der Wert unten wird sofort angezeigt. Danach holt die Seite status.json immer frisch (ohne Zwischenspeicher)
// und prüft jede Minute nach, damit ein Umschalten nach ca. 1 Minute überall ankommt, auch auf offenen Seiten.
const COMMISSIONS_OFFEN = false;

(function () {
  const css = document.createElement('style');
  css.textContent = `
    a.status.zu, .offen-knopf.zu { animation: none !important; color: var(--cream-dim); border-color: rgba(236,223,191,.35); }
    a.status.zu::before, .offen-knopf.zu i { animation: none !important; color: var(--cream-dim); background: var(--cream-dim); box-shadow: none; }
    .offen-knopf.zu span { color: var(--cream-dim); }
    .zu-hinweis { margin: 18px 0; padding: 14px 18px; border: 1.5px dashed rgba(236,223,191,.35); border-radius: 16px; color: var(--cream-dim); font-style: italic; }`;
  document.head.appendChild(css);

  // Originale (offen) merken, damit in beide Richtungen umgeschaltet werden kann
  const badges = [...document.querySelectorAll('a.status')].map(a => ({ a, text: a.textContent, href: a.getAttribute('href'), title: a.title }));
  const knopf = document.querySelector('.offen-knopf');
  const knopfOrig = knopf && { html: knopf.innerHTML, href: knopf.getAttribute('href') };
  const satz = document.querySelector('[data-offen-satz]');
  const satzOrig = satz && satz.textContent;
  const form = document.querySelector('[data-formular]');
  const kontakt = badges.length && badges[0].href.startsWith('/') ? '/contact.html' : 'contact.html';  // 404-Seite nutzt Pfade mit /
  let jetzt = true;

  function setze(offen) {
    if (offen === jetzt) return; jetzt = offen;
    badges.forEach(b => {
      b.a.classList.toggle('zu', !offen);
      b.a.textContent = offen ? b.text : 'Commissions closed';
      b.a.setAttribute('href', offen ? b.href : kontakt);
      b.a.title = offen ? b.title : 'Commissions are closed right now';
    });
    if (knopf) {
      knopf.classList.toggle('zu', !offen);
      knopf.setAttribute('href', offen ? knopfOrig.href : kontakt);
      knopf.innerHTML = offen ? knopfOrig.html : '<i aria-hidden="true"></i>Commissions closed <span>· say hi ✦</span>';
    }
    if (satz) satz.textContent = offen ? satzOrig : 'Commissions are closed right now, but feel free to say hi!';
    const alt = document.querySelector('.zu-hinweis'); if (alt) alt.remove();
    if (form && !offen) form.insertAdjacentHTML('beforebegin', '<p class="zu-hinweis">Commissions are closed right now ✦ You can still send a request, but I can only start once they open again. Questions? Message me on the <a href="' + kontakt + '">contact page</a>.</p>');
  }
  setze(COMMISSIONS_OFFEN);

  // Frisch nachfragen: beim Laden, jede Minute (nur wenn die Seite sichtbar ist) und beim Zurückkommen in den Tab
  function pruefe() {
    if (document.hidden) return;
    fetch('/status.json?t=' + Date.now(), { cache: 'no-store' })
      .then(r => r.ok ? r.json() : null).then(s => { if (s && typeof s.offen === 'boolean') setze(s.offen); }).catch(() => {});
  }
  pruefe(); setInterval(pruefe, 60000);
  document.addEventListener('visibilitychange', pruefe);
})();
