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

  // ---- theme, persisted ----
  function applyTheme(value, withTransition) {
    const commit = () => {
      root.dataset.theme = value;
      try { localStorage.setItem('pf-theme', value); } catch (_) { /* file:// may block storage */ }
    };
    if (withTransition && document.startViewTransition && !reduce) {
      document.startViewTransition(commit);
    } else {
      commit();
    }
  }
  try {
    const saved = localStorage.getItem('pf-theme');
    if (saved === 'dark' || saved === 'light') root.dataset.theme = saved;
  } catch (_) { /* ignore */ }

  const themeBtn = document.querySelector('.theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
    });
  }

  // ---- custom cursor: dot follows fast, ring follows slow ----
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
      if (label) label.textContent = kind === 'view' ? 'VIEW' : '';
    }, { passive: true });

    document.addEventListener('pointerleave', () => cursor.classList.remove('is-live'));

    const tick = () => {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      dx += (tx - dx) * 0.42;
      dy += (ty - dy) * 0.42;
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
        if (el.classList.contains('is-drifted')) return;
        const box = el.getBoundingClientRect();
        const x = (event.clientX - box.left - box.width / 2) * 0.18;
        const y = (event.clientY - box.top - box.height / 2) * 0.18;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }, { passive: true });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  // ---- scroll progress + sticky nav ----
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
    ['work', 'about', 'lab', 'contact'].forEach((id) => {
      const section = document.getElementById(id);
      if (section) sectionIo.observe(section);
    });
  }

  // ---- work filters, wrapped in View Transitions ----
  const filters = [...document.querySelectorAll('.filter')];
  const cards = [...document.querySelectorAll('.card')];
  const counter = document.querySelector('.filters__count');
  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tag = btn.dataset.filter;
      const commit = () => {
        let shown = 0;
        cards.forEach((card) => {
          const visible = tag === 'all' || card.dataset.tag === tag;
          card.classList.toggle('is-hidden', !visible);
          if (visible) shown += 1;
        });
        filters.forEach((b) => b.classList.toggle('is-active', b === btn));
        if (counter) counter.textContent = `${shown} project${shown === 1 ? '' : 's'}`;
      };
      if (document.startViewTransition && !reduce) document.startViewTransition(commit);
      else commit();
    });
  });

  // ---- card tilt ----
  if (fine && !reduce) {
    cards.forEach((card) => {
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

  // ---- lab playground ----
  const hint = document.getElementById('lab-hint');
  document.querySelectorAll('.tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      const kind = tile.dataset.tile;
      if (kind === 'invert') {
        applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
        if (hint) hint.textContent = 'Field flipped. Same palette, inverted tokens.';
        return;
      }
      if (reduce) {
        if (hint) hint.textContent = 'Motion is off by your system setting, so the tile stays still.';
        return;
      }
      tile.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 90)}px`);
      tile.style.setProperty('--dy', `${Math.round((Math.random() - 0.5) * 60)}px`);
      tile.classList.add('is-drifted');
      setTimeout(() => {
        tile.classList.remove('is-drifted');
        tile.style.transform = '';
      }, 1100);
      if (hint) hint.textContent = kind === 'tilt'
        ? 'Tilt uses perspective and a 7-degree cap, no library.'
        : 'Drift is a transform with a snap-back. Try another tile.';
    });
  });
})();
