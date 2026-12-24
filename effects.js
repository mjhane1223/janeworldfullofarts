/* MJ Davis — soft effects. Plain JS lang, walang library. */
(() => {
  'use strict';

  const TRAIL = true;        // bubbles sa likod ng cursor. Gawing false kung bumabagal
  const AUTOPLAY_MS = 4800;  // bilis ng pagpapalit ng pictures
  const LEAVE_MS = 200;      // tagal ng fade bago lumipat ng page

  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('onpagereveal' in window) root.classList.add('vt');   // native crossfade ng browser ang gagamitin
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* Waves sa likod: nasa lahat ng page. Kung wala sa HTML, ilalagay dito. */
  if (!document.querySelector('.bg-ocean-waves')) {
    const waves = document.createElement('div');
    waves.className = 'bg-ocean-waves';
    waves.setAttribute('aria-hidden', 'true');
    waves.innerHTML = '<div class="bg-wave-band bg-wave-1"></div><div class="bg-wave-band bg-wave-2"></div><div class="bg-wave-band bg-wave-3"></div>';
    document.body.insertBefore(waves, document.body.firstChild);
  }

  /* ---------- 1. Titles at descriptions: letra-letra ---------- */
  const C1 = [40, 95, 128], C2 = [47, 120, 200], C3 = [111, 99, 208];
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const colorAt = t => (t < 0.5 ? mix(C1, C2, t * 2) : mix(C2, C3, (t - 0.5) * 2));

  /* Hinahati ang text sa mga letra (hindi ginagalaw ang <br>, <em>, <strong>).
     opts.gradient = kulay-gradient ang bawat letra (titles lang) */
  function splitInto(el, opts) {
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
            if (opts.hideWords) w.setAttribute('aria-hidden', 'true');
            Array.from(part).forEach(ch => {
              const s = document.createElement('span');
              s.className = 'ch';
              s.textContent = ch;
              s.style.setProperty('--i', i);
              if (opts.gradient) {
                const t = total > 1 ? i / (total - 1) : 0;
                s.style.color = 'rgb(' + colorAt(t).join(',') + ')';
              }
              i++;
              w.appendChild(s);
            });
            frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') {
          walk(child);
        }
      });
    };
    walk(el);
    return total;
  }

  function splitHeading(el) {
    const label = el.textContent.trim().replace(/\s+/g, ' ');
    const total = splitInto(el, { gradient: !el.closest('.connect-ocean-panel, .footer'), hideWords: true });
    el.setAttribute('aria-label', label);
    el.classList.add('split');
    return total;
  }

  $$('.hero h1, .section-header h1, .section-header h2, .poem-header h1, .card h3, .poem-card h3, .journal-item h3, .about-lists h3, .connect-form-panel h2, .support h2').forEach(el => {
    const total = splitHeading(el);
    if (el.matches('.hero h1') && !reduce) {
      el.classList.add('hero-intro');
      setTimeout(() => el.classList.remove('hero-intro'), total * 30 + 1400);
    }
  });

  /* Descriptions: kapag tinapat ang mouse, tumatalbog ang letra at mga katabi nito (alon) */
  const RIPPLE_RANGE = 3;
  $$('.about-story p, .about-lists li, .poem-centered p, .poem-excerpt, .journal-item p, .intro, .support p, .connect-hint, .section-header > span, .card .meta, .quote p').forEach(el => {
    splitInto(el, { gradient: false, hideWords: false });
    el.classList.add('ripple');
    const chars = $$('.ch', el);
    if (reduce) return;
    el.addEventListener('pointerover', e => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const c = e.target.closest && e.target.closest('.ch');
      if (!c || c.classList.contains('bump')) return;
      const idx = +c.style.getPropertyValue('--i');
      for (let k = -RIPPLE_RANGE; k <= RIPPLE_RANGE; k++) {
        const n = chars[idx + k];
        if (!n) continue;
        n.style.setProperty('--k', Math.abs(k));
        n.classList.remove('bump');
        void n.offsetWidth;
        n.classList.add('bump');
        n.addEventListener('animationend', () => n.classList.remove('bump'), { once: true });
      }
    });
  });

  /* ---------- 2. Reveal habang nagsa-scroll ----------
     Hindi kasama ang footer at ang about photo: ang mga gumagalaw na
     nasa dulo ng page ang nagpapatalon ng scroll at footer. */
  const revealSel = [
    '.glass-hero > :not(h1)', '.section-header', '.about-grid > :not(.about-photo)', '.about-lists > div',
    '.poem-card', '.card', '.featured-item', '.journal-item', '.step', '.support', '.quote', '.connect-card',
    '.poem-header', '.poem-centered p'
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
    '<figure class="lb-figure"><img alt="" draggable="false"><figcaption></figcaption></figure>' +
    '<button type="button" class="lb-close" aria-label="Close">&times;</button>' +
    '<button type="button" class="lb-nav lb-prev" aria-label="Previous">&lsaquo;</button>' +
    '<button type="button" class="lb-nav lb-next" aria-label="Next">&rsaquo;</button>';
  document.body.appendChild(lb);

  const lbFigure = lb.querySelector('.lb-figure');
  const lbImg = lb.querySelector('img');
  const lbCap = lb.querySelector('figcaption');
  const lbClose = lb.querySelector('.lb-close');
  const lbPrev = lb.querySelector('.lb-prev');
  const lbNext = lb.querySelector('.lb-next');
  let lbList = [], lbIndex = 0, lastFocus = null;

  function lbShow(n) {
    lbIndex = (n + lbList.length) % lbList.length;
    lbImg.src = lbList[lbIndex].src;
    lbImg.alt = lbList[lbIndex].alt;
    lbCap.textContent = lbList[lbIndex].alt;
  }
  function lbOpenImgs(imgs, start, isProtected) {
    lbList = imgs.map(im => ({ src: im.currentSrc || im.src, alt: im.alt || '' }));
    lastFocus = document.activeElement;
    lbFigure.classList.toggle('protected', !!isProtected);
    lbPrev.hidden = lbNext.hidden = lbList.length < 2;
    lbShow(start);
    lb.hidden = false;
    document.body.classList.add('lb-lock');
    requestAnimationFrame(() => requestAnimationFrame(() => lb.classList.add('open')));
    lbClose.focus({ preventScroll: true });
  }
  function lbOpen(box) {
    const imgs = $$('img', box);
    lbOpenImgs(imgs, Math.max(0, imgs.findIndex(im => im.classList.contains('on'))), box.classList.contains('protected-artwork'));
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
  lbFigure.addEventListener('contextmenu', e => e.preventDefault());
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

    if (box.classList.contains('protected-artwork')) {
      box.addEventListener('contextmenu', e => e.preventDefault());   // hadlang lang sa casual na "save image"
      box.addEventListener('dragstart', e => e.preventDefault());
    }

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
        im.draggable = false;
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
    box.addEventListener('click', () => lbOpen(box));
    box.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lbOpen(box); }
    });
  });

  /* ---------- 4b. Lahat ng picture sa loob ng diary, tula at about text ay pwedeng i-click ----------
     Awtomatiko para sa BAWAT bagong upload, pati sa mga entry na binubuksan pa lang (Lifestyle).
     Sa HTML na page, ilagay ang picture sa loob ng .poem-centered o .about-story,
     o dagdagan ng class="zoom" ang kahit anong <img>. */
  const ZOOM_SEL = '.diary-img img, .poem-centered img, .about-story img, .journal-item img, img.zoom';
  function markZoomable() {
    $$(ZOOM_SEL).forEach(im => {
      if (im.classList.contains('zoom-img') || im.closest('.zoomable')) return;
      im.classList.add('zoom-img');
      im.tabIndex = 0;
      im.setAttribute('role', 'button');
      im.setAttribute('aria-label', 'View larger: ' + (im.alt || 'image'));
      im.draggable = false;
    });
  }
  markZoomable();
  if ('MutationObserver' in window) {
    let pending = false;
    new MutationObserver(() => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => { pending = false; markZoomable(); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  function zoomFrom(im) {
    const group = im.closest('.poem-centered, .journal-item, .about-story') || document.body;
    const imgs = $$('img.zoom-img', group);
    lbOpenImgs(imgs, Math.max(0, imgs.indexOf(im)), false);
  }
  document.addEventListener('click', e => {
    const im = e.target.closest && e.target.closest('img.zoom-img');
    if (im) { e.preventDefault(); zoomFrom(im); }
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('img.zoom-img')) {
      e.preventDefault(); zoomFrom(e.target);
    }
  });

  /* ---------- 5. Custom cursor: gumagana sa kahit anong browser na may mouse ----------
     Hindi na umaasa sa media query. Sisimulan lang sa unang galaw ng TOTOONG mouse,
     kaya hindi lalabas sa phone/tablet at gagana pa rin sa touch laptops. */
  function initCursor(first) {
    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    const ring = document.createElement('div');
    ring.className = 'cursor-ring';
    ring.innerHTML = '<i></i><b></b>';
    const label = ring.querySelector('b');
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    const tints = ['rgba(156,203,240,.85)', 'rgba(184,180,240,.85)', 'rgba(243,198,221,.85)'];
    let x = first.clientX, y = first.clientY, rx = x, ry = y, last = 0, bubbles = 0;

    function trail(cx, cy) {
      if (!TRAIL) return;
      const now = performance.now();
      if (now - last < 85 || bubbles > 14) return;
      last = now;
      bubbles++;
      const b = document.createElement('span');
      const s = 8 + Math.random() * 10;
      b.className = 'bubble';
      b.style.width = s + 'px';
      b.style.height = s + 'px';
      b.style.left = (cx + Math.random() * 16 - 8) + 'px';
      b.style.top = (cy + Math.random() * 10) + 'px';
      b.style.setProperty('--dx', (Math.random() * 30 - 15) + 'px');
      b.style.setProperty('--b', tints[Math.floor(Math.random() * tints.length)]);
      document.body.appendChild(b);
      const kill = () => { if (b.parentNode) { b.remove(); bubbles--; } };
      b.addEventListener('animationend', kill);
      setTimeout(kill, 2200);   // pambawi kung may browser na hindi nagpapadala ng animationend
    }

    function move(e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
      root.classList.add('cursor-on');
      trail(x, y);
    }
    const moveEvt = 'PointerEvent' in window ? 'pointermove' : 'mousemove';
    addEventListener(moveEvt, move, { passive: true });
    move(first);
    (function loop() {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();

    document.addEventListener('mouseover', e => {
      const t = e.target.closest && e.target.closest('.zoomable,.zoom-img,a,button,input,textarea,label,[role="button"]');
      const isView = !!(t && (t.classList.contains('zoomable') || t.classList.contains('zoom-img')));
      ring.classList.toggle('hover', !!t);
      ring.classList.toggle('view', isView);
      label.textContent = isView ? 'view' : '';
    });
    document.addEventListener('mousedown', () => ring.classList.add('down'));
    document.addEventListener('mouseup', () => ring.classList.remove('down'));
    document.documentElement.addEventListener('mouseleave', () => root.classList.remove('cursor-on'));
  }

  if (!reduce) {
    const startEvt = 'PointerEvent' in window ? 'pointermove' : 'mousemove';
    const boot = e => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      removeEventListener(startEvt, boot, true);
      initCursor(e);
    };
    addEventListener(startEvt, boot, true);
  }

  /* ---------- 6. Smooth na paglipat ng page (pati pag-click ng logo) ---------- */
  const norm = p => p.replace(/index\.html$/i, '');

  /* Instant na paglipat ng page.
     Chrome/Edge/Android: ihinahanda na ang susunod na page (prefetch ng lahat, prerender kapag tinapat ang link),
     kaya pagpindot ay nandoon na agad. Safari/Firefox: ini-init sa cache ang page pag tinapat o hinawakan ang link. */
  if (window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
    const sr = document.createElement('script');
    sr.type = 'speculationrules';
    const same = { and: [{ href_matches: '/*' }, { not: { href_matches: '/*#*' } }, { not: { selector_matches: '[target=_blank]' } }] };
    sr.textContent = JSON.stringify({
      prefetch: [{ where: same, eagerness: 'eager' }],
      prerender: [{ where: same, eagerness: 'moderate' }]
    });
    document.head.appendChild(sr);
  } else {
    const warmed = new Set();
    const warm = e => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      let u; try { u = new URL(a.href, location.href); } catch (err) { return; }
      if (u.origin !== location.origin || u.hash || warmed.has(u.pathname) || norm(u.pathname) === norm(location.pathname)) return;
      if (!/\.html$|\/$/i.test(u.pathname)) return;
      warmed.add(u.pathname);
      fetch(u.href, { credentials: 'same-origin' }).catch(() => {});
    };
    document.addEventListener('pointerover', warm, { passive: true });
    document.addEventListener('touchstart', warm, { passive: true });
  }

  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    let url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    const samePage = norm(url.pathname) === norm(location.pathname) && url.search === location.search;
    if (samePage) {
      if (!url.hash) {                      // logo sa home = marahang akyat sa taas
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      }
      return;                               // may #anchor: smooth scroll na ng CSS
    }
    if (reduce) return;
    if ('onpagereveal' in window) return;   // may native crossfade na ang browser: huwag nang haharangin
    e.preventDefault();
    root.classList.add('leaving');
    setTimeout(() => { location.href = url.href; }, LEAVE_MS);
  });
  addEventListener('pageshow', e => { if (e.persisted) root.classList.remove('leaving'); });


  /* Footer backing: kapareho ng gradient ng footer ang lumalabas sa baba kapag hinila sa dulo + lazy images */
  (() => {
    const f = document.querySelector('.footer');
    if (f) {
      const bk = document.createElement('div');
      bk.className = 'footer-backing';
      bk.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bk);
      const S = [[0, [40, 95, 128]], [0.6, [47, 111, 148]], [1, [75, 95, 168]]];   // kapareho ng gradient sa site.css
      const col = t => {
        t = Math.max(0, Math.min(1, t));
        for (let i = 1; i < S.length; i++) if (t <= S[i][0]) {
          const [t0, a] = S[i - 1], [t1, b] = S[i], k = (t - t0) / (t1 - t0);
          return 'rgb(' + a.map((v, n) => Math.round(v + (b[n] - v) * k)).join(',') + ')';
        }
        return 'rgb(' + S[2][1].join(',') + ')';
      };
      const paint = () => {                       // kulay ng pinakababang gilid ng footer (160deg gradient)
        const W = f.offsetWidth, H = f.offsetHeight, sn = Math.sin(160 * Math.PI / 180), cs = -Math.cos(160 * Math.PI / 180);
        const L = Math.abs(W * sn) + Math.abs(H * cs);
        const t = x => 0.5 + ((x - W / 2) * sn + (H / 2) * cs) / L;
        const stops = [col(t(0)) + ' 0%'];
        const xm = W / 2 + (0.6 - 0.5) * L / sn - (H / 2) * cs / sn;
        if (xm > 0 && xm < W) stops.push(col(0.6) + ' ' + (xm / W * 100).toFixed(1) + '%');
        stops.push(col(t(W)) + ' 100%');
        bk.style.background = 'linear-gradient(90deg, ' + stops.join(', ') + ')';
      };
      let tick = false;
      const edge = () => {
        tick = false;
        const el = document.scrollingElement || document.documentElement;
        root.classList.toggle('at-bottom', el.scrollTop + innerHeight >= el.scrollHeight - 2);
      };
      const queue = () => { if (!tick) { tick = true; requestAnimationFrame(edge); } };
      addEventListener('scroll', queue, { passive: true });
      addEventListener('resize', () => { paint(); queue(); }, { passive: true });
      addEventListener('load', () => { paint(); queue(); });
      paint(); queue();
    }
    // Mas magaang pag-load: lazy ang mga picture (pati yung ginagawa ng artworks.js)
    const lazy = img => { if (!img.hasAttribute('loading')) img.loading = 'lazy'; if (!img.hasAttribute('decoding')) img.decoding = 'async'; };
    document.querySelectorAll('img').forEach(lazy);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
      if (n.nodeName === 'IMG') lazy(n); else if (n.querySelectorAll) n.querySelectorAll('img').forEach(lazy);
    }))).observe(document.body, { childList: true, subtree: true });
  })();

  /* Walang bounce/hila sa dulo ng page (lahat ng browser, lalo na iOS) */
  (() => {
    let startY = 0;
    addEventListener('touchstart', e => { if (e.touches.length === 1) startY = e.touches[0].clientY; }, { passive: true });
    addEventListener('touchmove', e => {
      if (e.touches.length !== 1 || !e.cancelable) return;
      if (e.target.closest && e.target.closest('textarea, select, input, .modal-panel')) return;
      const dy = e.touches[0].clientY - startY;
      const el = document.scrollingElement || document.documentElement;
      if ((el.scrollTop <= 0 && dy > 0) || (el.scrollTop + innerHeight >= el.scrollHeight - 1 && dy < 0)) e.preventDefault();
    }, { passive: false });
  })();

  /* Desktop/laptop: walang elastic bounce sa dulo gamit ang mouse wheel o touchpad */
  addEventListener('wheel', e => {
    if (e.ctrlKey || e.defaultPrevented || !e.cancelable) return;
    const t = e.target;
    if (t.closest && t.closest('textarea, select, input, .modal-panel, .about-story, .poem-centered, .scrollbox')) return;
    const el = document.scrollingElement || document.documentElement;
    const atTop = el.scrollTop <= 0;
    const atBottom = el.scrollTop + innerHeight >= el.scrollHeight - 1;
    if ((atTop && e.deltaY < 0) || (atBottom && e.deltaY > 0)) e.preventDefault();
  }, { passive: false });


})();

