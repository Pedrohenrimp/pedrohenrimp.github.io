// Pedro Mendes, portfolio. Everything here is optional: the pages work without it.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // copy the e-mail address
  const copy = $('[data-copy]');
  if (copy && navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(copy.dataset.copy); copy.textContent = 'Email copied'; }
      catch { copy.textContent = copy.dataset.copy; }
      setTimeout(() => { copy.textContent = 'Copy email'; }, 2500);
    });
  }

  // keep the current game in sight in the header of small screens
  const here = $('.bar-game nav [aria-current]');
  if (here) { const n = here.parentElement; n.scrollLeft = here.offsetLeft - n.offsetLeft - (n.clientWidth - here.offsetWidth) / 2; }

  // mark the section being read in the index
  const links = new Map($$('.index a').map((a) => [a.hash.slice(1), a]));
  if (links.size && 'IntersectionObserver' in window) {
    const seen = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)));
      const now = [...links.keys()].find((id) => seen.has(id));
      if (now) links.forEach((a, id) => (id === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    }, { rootMargin: '-96px 0px -55% 0px' });
    links.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
  }

  // enlarge a screen, and go through all the screens of the page
  const shots = $$('a.zoom');
  if (shots.length && 'HTMLDialogElement' in window) {
    const box = document.createElement('dialog');
    box.className = 'lb';
    box.setAttribute('aria-label', 'Screens of the game');
    box.innerHTML = '<div class="lb-bar"><span aria-live="polite"></span><button type="button" data-do="close">Close</button></div><div class="lb-pic"><img alt=""></div><div><p></p><div class="lb-nav"><button type="button" data-do="prev">Previous</button><button type="button" data-do="next">Next</button></div></div>';
    document.body.append(box);
    const img = $('img', box); const text = $('p', box); const count = $('span', box);
    let at = 0;
    const show = (i) => {
      at = (i + shots.length) % shots.length;
      const a = shots[at]; const pic = $('img', a);
      img.src = a.href; img.alt = pic.alt; img.width = a.dataset.w; img.height = a.dataset.h;
      text.textContent = a.dataset.cap || pic.alt;
      count.textContent = `${at + 1} of ${shots.length}`;
    };
    const act = { close: () => box.close(), prev: () => show(at - 1), next: () => show(at + 1) };
    shots.forEach((a, i) => a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); show(i); box.showModal();
    }));
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) act[b.dataset.do](); else if (e.target !== img) box.close();
    });
    box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') act.prev(); if (e.key === 'ArrowRight') act.next(); });
    box.addEventListener('close', () => { shots[at].focus({ preventScroll: true }); shots[at].scrollIntoView({ block: 'nearest' }); });
    let x0 = null;
    box.addEventListener('touchstart', (e) => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    box.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const d = e.changedTouches[0].clientX - x0;
      if (Math.abs(d) > 48) (d > 0 ? act.prev : act.next)();
      x0 = null;
    });
  }

  // the planet of a game flies from one page to the next, where the browser supports it
  const name = (el) => { if (el) el.style.viewTransitionName = 'planet'; };
  const calm = (t) => { t.ready.catch(() => {}); t.finished.catch(() => {}); };  // a skipped transition is not an error
  const key = (url) => { const m = new URL(url, location.href).pathname.split('/').pop().replace(/\.html$/, ''); return m || 'index'; };
  const planetFor = (k) => $(`[data-planet="${CSS.escape(k)}"]`);
  addEventListener('pageswap', (e) => {
    if (!e.viewTransition || !e.activation) return;
    calm(e.viewTransition);
    const to = key(e.activation.entry.url);
    const top = $('.top-planet .planet');
    const el = planetFor(to) || (to === 'index' ? top : null);
    if (el) { if (top && el !== top) top.style.viewTransitionName = 'none'; name(el); }
  });
  addEventListener('pagereveal', (e) => {
    if (!e.viewTransition || !window.navigation?.activation?.from) return;
    calm(e.viewTransition);
    name($('.top-planet .planet') || planetFor(key(navigation.activation.from.url)));
  });
})();
