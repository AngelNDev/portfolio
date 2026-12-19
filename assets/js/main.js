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
  /* ---------- 3D Orbit carousel ---------- */
  const orbit = $('[data-orbit]');
  if (orbit) {
    const stage = $('.orbit__stage', orbit);
    const ring = $('.orbit__ring', orbit);
    const cards = $$('.orbit__card', orbit);
    const countEl = $('[data-orbit-count]', orbit);
    const prevBtn = $('[data-orbit-prev]', orbit);
    const nextBtn = $('[data-orbit-next]', orbit);
    const n = cards.length;
    const step = 360 / n;
    let rot = 0;
    let target = null;
    let vel = 0;
    let dragging = false;
    let hover = false;
    let inView = false;
    let raf = null;
    let lastT = 0;
    let lastX = 0;
    let frontIdx = -1;

    ring.style.setProperty('--n', n);
    cards.forEach((c, i) => c.style.setProperty('--i', i));

    const sizeRing = () => {
      const cw = cards[0].offsetWidth;
      const radius = Math.round((cw / 2) / Math.tan(Math.PI / n) + cw * 0.12);
      ring.style.setProperty('--radius', radius + 'px');
    };
    sizeRing();
    window.addEventListener('resize', sizeRing);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeRing);

    const paint = () => {
      ring.style.setProperty('--rot', rot.toFixed(2) + 'deg');
      const raw = ((-rot / step) % n + n) % n;
      const idx = Math.round(raw) % n;
      if (idx !== frontIdx) {
        frontIdx = idx;
        cards.forEach((c, i) => c.classList.toggle('is-front', i === idx));
        if (countEl) countEl.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
      }
    };

    const spinTo = (dir) => {
      const k = Math.round(-rot / step);
      target = -(k + dir) * step;
    };

    const start = () => {
      if (!raf && inView) {
        lastT = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const tick = (now) => {
      raf = null;
      if (!inView) return;
      const dt = Math.min(2, Math.max(0.25, (now - lastT) / 16.667));
      lastT = now;
      if (target !== null && !dragging) {
        rot += (target - rot) * Math.min(1, 0.14 * dt);
        if (Math.abs(target - rot) < 0.08) { rot = target; target = null; }
      } else if (!dragging) {
        if (Math.abs(vel) > 0.02) {
          rot += vel * dt;
          vel *= Math.pow(0.94, dt);
        } else {
          vel = 0;
          if (!hover && !reduceMotion) rot -= 0.055 * dt;
        }
      }
      paint();
      raf = requestAnimationFrame(tick);
    };

    stage.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true;
      target = null;
      vel = 0;
      lastX = e.clientX;
      stage.classList.add('is-dragging');
      if (stage.setPointerCapture) stage.setPointerCapture(e.pointerId);
      start();
    });
    stage.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      rot += dx * 0.28;
      vel = dx * 0.28;
      paint();
    });
    const release = () => {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('is-dragging');
      if (reduceMotion) vel = 0;
      vel = Math.max(-14, Math.min(14, vel));
      start();
    };
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
    stage.addEventListener('pointerenter', () => { hover = true; });
    stage.addEventListener('pointerleave', () => { hover = false; });

    prevBtn?.addEventListener('click', () => { target = null; spinTo(-1); start(); });
    nextBtn?.addEventListener('click', () => { target = null; spinTo(1); start(); });
    orbit.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); target = null; spinTo(-1); start(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); target = null; spinTo(1); start(); }
    });

    const oio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        inView = entry.isIntersecting;
        if (inView) start();
        else if (raf) { cancelAnimationFrame(raf); raf = null; }
      });
    }, { threshold: 0.15 });
    oio.observe(stage);

    paint();
  }

  /* ---------- 3D Playground physics ---------- */
  const playStage = $('[data-playground]');
  if (playStage) {
    const tokenEls = $$('[data-token]', playStage);
    const resetBtn = $('[data-play-reset]');
    const tokens = tokenEls.map((el, i) => ({
      el, i, x: 0, y: 0, vx: 0, vy: 0, w: 0, h: 0, rot: 0,
      drag: false, ox: 0, oy: 0, hx: 0, hy: 0, ht: 0
    }));
    const G = 0.62, WALL_REST = 0.66, AIR = 0.992, FRICTION = 0.9, MAXV = 34;
    const clampN = (v, a, b) => Math.min(b, Math.max(a, v));
    let W = 0, H = 0;
    let inView = false, raf = null, lastT = 0, dropped = false;

    const measure = () => {
      W = playStage.clientWidth;
      H = playStage.clientHeight;
      tokens.forEach((t) => { t.w = t.el.offsetWidth; t.h = t.el.offsetHeight; });
    };

    const paint = () => {
      for (const t of tokens) {
        const rx = clampN(-t.vy * 0.9, -14, 14);
        const ry = clampN(t.vx * 0.9, -14, 14);
        t.el.style.transform = 'translate3d(' + t.x.toFixed(2) + 'px,' + t.y.toFixed(2) + 'px,0)' +
          ' rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) rotate(' + t.rot.toFixed(2) + 'deg)';
      }
    };

    const step = (dt) => {
      for (const t of tokens) {
        if (t.drag) continue;
        t.vy += G * dt;
        t.vx *= Math.pow(AIR, dt);
        t.vy *= Math.pow(AIR, dt);
        t.vx = clampN(t.vx, -MAXV, MAXV);
        t.vy = clampN(t.vy, -MAXV, MAXV);
        t.x += t.vx * dt;
        t.y += t.vy * dt;
        if (t.x < 0) { t.x = 0; if (t.vx < 0) t.vx = -t.vx * WALL_REST; }
        if (t.x + t.w > W) { t.x = W - t.w; if (t.vx > 0) t.vx = -t.vx * WALL_REST; }
        if (t.y + t.h > H) {
          t.y = H - t.h;
          if (t.vy > 0) {
            if (t.vy < 1.6) {
              t.vy = 0;
              t.vx *= Math.pow(FRICTION, dt);
              if (Math.abs(t.vx) < 0.08) t.vx = 0;
            } else {
              t.vy = -t.vy * WALL_REST;
            }
          }
        }
        if (t.y < -H * 2) t.y = -H * 2;
      }
      for (let i = 0; i < tokens.length; i++) {
        const a = tokens[i];
        for (let j = i + 1; j < tokens.length; j++) {
          const b = tokens[j];
          const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
          if (ox <= 0) continue;
          const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          if (oy <= 0) continue;
          if (a.drag || b.drag) {
            const d = a.drag ? b : a;
            const other = a.drag ? a : b;
            if (ox < oy) {
              const dir = d.x < other.x ? -1 : 1;
              d.x = clampN(d.x + dir * ox, 0, Math.max(0, W - d.w));
              if (d.vx * dir > 0) d.vx = 0;
            } else {
              const dir = d.y < other.y ? -1 : 1;
              d.y = clampN(d.y + dir * oy, -H * 2, Math.max(0, H - d.h));
              if (d.vy * dir > 0) d.vy = 0;
            }
            continue;
          }
          if (ox < oy) {
            const dir = a.x < b.x ? -1 : 1;
            a.x += dir * ox * 0.5;
            b.x -= dir * ox * 0.5;
            const mA = a.w * a.h, mB = b.w * b.h;
            const vA = a.vx, vB = b.vx;
            if ((vA - vB) * dir > 0) {
              const e = Math.abs(vA - vB) < 1.2 ? 0 : 0.35;
              a.vx = ((mA - e * mB) * vA + (1 + e) * mB * vB) / (mA + mB);
              b.vx = ((mB - e * mA) * vB + (1 + e) * mA * vA) / (mA + mB);
            }
          } else {
            const dir = a.y < b.y ? -1 : 1;
            a.y += dir * oy * 0.5;
            b.y -= dir * oy * 0.5;
            const mA = a.w * a.h, mB = b.w * b.h;
            const vA = a.vy, vB = b.vy;
            if ((vA - vB) * dir > 0) {
              const e = Math.abs(vA - vB) < 1.6 ? 0 : 0.3;
              a.vy = ((mA - e * mB) * vA + (1 + e) * mB * vB) / (mA + mB);
              b.vy = ((mB - e * mA) * vB + (1 + e) * mA * vA) / (mA + mB);
            }
          }
          for (const t of [a, b]) {
            if (t.x < 0) t.x = 0; else if (t.x + t.w > W) t.x = W - t.w;
            if (t.y + t.h > H) t.y = H - t.h;
          }
        }
      }
    };

    const drop = () => {
      measure();
      const startY = -H * 0.35;
      tokens.forEach((t, k) => {
        const col = (k % 4) / 4;
        const row = Math.floor(k / 4) / 3;
        t.x = clampN(W * (0.08 + col * 0.8 + (Math.random() - 0.5) * 0.14) - t.w / 2, 0, Math.max(0, W - t.w));
        t.y = startY - row * 170 - Math.random() * 90;
        t.vx = (Math.random() - 0.5) * 3;
        t.vy = 0;
        t.rot = (Math.random() - 0.5) * 7;
        t.drag = false;
        t.el.classList.remove('is-dragging');
        t.el.style.zIndex = '';
      });
      playStage.classList.add('is-ready');
      if (reduceMotion) {
        for (let k = 0; k < 700; k++) step(1);
      }
      paint();
    };

    const start = () => {
      if (!raf && inView) {
        lastT = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = null; } };

    const tick = (now) => {
      raf = null;
      if (!inView || !dropped) return;
      if (reduceMotion && !tokens.some((t) => t.drag)) return;
      const dt = Math.min(2, Math.max(0.5, (now - lastT) / 16.667));
      lastT = now;
      step(dt);
      paint();
      raf = requestAnimationFrame(tick);
    };

    tokens.forEach((t) => {
      t.el.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        if (!dropped) return;
        const r = playStage.getBoundingClientRect();
        measure();
        t.drag = true;
        t.vx = 0; t.vy = 0;
        t.ox = e.clientX - r.left - t.x;
        t.oy = e.clientY - r.top - t.y;
        t.hx = e.clientX; t.hy = e.clientY; t.ht = performance.now();
        if (t.el.setPointerCapture) t.el.setPointerCapture(e.pointerId);
        t.el.classList.add('is-dragging');
        t.el.style.zIndex = String(10 + t.i);
        start();
        paint();
      });
      t.el.addEventListener('pointermove', (e) => {
        if (!t.drag) return;
        const r = playStage.getBoundingClientRect();
        const nx = clampN(e.clientX - r.left - t.ox, 0, Math.max(0, W - t.w));
        const ny = clampN(e.clientY - r.top - t.oy, -H * 2, Math.max(0, H - t.h));
        const now = performance.now();
        const dtm = Math.max(4, now - t.ht);
        t.vx = clampN((e.clientX - t.hx) / dtm * 16.67, -MAXV, MAXV);
        t.vy = clampN((e.clientY - t.hy) / dtm * 16.67, -MAXV, MAXV);
        t.hx = e.clientX; t.hy = e.clientY; t.ht = now;
        t.x = nx; t.y = ny;
        paint();
      });
      const up = () => {
        if (!t.drag) return;
        t.drag = false;
        t.el.classList.remove('is-dragging');
        t.el.style.zIndex = '';
        if (performance.now() - t.ht > 90) { t.vx = 0; t.vy = 0; }
        if (!reduceMotion) start();
      };
      t.el.addEventListener('pointerup', up);
      t.el.addEventListener('pointercancel', up);
    });

    resetBtn?.addEventListener('click', () => { drop(); start(); });

    const pio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        inView = entry.isIntersecting;
        if (inView) {
          if (!dropped) { dropped = true; drop(); }
          start();
        } else {
          stop();
        }
      });
    }, { threshold: 0.2 });
    pio.observe(playStage);

    let pResize = null;
    window.addEventListener('resize', () => {
      clearTimeout(pResize);
      pResize = setTimeout(() => {
        measure();
        tokens.forEach((t) => {
          t.x = clampN(t.x, 0, Math.max(0, W - t.w));
          t.y = clampN(t.y, -H * 2, Math.max(0, H - t.h));
        });
        if (dropped) paint();
      }, 150);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { measure(); if (dropped) paint(); });
    }
  }

  /* ---------- 3D Pass / lanyard badge ---------- */
  const passStage = $('[data-pass]');
  if (passStage) {
    const rig = $('.pass__rig', passStage);
    const badge = $('[data-pass-card]', passStage);
    const clampP = (v, a, b) => Math.min(b, Math.max(a, v));
    let swing = reduceMotion ? 0 : 4;
    let swingV = 0;
    let yaw = 0, yawV = 0;
    let pitch = 0, pitchV = 0;
    let dragging = false, inView = false, raf = null, lastT = 0;
    let px = 0, py = 0;

    const paintPass = () => {
      rig.style.transform = 'rotateZ(' + swing.toFixed(2) + 'deg) rotateY(' + yaw.toFixed(2) + 'deg) rotateX(' + pitch.toFixed(2) + 'deg)';
    };
    const startPass = () => {
      if (!raf && inView) {
        lastT = performance.now();
        raf = requestAnimationFrame(pTick);
      }
    };
    const pTick = (now) => {
      raf = null;
      if (!inView) return;
      const dt = Math.min(2, Math.max(0.35, (now - lastT) / 16.667));
      lastT = now;
      if (!dragging) {
        swingV += (-0.011 * swing) * dt;
        swingV *= Math.pow(0.988, dt);
        swing += swingV * dt;
        if (swing > 15) { swing = 15; if (swingV > 0) swingV = 0; }
        if (swing < -15) { swing = -15; if (swingV < 0) swingV = 0; }
        yawV += (-0.07 * yaw) * dt;
        yawV *= Math.pow(0.93, dt);
        yaw += yawV * dt;
        pitchV += (-0.07 * pitch) * dt;
        pitchV *= Math.pow(0.93, dt);
        pitch += pitchV * dt;
        yaw = clampP(yaw, -42, 42);
        pitch = clampP(pitch, -22, 22);
        if (!reduceMotion && Math.abs(swing) < 3 && Math.abs(swingV) < 0.06) {
          swing += (Math.sin(now * 0.0009) * 2.4 - swing) * Math.min(1, 0.02 * dt);
        }
        paintPass();
      }
      raf = requestAnimationFrame(pTick);
    };

    badge.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      if (badge.setPointerCapture) badge.setPointerCapture(e.pointerId);
      dragging = true;
      badge.classList.add('is-grabbed');
      px = e.clientX; py = e.clientY;
      swingV = 0; yawV = 0; pitchV = 0;
      startPass();
    });
    badge.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - px, dy = e.clientY - py;
      px = e.clientX; py = e.clientY;
      yaw = clampP(yaw + dx * 0.42, -38, 38);
      pitch = clampP(pitch - dy * 0.28, -20, 20);
      swing = clampP(swing + dx * 0.14, -14, 14);
      yawV = clampP(dx * 0.42, -14, 14);
      pitchV = clampP(-dy * 0.28, -10, 10);
      swingV = clampP(dx * 0.14, -2.5, 2.5);
      paintPass();
    });
    const passEnd = () => {
      if (!dragging) return;
      dragging = false;
      badge.classList.remove('is-grabbed');
      startPass();
    };
    badge.addEventListener('pointerup', passEnd);
    badge.addEventListener('pointercancel', passEnd);

    const passIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        inView = entry.isIntersecting;
        if (inView) startPass();
        else if (raf) { cancelAnimationFrame(raf); raf = null; }
      });
    }, { threshold: 0.15 });
    passIO.observe(passStage);

    paintPass();
  }

})();
