// language: JavaScript (ES2020), file: portfolio/script.js, target: modern browsers, zero dependencies
// Progressive enhancement: every effect degrades to a plain, readable page.

(() => {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches;
  const root = document.documentElement;

  // ---- year ----
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  // ---- custom cursor: dot follows fast, ring follows slow, state by target type ----
  if (fine && !reduce) {
    const cursor = document.querySelector('.cursor');
    const ring = cursor && cursor.querySelector('.cursor__ring');
    const dot = cursor && cursor.querySelector('.cursor__dot');
    const label = cursor && cursor.querySelector('.cursor__label');
    let tx = innerWidth / 2, ty = innerHeight / 2;
    let rx = tx, ry = ty, dx = tx, dy = ty;

    document.addEventListener('pointermove', (event) => {
      tx = event.clientX;
      ty = event.clientY;
      cursor.classList.add('is-live');
      const hit = event.target.closest('[data-cursor]');
      const kind = hit ? hit.dataset.cursor : '';
      cursor.classList.toggle('is-link', kind === 'link');
      cursor.classList.toggle('is-view', kind === 'view');
      if (label) label.textContent = kind === 'view' ? 'View' : '';
    }, { passive: true });

    document.addEventListener('pointerleave', () => cursor.classList.remove('is-live'));

    const tick = () => {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      dx += (tx - dx) * 0.42;
      dy += (ty - dy) * 0.42;
      // transform-only writes: no layout thrash
      if (ring) ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      if (dot) dot.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      if (label) label.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // ---- magnetic targets ----
  if (fine && !reduce) {
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (event) => {
        const box = el.getBoundingClientRect();
        const x = (event.clientX - box.left - box.width / 2) * 0.18;
        const y = (event.clientY - box.top - box.height / 2) * 0.18;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }, { passive: true });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  // ---- scroll progress + sticky nav: rAF-throttled ----
  const progress = document.querySelector('.scroll-progress span');
  const nav = document.querySelector('.nav');
  let queued = false;
  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (progress) progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
      if (nav) nav.classList.toggle('is-stuck', scrollY > 24);
      queued = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- reveal on enter ----
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  // ---- current nav link ----
  const navLinks = [...document.querySelectorAll('.nav__links a')];
  if ('IntersectionObserver' in window) {
    const sectionIo = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle('is-current', link.getAttribute('href') === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['work', 'about', 'skills', 'contact'].forEach((id) => {
      const section = document.getElementById(id);
      if (section) sectionIo.observe(section);
    });
  }

  // ---- card tilt: perspective capped at 7 degrees ----
  if (fine && !reduce) {
    document.querySelectorAll('.card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const box = card.getBoundingClientRect();
        const px = (event.clientX - box.left) / box.width - 0.5;
        const py = (event.clientY - box.top) / box.height - 0.5;
        card.style.setProperty('--ry', `${(px * 7).toFixed(2)}deg`);
        card.style.setProperty('--rx', `${(-py * 7).toFixed(2)}deg`);
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--rx', '0deg');
      });
    });
  }
})();