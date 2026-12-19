// Wandernde Pille in der Navigation: sitzt unter dem aktuellen Tab,
// folgt der Maus und gleitet beim Seitenwechsel vom alten zum neuen Tab.
(function () {
  const nav = document.querySelector('nav');
  if (!nav) return;
  const STERN = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z"/></svg>';
  const pill = document.createElement('span');
  pill.className = 'nav-pill';
  pill.setAttribute('aria-hidden', 'true');
  pill.innerHTML = STERN;
  nav.appendChild(pill);

  // Logo: Unterschrift, notfalls das ganze Logo (damit die Pille nie wegen eines fehlenden Elements ausfällt)
  const logoText = nav.querySelector('.logo .sig') || nav.querySelector('.logo');
  // Aktiver Tab: markierter Link, sonst (Startseite) der Name „rexi"
  // Nur die Haupt-Tabs (nicht die Einträge im Commissions-Dropdown)
  const HAUPT = '.links > a, .links > .dd > a';
  const aktiv = [...nav.querySelectorAll(HAUPT)].find(a => a.classList.contains('aktiv')) || logoText;
  if (!aktiv) return;
  const ziele = [logoText, ...nav.querySelectorAll(HAUPT)].filter(Boolean);
  let drehung = 0;

  // Position relativ zur Leiste (auch wenn der Link in der Dropdown-Hülle steckt)
  function lage(el) { let x = 0, n = el; while (n && n !== nav) { x += n.offsetLeft; n = n.offsetParent; } return { x, w: el.offsetWidth }; }

  // Dropdown am Handy: erstes Antippen öffnet das Menü, zweites folgt dem Link
  const ohneHover = matchMedia('(hover: none)');
  nav.querySelectorAll('.dd').forEach(dd => {
    dd.firstElementChild.addEventListener('click', e => {
      if (ohneHover.matches && !dd.classList.contains('offen')) { e.preventDefault(); e.stopPropagation(); dd.classList.add('offen'); }
    });
  });
  document.addEventListener('click', e => nav.querySelectorAll('.dd.offen').forEach(dd => { if (!dd.contains(e.target)) dd.classList.remove('offen'); }));
  function setze(p, sofort) {
    if (sofort) { pill.style.transition = 'none'; pill.firstChild.style.transition = 'none'; }
    const alt = parseFloat(pill.dataset.x || p.x);
    drehung += (p.x - alt) / 2;
    pill.dataset.x = p.x;
    pill.style.width = p.w + 'px';
    pill.style.transform = `translateX(${p.x}px)`;
    pill.firstChild.style.transform = `rotate(${drehung}deg)`;
    if (sofort) { pill.offsetWidth; pill.style.transition = ''; pill.firstChild.style.transition = ''; }
  }
  const zuAktiv = () => setze(lage(aktiv));

  // Start: dort, wo die Pille auf der vorigen Seite saß, dann zum aktiven Tab gleiten
  let start = null;
  try { start = JSON.parse(sessionStorage.getItem('navPill')); } catch (e) {}
  setze(start && start.w ? start : lage(aktiv), true);
  pill.classList.add('an');
  requestAnimationFrame(() => requestAnimationFrame(zuAktiv));

  ziele.forEach(el => {
    const hover = el === logoText ? el.parentElement : el;
    hover.addEventListener('mouseenter', () => setze(lage(el)));
    hover.addEventListener('focus', () => setze(lage(el)));
    hover.addEventListener('click', () => {
      try { sessionStorage.setItem('navPill', JSON.stringify(lage(aktiv))); } catch (e) {}
    });
  });
  nav.addEventListener('mouseleave', zuAktiv);

  // ---------- Stern-Dive: Klick auf „rexi" → Stern fliegt auf einen zu, dann Startseite ----------
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const logo = nav.querySelector('.logo');
  const logoStern = logo && logo.querySelector('.sig-stern');
  const deckend = (w, h) => Math.hypot(w, h) * 9;  // so groß, dass die Sternmitte alles bedeckt

  function sternEbene(x, y, groesse) {
    const s = document.createElement('div');
    s.innerHTML = STERN;
    s.setAttribute('aria-hidden', 'true');
    s.style.cssText = `position:fixed;z-index:100;pointer-events:none;color:var(--cream);left:${x - groesse / 2}px;top:${y - groesse / 2}px;width:${groesse}px;height:${groesse}px`;
    s.firstChild.style.cssText = 'display:block;width:100%;height:100%';
    document.body.appendChild(s);
    return s;
  }

  // Sanfter Ersatz bei „Bewegung reduzieren": kein Zoom, kein Drehen, nur Überblenden mit kleinem Stern
  function sanfteDecke(sichtbar) {
    const d = document.createElement('div');
    d.setAttribute('aria-hidden', 'true');
    d.style.cssText = `position:fixed;inset:0;z-index:100;pointer-events:none;background:var(--night);opacity:${sichtbar ? 1 : 0};display:flex;align-items:center;justify-content:center;color:var(--cream)`;
    d.innerHTML = STERN;
    d.firstChild.style.cssText = 'display:block;width:44px;height:44px';
    document.body.appendChild(d);
    return d;
  }
  const kannAnimieren = typeof Element.prototype.animate === 'function';

  if (logo && logoStern && kannAnimieren) {
    logo.addEventListener('click', e => {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      try { sessionStorage.setItem('sternDive', ruhig ? 'sanft' : '1'); } catch (err) {}
      if (ruhig) {
        const d = sanfteDecke(false);
        d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-in', fill: 'forwards' })
          .onfinish = () => { location.href = logo.href; };
        return;
      }
      const r = logoStern.getBoundingClientRect();
      const s = sternEbene(r.left + r.width / 2, r.top + r.height / 2, r.width);
      logoStern.style.visibility = 'hidden';
      const faktor = deckend(innerWidth, innerHeight) / r.width;
      const flug = s.animate([
        { transform: 'scale(1) rotate(0deg)' },
        { transform: 'scale(2.2) rotate(40deg)', offset: .25 },
        { transform: `scale(${faktor}) rotate(180deg)` }
      ], { duration: 850, easing: 'cubic-bezier(.6, 0, .9, .4)', fill: 'forwards' });
      flug.onfinish = () => { location.href = logo.href; };
    });
  }

  // Ankunft auf der Startseite: aus dem Stern wieder „herausfliegen" (oder sanft aufblenden)
  let dive = null;
  try { dive = sessionStorage.getItem('sternDive'); sessionStorage.removeItem('sternDive'); } catch (err) {}
  if (dive && kannAnimieren && (ruhig || dive === 'sanft')) {
    const d = sanfteDecke(true);
    d.animate([{ opacity: 1 }, { opacity: 1, offset: .3 }, { opacity: 0 }], { duration: 650, easing: 'ease-out', fill: 'forwards' })
      .onfinish = () => d.remove();
  } else if (dive && kannAnimieren) {
    const decke = document.createElement('div');
    decke.style.cssText = 'position:fixed;inset:0;z-index:99;pointer-events:none;background:var(--cream)';
    document.body.appendChild(decke);
    const g = 40;
    const s = sternEbene(innerWidth / 2, innerHeight / 2, g);
    const faktor = deckend(innerWidth, innerHeight) / g;
    decke.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }).onfinish = () => decke.remove();
    s.animate([
      { transform: `scale(${faktor}) rotate(-180deg)` },
      { transform: 'scale(0) rotate(0deg)' }
    ], { duration: 750, easing: 'cubic-bezier(.1, .6, .3, 1)', fill: 'forwards' }).onfinish = () => s.remove();
  }
  window.addEventListener('resize', () => setze(lage(aktiv), true));
  // Handschrift lädt kurz nach: dann Breiten neu messen
  if (document.fonts) document.fonts.ready.then(zuAktiv);
})();
