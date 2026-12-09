/* MJ Davis — soft effects. Plain JS lang, walang library. */
(() => {
  'use strict';

  const TRAIL = true;        // bubbles sa likod ng cursor. Gawing false kung bumabagal
  const AUTOPLAY_MS = 4800;  // bilis ng pagpapalit ng pictures

  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(any-pointer: fine)').matches || !matchMedia('(pointer: coarse)').matches;
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- 0. Waves sa lahat ng pages + smooth page transition ---------- */
if (!document.querySelector('.bg-ocean-waves, .poem-bg-waves, .about-bg-waves')) {
    const w = document.createElement('div');
    w.className = 'bg-ocean-waves';
    w.setAttribute('aria-hidden', 'true');
    w.innerHTML = '<div class="bg-wave-band bg-wave-1"></div><div class="bg-wave-band bg-wave-2"></div>';
    document.body.insertBefore(w, document.body.firstChild);
  }
    /* Walang bounce/hila sa dulo ng page (lahat ng browser, lalo na iOS) */
  (() => {
    let startY = 0;
    addEventListener('touchstart', e => { if (e.touches.length === 1) startY = e.touches[0].clientY; }, { passive: true });
    addEventListener('touchmove', e => {
      if (e.touches.length !== 1 || !e.cancelable) return;
      if (e.target.closest && e.target.closest('textarea, select, input')) return;
      const dy = e.touches[0].clientY - startY;
      const el = document.scrollingElement || document.documentElement;
      const atTop = el.scrollTop <= 0;
      const atBottom = el.scrollTop + innerHeight >= el.scrollHeight - 1;
      if ((atTop && dy > 0) || (atBottom && dy < 0)) e.preventDefault();
    }, { passive: false });
  })();
  addEventListener('pageshow', () => document.documentElement.classList.remove('leaving'));
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== '_self') return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin) return;
    const same = u.pathname === location.pathname;
    if (same && u.hash) return;                       // anchor sa same page: native smooth scroll
    e.preventDefault();
    if (same) { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); return; }  // logo sa same page
    if (reduce) { location.href = a.href; return; }
    document.documentElement.classList.add('leaving');
    setTimeout(() => { location.href = a.href; }, 260);
  });


  /* ---------- 1. Titles: letra-letra, gradient, sumasayaw sa hover ---------- */
  const C1 = [40, 95, 128], C2 = [47, 120, 200], C3 = [111, 99, 208];
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const colorAt = t => (t < 0.5 ? mix(C1, C2, t * 2) : mix(C2, C3, (t - 0.5) * 2));

  function splitHeading(el) {
    const label = el.textContent.trim().replace(/\s+/g, ' ');
    let total = 0;
    const count = n => { if (n.nodeType === 3) total += n.nodeValue.replace(/\s/g, '').length; else n.childNodes.forEach(count); };
    count(el);
    let i = 0;
    const walk = node => {
      Array.from(node.childNodes).forEach(child => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.nodeValue.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            w.setAttribute('aria-hidden', 'true');
            Array.from(part).forEach(ch => {
              const s = document.createElement('span');
              s.className = 'ch';
              s.textContent = ch;
              const t = total > 1 ? i / (total - 1) : 0;
              s.style.setProperty('--i', i);
              s.style.color = 'rgb(' + colorAt(t).join(',') + ')';
              i++;
              w.appendChild(s);
            });
            frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    };
    walk(el);
    el.setAttribute('aria-label', label);
    el.classList.add('split');
    return total;
  }

  $$('.hero h1, .section-header h1, .section-header h2, .poem-header h1, .card h3, .poem-card h3, .journal-item h3, .about-lists h3, .connect-form-panel h2').forEach(el => {
    const total = splitHeading(el);
    if (el.matches('.hero h1') && !reduce) {
      el.classList.add('intro');
      setTimeout(() => el.classList.remove('intro'), total * 30 + 1400);
    }
  });

  /* ---------- 2. Reveal habang nagsa-scroll ---------- */
  const revealSel = [
    '.hero > :not(h1)', '.section-header', '.connect-card', '.about-grid > *', '.about-lists > div',
    '.poem-card', '.card', '.featured-item', '.journal-item',
    '.poem-header', '.poem-centered p', '.footer > *'
  ].join(',');
  const revealEls = $$(revealSel);
  revealEls.forEach((el, k) => {
    el.classList.add('reveal');
    el.style.setProperty('--d', (k % 4) * 0.09 + 's');
  });
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- 3. Lightbox (pop-up na may close button) ---------- */
  const lb = document.createElement('div');
  lb.className = 'lb';
  lb.hidden = true;
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Image viewer');
  lb.innerHTML =
    '<div class="lb-backdrop"></div>' +
    '<figure class="lb-figure"><div class="lb-imgwrap"><img alt="" draggable="false"></div><figcaption></figcaption></figure>' +
    '<button type="button" class="lb-close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
    '<button type="button" class="lb-nav lb-prev" aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>' +
    '<button type="button" class="lb-nav lb-next" aria-label="Next"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>';
  document.body.appendChild(lb);

  const lbImg = lb.querySelector('img');
  const lbCap = lb.querySelector('figcaption');
  const lbClose = lb.querySelector('.lb-close');
  const lbPrev = lb.querySelector('.lb-prev');
  const lbNext = lb.querySelector('.lb-next');
  const lbFig = lb.querySelector('.lb-figure');
  lb.addEventListener('contextmenu', e => e.preventDefault());
  let lbList = [], lbIndex = 0, lastFocus = null;

  function lbShow(n) {
    lbIndex = (n + lbList.length) % lbList.length;
    lbImg.src = lbList[lbIndex].src;
    lbImg.alt = lbList[lbIndex].alt;
    lbCap.textContent = lbList[lbIndex].alt;
  }
  function lbOpen(box) {
    const imgs = $$('img', box);
    lbList = imgs.map(im => ({ src: im.currentSrc || im.src, alt: im.alt || '' }));
    lastFocus = document.activeElement;
    lbFig.classList.toggle('protected', box.classList.contains('protected-artwork'));
    lbPrev.hidden = lbNext.hidden = lbList.length < 2;
    lbShow(Math.max(0, imgs.findIndex(im => im.classList.contains('on'))));
    lb.hidden = false;
    document.body.classList.add('lb-lock');
    requestAnimationFrame(() => requestAnimationFrame(() => lb.classList.add('open')));
    lbClose.focus({ preventScroll: true });
  }
  function lbHide() {
    lb.classList.remove('open');
    document.body.classList.remove('lb-lock');
    setTimeout(() => {
      lb.hidden = true;
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }, 380);
  }
  lbClose.addEventListener('click', lbHide);
  lb.querySelector('.lb-backdrop').addEventListener('click', lbHide);
  lbPrev.addEventListener('click', () => lbShow(lbIndex - 1));
  lbNext.addEventListener('click', () => lbShow(lbIndex + 1));
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') lbHide();
    else if (e.key === 'ArrowLeft' && lbList.length > 1) lbShow(lbIndex - 1);
    else if (e.key === 'ArrowRight' && lbList.length > 1) lbShow(lbIndex + 1);
    else if (e.key === 'Tab') {
      const f = [lbClose, lbPrev, lbNext].filter(b => !b.hidden);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- 4. Pictures: fade hover + auto-shift + click para mag-pop-up ---------- */
  $$('.about-photo, .img-box').forEach(box => {
    const first = box.querySelector('img');
    if (!first) return;
    box.classList.add('zoomable');
    box.tabIndex = 0;
    box.setAttribute('role', 'button');
    box.setAttribute('aria-label', 'View larger: ' + (first.alt || 'image'));

    const extra = (box.dataset.images || '').split(',').map(s => s.trim()).filter(Boolean);
    if (extra.length) {
      box.classList.add('has-slides');
      first.classList.add('slide', 'on');
      extra.forEach((src, k) => {
        const im = document.createElement('img');
        im.className = 'slide';
        im.src = src;
        im.alt = (first.alt || '') + ' (' + (k + 2) + ')';
        im.loading = 'lazy';
        im.decoding = 'async';
        box.appendChild(im);
      });
      const slides = $$('img.slide', box);
      let cur = 0;
      if (!reduce) {
        setInterval(() => {
          if (document.hidden || box.matches(':hover') || !lb.hidden) return;
          slides[cur].classList.remove('on');
          cur = (cur + 1) % slides.length;
          slides[cur].classList.add('on');
        }, AUTOPLAY_MS + Math.random() * 1200);
      }
    }
    if (box.classList.contains('protected-artwork')) {
      box.addEventListener('contextmenu', e => e.preventDefault());
      box.addEventListener('dragstart', e => e.preventDefault());
    }
    box.addEventListener('click', () => lbOpen(box));
    box.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lbOpen(box); }
    });
  });

  /* ---------- 5. Custom cursor (desktop lang) ---------- */
  if (fine) {
    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    const ring = document.createElement('div');
    ring.className = 'cursor-ring';
    ring.innerHTML = '<i></i><b></b>';
    const label = ring.querySelector('b');
    document.body.append(dot, ring);

    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, last = 0, bubbles = 0;

    function trail(e) {
      if (!TRAIL) return;
      const now = performance.now();
      if (now - last < 85 || bubbles > 14) return;
      last = now;
      bubbles++;
      const b = document.createElement('span');
      const s = 6 + Math.random() * 10;
      b.className = 'bubble';
      b.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX + Math.random() * 16 - 8) +
        'px;top:' + (e.clientY + Math.random() * 10) + 'px;--dx:' + (Math.random() * 30 - 15) + 'px';
      document.body.appendChild(b);
      setTimeout(() => { b.remove(); bubbles--; }, 1700);
    }

    addEventListener('mousemove', e => {
      x = e.clientX; y = e.clientY;
      dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
      root.classList.add('cursor-on');
      trail(e);
    }, { passive: true });
    (function loop() {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();

    document.addEventListener('mouseover', e => {
      const t = e.target.closest && e.target.closest('.zoomable,a,button,[role="button"]');
      const isView = !!(t && t.classList.contains('zoomable'));
      ring.classList.toggle('hover', !!t);
      ring.classList.toggle('view', isView);
      label.textContent = isView ? 'view' : '';
    });
    document.addEventListener('mousedown', () => ring.classList.add('down'));
    document.addEventListener('mouseup', () => ring.classList.remove('down'));
    document.documentElement.addEventListener('mouseleave', () => root.classList.remove('cursor-on'));
  }
})();
