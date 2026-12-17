/* =========================================================
   Portfolio — interactions
   Loader, menu, cursor, reveals, counters, clock, parallax.
   ========================================================= */
(() => {
  'use strict';

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Loader ---------- */
  const loader = $('.loader');
  const dismissLoader = () => {
    if (!loader || loader.classList.contains('is-done')) return;
    loader.classList.add('is-done');
    document.body.classList.add('is-ready');
  };
  window.addEventListener('load', () => setTimeout(dismissLoader, 450));
  setTimeout(dismissLoader, 2600); // safety net

  /* ---------- Menu ---------- */
  const menu = $('#menu');
  const menuBtn = $('.menu-btn');
  const pageShell = [
    $('main'),
    $('.footer'),
    $('.rail'),
    ...$$('.topbar__meta')
  ].filter(Boolean);

  const setMenu = (open) => {
    if (!menu || !menuBtn) return;
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menu.inert = !open;
    pageShell.forEach((el) => { el.inert = open; });
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  menuBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    setMenu(!menu.classList.contains('is-open'));
  });
  $$('.menu__link, .menu__block a').forEach((a) => {
    a.addEventListener('click', () => setMenu(false));
  });
  $('.brand')?.addEventListener('click', () => setMenu(false));

  // close when clicking the dark backdrop (outside nav/aside)
  menu?.addEventListener('click', (e) => {
    if (e.target === menu || e.target.closest('.menu__inner') === null && !e.target.closest('.menu__nav') && !e.target.closest('.menu__aside')) {
      // only close on true backdrop clicks
      if (e.target.classList.contains('menu') || e.target.classList.contains('menu__grain')) setMenu(false);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
  });

  /* ---------- Header on scroll ---------- */
  const topbar = $('.topbar');
  const onScrollHeader = () => {
    topbar?.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  /* ---------- Reveals ---------- */
  const revealEls = $$('[data-reveal]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- Counters ---------- */
  const counters = $$('[data-count]');
  const animateCount = (el) => {
    const target = Number(el.dataset.count) || 0;
    if (reduceMotion) { el.textContent = String(target); return; }
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (counters.length) {
    if (!('IntersectionObserver' in window)) {
      counters.forEach(animateCount);
    } else {
      const cio = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            cio.unobserve(entry.target);
          }
        });
      }, { threshold: 0.6 });
      counters.forEach((el) => cio.observe(el));
    }
  }

  /* ---------- Local time ---------- */
  const timeEls = $$('[data-time]');
  const timeFmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  const paintTime = () => {
    const value = `${timeFmt.format(new Date())} IST`;
    timeEls.forEach((el) => { el.textContent = value; });
  };
  paintTime();
  setInterval(paintTime, 30_000);

  /* ---------- Custom cursor ---------- */
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const cursor = $('.cursor');
  if (cursor && finePointer && !reduceMotion) {
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let visible = false;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        rx = mx; ry = my;
        cursor.style.opacity = '1';
      }
      cursor.style.setProperty('--x', `${mx}px`);
      cursor.style.setProperty('--y', `${my}px`);
    }, { passive: true });

    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      const ring = cursor.querySelector('.cursor__ring');
      if (ring) ring.style.transform = `translate(${rx - mx}px, ${ry - my}px)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    document.addEventListener('mouseleave', () => { cursor.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { cursor.style.opacity = '1'; });

    const HOVER = 'a, button, [data-cursor], input, textarea, select';
    document.addEventListener('mouseover', (e) => {
      const hit = e.target.closest(HOVER);
      if (!hit) return;
      const view = hit.closest('[data-cursor="view"]');
      cursor.classList.toggle('is-view', Boolean(view));
      cursor.classList.add('is-hover');
    });
    document.addEventListener('mouseout', (e) => {
      const hit = e.target.closest(HOVER);
      if (!hit) return;
      if (e.relatedTarget && hit.contains(e.relatedTarget)) return;
      cursor.classList.remove('is-hover', 'is-view');
    });
  }

  /* ---------- Hero parallax ---------- */
  const parallaxEls = $$('[data-parallax]');
  if (parallaxEls.length && !reduceMotion) {
    let raf = null;
    const paint = () => {
      const y = window.scrollY;
      if (y > window.innerHeight * 1.2) { raf = null; return; }
      parallaxEls.forEach((el) => {
        const speed = Number(el.dataset.parallax) || 0.05;
        el.style.transform = `translate3d(0, ${y * speed}px, 0)`;
      });
      raf = null;
    };
    window.addEventListener('scroll', () => {
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
    paint();
  }

  /* ---------- Subtle project tilt ---------- */
  if (finePointer && !reduceMotion) {
    $$('.project__media').forEach((media) => {
      media.addEventListener('mouseenter', () => {
        media.style.transition = 'transform .25s var(--ease), border-color .5s';
      });
      media.addEventListener('mousemove', (e) => {
        const r = media.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        media.style.transform = `perspective(1200px) rotateX(${(-y * 2.2).toFixed(2)}deg) rotateY(${(x * 2.2).toFixed(2)}deg)`;
      });
      media.addEventListener('mouseleave', () => {
        media.style.transition = 'transform .8s var(--ease), border-color .5s';
        media.style.transform = '';
      });
    });
  }

  /* ---------- Year ---------- */
  const yearEl = $('[data-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- 3D tilt card ---------- */
  const tilt = $('[data-tilt]');
  if (tilt && !reduceMotion) {
    const max = 10;
    const set = (rx, ry, scale) => {
      tilt.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) scale(${scale})`;
    };
    const onMove = (e) => {
      const r = tilt.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const ry = (px - 0.5) * max * 2;
      const rx = (0.5 - py) * max * 2;
      set(rx.toFixed(2), ry.toFixed(2), 1.02);
    };
    const reset = () => set(10, -14, 1);
    tilt.addEventListener('mousemove', onMove);
    tilt.addEventListener('mouseleave', reset);
    tilt.addEventListener('blur', reset);
    // gentle idle float on touch devices is skipped; keep default angle
  }
})();
