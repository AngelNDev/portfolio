/* ============================================================
   GSAP motion layer — progressive enhancement only.

   The site keeps working exactly as before when:
   - GSAP or ScrollTrigger fail to load
   - the visitor prefers reduced motion
   - anything in this file throws (fallback clears inline styles)

   Only opacity / transform are animated (no layout shift, no
   scroll hijacking, no pinning). Existing main.js behaviour is
   never replaced or modified.
   ============================================================ */
(function () {
  'use strict';

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) return;

  const root = document.documentElement;
  const EASE = 'power3.out';
  const EASE_OUT = 'power4.out';
  const custom = new Set();
  const touched = new Set();

  const add = (els) => {
    const list = gsap.utils.toArray(els);
    list.forEach((el) => touched.add(el));
    return list;
  };

  const clearAll = () => {
    try {
      gsap.set([...touched], { clearProps: 'all' });
    } catch (err) {
      touched.forEach((el) => {
        el.style.removeProperty('opacity');
        el.style.removeProperty('transform');
      });
    }
    root.classList.remove('gsap-on');
  };

  try {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    root.classList.add('gsap-on');

    const allReveals = gsap.utils.toArray('[data-reveal]');

    /* ---------- Hero entrance, timed to the loader ---------- */
    const heroTitle = document.querySelector('.hero__title');
    const heroTop = add(gsap.utils.toArray('.hero__top > span'));
    const heroReveals = add(gsap.utils.toArray('.hero [data-reveal]'));
    heroReveals.forEach((el) => custom.add(el));

    if (heroTitle) { add(heroTitle); gsap.set(heroTitle, { opacity: 0, y: 34 }); }
    if (heroTop.length) gsap.set(heroTop, { opacity: 0, y: 12 });
    if (heroReveals.length) gsap.set(heroReveals, { opacity: 0, y: 30 });

    let heroPlayed = false;
    const playHero = () => {
      if (heroPlayed) return;
      heroPlayed = true;
      const tl = gsap.timeline({ defaults: { ease: EASE } });
      if (heroTop.length) {
        tl.to(heroTop, { opacity: 1, y: 0, duration: 0.65, stagger: 0.08 }, 0);
      }
      if (heroTitle) {
        tl.to(heroTitle, { opacity: 1, y: 0, duration: 1.15 }, 0.12);
      }
      if (heroReveals.length) {
        tl.to(heroReveals, { opacity: 1, y: 0, duration: 0.9, stagger: 0.09 }, 0.35);
      }
      tl.add(() => {
        gsap.set([...heroTop, ...(heroTitle ? [heroTitle] : []), ...heroReveals], {
          clearProps: 'all'
        });
      });
    };

    const loaderEl = document.querySelector('.loader');
    if (!loaderEl || loaderEl.classList.contains('is-done')) {
      playHero();
    } else {
      const mo = new MutationObserver(() => {
        if (loaderEl.classList.contains('is-done')) {
          mo.disconnect();
          playHero();
        }
      });
      mo.observe(loaderEl, { attributes: true, attributeFilter: ['class'] });
      window.setTimeout(() => {
        mo.disconnect();
        playHero();
      }, 3200);
    }

    /* ---------- Section labels: small two-part stagger ---------- */
    gsap.utils.toArray('.section-head').forEach((head) => {
      const spans = Array.from(head.children).filter((el) => el.tagName === 'SPAN');
      if (!spans.length) return;
      custom.add(head);
      add(spans);
      gsap.set(spans, { opacity: 0, y: 12 });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: head, start: 'top 90%', once: true }
      });
      tl.to(spans, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: 'power2.out',
        stagger: 0.09
      }).add(() => gsap.set(spans, { clearProps: 'transform' }));
    });

    /* ---------- Headline line stagger ---------- */
    const lineGroups = [
      { root: '.orbit__intro', lines: '.orbit__line', extras: '.orbit__lede' },
      { root: '.playground__intro', lines: '.playground__line', extras: '.playground__copy' },
      { root: '.pass__copy', lines: '.pass__line', extras: '.pass__lede, .pass__facts' },
      { root: '.showcase__intro', lines: '.showcase__line', extras: '.showcase__lede' },
      { root: '.process__title', lines: '.process__line', extras: '' },
      { root: '.more__title', lines: '.more__title-line', extras: '.more__script' },
      { root: '.exp__title', lines: '.exp__line', extras: '' }
    ];

    lineGroups.forEach((cfg) => {
      const rootEl = document.querySelector(cfg.root);
      if (!rootEl) return;
      const lines = cfg.lines ? add(gsap.utils.toArray(cfg.lines, rootEl)) : [];
      const extras = cfg.extras ? add(gsap.utils.toArray(cfg.extras, rootEl)) : [];
      if (!lines.length && !extras.length) return;

      custom.add(rootEl);
      if (lines.length) gsap.set(lines, { opacity: 0, yPercent: 62 });
      if (extras.length) gsap.set(extras, { opacity: 0, y: 18 });

      const tl = gsap.timeline({
        scrollTrigger: { trigger: rootEl, start: 'top 84%', once: true }
      });
      if (lines.length) {
        tl.to(lines, {
          opacity: 1,
          yPercent: 0,
          duration: 1,
          ease: EASE_OUT,
          stagger: 0.085
        });
      }
      if (extras.length) {
        tl.to(extras, {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: EASE,
          stagger: 0.08
        }, lines.length ? '-=0.68' : 0);
      }
      tl.add(() => gsap.set([...lines, ...extras], { clearProps: 'transform' }));
    });

    /* ---------- Contact headline (text node + script line) ---------- */
    const contactTitle = document.querySelector('.contact__title');
    if (contactTitle) {
      const script = contactTitle.querySelector('.contact__script');
      custom.add(contactTitle);
      add(contactTitle);
      gsap.set(contactTitle, { opacity: 0, y: 30 });
      if (script) {
        add(script);
        gsap.set(script, { opacity: 0, yPercent: 55 });
      }
      const tl = gsap.timeline({
        scrollTrigger: { trigger: contactTitle, start: 'top 85%', once: true }
      });
      tl.to(contactTitle, { opacity: 1, y: 0, duration: 0.9, ease: EASE });
      if (script) {
        tl.to(script, { opacity: 1, yPercent: 0, duration: 0.95, ease: EASE_OUT }, '-=0.55');
      }
      tl.add(() => {
        gsap.set([contactTitle, ...(script ? [script] : [])], { clearProps: 'transform' });
      });
    }

    /* ---------- Everything else: batched stagger reveals ---------- */
    const batchEls = allReveals.filter((el) => !custom.has(el));
    if (batchEls.length) {
      add(batchEls);
      gsap.set(batchEls, { opacity: 0, y: 28 });
      ScrollTrigger.batch(batchEls, {
        start: 'top 88%',
        once: true,
        interval: 0.08,
        batchMax: 10,
        onEnter: (batch) => {
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.95,
            ease: EASE,
            stagger: 0.075,
            overwrite: 'auto',
            onComplete: () => gsap.set(batch, { clearProps: 'transform' })
          });
        }
      });
    }

    /* ---------- Keep trigger positions accurate ---------- */
    window.addEventListener('load', () => ScrollTrigger.refresh(), { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    /* ---------- Runtime reduced-motion switch: stop and show ---------- */
    const onReduce = (event) => {
      if (!event.matches) return;
      try {
        ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
        gsap.globalTimeline.clear();
        allReveals.forEach((el) => el.classList.add('is-in'));
        clearAll();
      } catch (err) {
        clearAll();
      }
    };
    if (reduce.addEventListener) reduce.addEventListener('change', onReduce);
  } catch (err) {
    clearAll();
    if (window.console && console.warn) {
      console.warn('GSAP motion disabled:', err);
    }
  }
})();
