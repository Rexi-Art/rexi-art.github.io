/* Großansicht zum Durchblättern (Galerie und Prices)
   Aufruf: Grossansicht.oeffnen(liste, nr)
   liste: [{ bild, alt, titel, art }], nr: welches Bild zuerst
   Bedienung: Pfeile links/rechts, Pfeiltasten, Wischen am Handy, Vorschaubilder unten, Esc oder Klick daneben schließt. */
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const PFEIL = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  let box, liste = [], nr = 0, vorher = null;

  function bauen() {
    box = document.createElement('div');
    box.className = 'blick'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Picture');
    box.innerHTML =
      `<button class="blick-zu" aria-label="Close">✕</button>` +
      `<button class="blick-pfeil links" aria-label="Previous picture">${PFEIL('M15 5l-7 7 7 7')}</button>` +
      `<figure class="blick-bild"><img alt=""><figcaption></figcaption></figure>` +
      `<button class="blick-pfeil rechts" aria-label="Next picture">${PFEIL('M9 5l7 7-7 7')}</button>` +
      `<div class="blick-leiste"></div>`;
    document.body.appendChild(box);
    box.addEventListener('click', e => {
      if (e.target.closest('.blick-pfeil.links')) return gehe(nr - 1);
      if (e.target.closest('.blick-pfeil.rechts')) return gehe(nr + 1);
      const v = e.target.closest('.blick-leiste button'); if (v) return gehe(+v.dataset.i);
      if (e.target.closest('.blick-bild img, .blick-leiste')) return;
      schliessen();
    });
    document.addEventListener('keydown', e => {
      if (!box.classList.contains('offen')) return;
      if (e.key === 'Escape') schliessen();
      else if (e.key === 'ArrowLeft') gehe(nr - 1);
      else if (e.key === 'ArrowRight') gehe(nr + 1);
    });
    // Wischen am Handy
    let x0 = null;
    box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', e => {
      if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) gehe(nr + (dx < 0 ? 1 : -1));
    });
  }

  function gehe(i) {
    if (!liste.length) return;
    nr = (i + liste.length) % liste.length;
    const w = liste[nr], img = box.querySelector('.blick-bild img');
    img.classList.remove('neu'); void img.offsetWidth; img.classList.add('neu');
    img.src = w.bild; img.alt = w.alt || '';
    box.querySelector('figcaption').innerHTML = `${esc(w.titel)}${w.art ? `<b>${esc(w.art)}</b>` : ''}<span>${nr + 1} / ${liste.length}</span>`;
    box.querySelectorAll('.blick-leiste button').forEach((b, k) => b.classList.toggle('an', k === nr));
    const an = box.querySelector('.blick-leiste .an'); if (an) an.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  function oeffnen(l, i) {
    if (!box) bauen();
    liste = l; vorher = document.activeElement;
    const mehrere = liste.length > 1;
    box.classList.toggle('einzeln', !mehrere);
    box.querySelector('.blick-leiste').innerHTML = mehrere
      ? liste.map((w, k) => `<button data-i="${k}" aria-label="${esc(w.titel)}"><img src="${esc(w.bild)}" alt="" loading="lazy"></button>`).join('') : '';
    box.classList.add('offen'); document.documentElement.classList.add('blick-auf');
    gehe(i || 0);
    box.querySelector('.blick-zu').focus();
  }

  function schliessen() {
    box.classList.remove('offen'); document.documentElement.classList.remove('blick-auf');
    if (vorher && vorher.focus) vorher.focus();
  }

  window.Grossansicht = { oeffnen };
})();
