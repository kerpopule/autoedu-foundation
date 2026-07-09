/* =========================================================
   AutoEDU Foundation — landing page interactions
   ========================================================= */

(function () {
  'use strict';

  // ---- Year in footer ----
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---- Nav scroll state + mobile drawer ----
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navDrawer = document.getElementById('navDrawer');

  const onScroll = () => {
    if (!nav) return;
    if (window.scrollY > 8) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (navToggle && navDrawer) {
    navToggle.addEventListener('click', () => {
      const open = navDrawer.classList.toggle('open');
      navDrawer.hidden = !open;
      navToggle.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', String(open));
    });
    // Close drawer when a link is tapped
    navDrawer.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navDrawer.classList.remove('open');
        navDrawer.hidden = true;
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---- Reveal on scroll ----
  const revealSelectors = [
    '.hero-copy > *',
    '.hero-visual',
    '.section-tag',
    '.h2',
    '.prose',
    '.value-card',
    '.program-card',
    '.impact-stat',
    '.story-card',
    '.help-card',
    '.newsletter',
    '.strip-label',
    '.logo-pill',
    '.footer-inner > *'
  ];
  const revealItems = document.querySelectorAll(revealSelectors.join(','));
  revealItems.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${Math.min(i * 30, 240)}ms`;
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealItems.forEach(el => io.observe(el));
  } else {
    revealItems.forEach(el => el.classList.add('is-visible'));
  }

  // ---- Counter animation in impact section ----
  const counters = document.querySelectorAll('.impact-num');
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target || '0', 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1400;
    const start = performance.now();
    const startVal = 0;
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const isZero = target === 0;
    const format = (n) => {
      if (suffix === '%') return Math.round(n) + '%';
      if (suffix === '+') return Math.round(n).toLocaleString() + '+';
      if (isZero) return '$0';
      return Math.round(n).toLocaleString();
    };
    const tick = (now) => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / duration);
      const val = startVal + (target - startVal) * ease(p);
      el.textContent = format(val);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = format(target);
    };
    if (isZero) { el.textContent = '$0'; return; }
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          co.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(c => co.observe(c));
  } else {
    counters.forEach(animateCounter);
  }

  // ---- Newsletter form ----
  const form = document.getElementById('newsletterForm');
  const formMsg = document.getElementById('formMsg');
  if (form && formMsg) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      const value = (input.value || '').trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      if (!valid) {
        formMsg.style.color = '#b04a3a';
        formMsg.textContent = 'Please enter a valid email address.';
        input.focus();
        return;
      }
      // Persist locally so the same device doesn't subscribe twice
      try {
        const key = 'autoedu:subscribe';
        const prev = JSON.parse(localStorage.getItem(key) || '[]');
        if (!prev.includes(value)) prev.push(value);
        localStorage.setItem(key, JSON.stringify(prev));
      } catch (_) { /* storage may be blocked */ }

      formMsg.style.color = '';
      formMsg.textContent = 'Thanks — this demo form saved your email on this device. For now, please email hello@autoedu.org to start a conversation.';
      input.value = '';
      setTimeout(() => { formMsg.textContent = ''; }, 6000);
    });
  }

  // ---- Help card click → smooth scroll to newsletter (placeholder CTA) ----
  const helpCards = document.querySelectorAll('.help-card');
  helpCards.forEach(card => {
    const handler = () => {
      const newsletter = document.querySelector('.newsletter');
      if (newsletter) {
        newsletter.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const input = document.getElementById('email');
        if (input) setTimeout(() => input.focus({ preventScroll: true }), 500);
      }
    };
    card.addEventListener('click', handler);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handler();
      }
    });
  });

  // ---- Subtle parallax on hero orbs (rAF, respects reduced motion) ----
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroVisual = document.querySelector('.hero-visual');
  if (heroVisual && !reduceMotion && window.innerWidth > 720) {
    const orbs = heroVisual.querySelectorAll('.orb-card');
    let mx = 0, my = 0, tx = 0, ty = 0;
    const onMove = (e) => {
      const r = heroVisual.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tx = x * 14;
      ty = y * 10;
    };
    window.addEventListener('mousemove', onMove);
    const loop = () => {
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;
      orbs.forEach((o, i) => {
        const f = (i + 1) * 0.5;
        o.style.translate = `${mx * f}px ${my * f}px`;
      });
      requestAnimationFrame(loop);
    };
    loop();
    window.addEventListener('mousemove', onMove);
  }
})();
