/* ════════════════════════════════════════════════
   AUSWIDE GLOBAL — MAIN JAVASCRIPT
   BDO India layout converted to Auswide branding
   ════════════════════════════════════════════════ */

(function () {
  'use strict';

  const header      = document.getElementById('siteHeader');
  const navbar      = document.getElementById('mainNavbar');
  const hamburger   = document.getElementById('hamburger');
  const mobileNav   = document.getElementById('mobileNav');
  const scrollTopBtn = document.getElementById('scrollTop');

  let lastScrollY = 0;
  let ticking = false;

  /* ─── Scroll Behaviour ────────────────── */
  function onScroll() {
    const scrollY = window.scrollY;

    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 60);
      header.classList.toggle('hide-top', scrollY > 100);
    }

    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle('is-visible', scrollY > 500);
    }

    lastScrollY = scrollY;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });

  /* ─── Scroll to Top ───────────────────── */
  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ─── Mobile Navigation ───────────────── */
  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('is-open');
      hamburger.classList.toggle('is-open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    document.addEventListener('click', (e) => {
      if (navbar && !navbar.contains(e.target) && mobileNav.classList.contains('is-open')) {
        mobileNav.classList.remove('is-open');
        hamburger.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* ─── Mobile Accordion ────────────────── */
  document.querySelectorAll('.mobile-nav__item--accordion').forEach(item => {
    const btn = item.querySelector('.mobile-nav__btn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  });

  /* ─── Intersection Observer: Animations ─ */
  const animatedEls = document.querySelectorAll('[data-animate]');
  if (animatedEls.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    animatedEls.forEach(el => observer.observe(el));
  } else {
    animatedEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ─── Number Counter ──────────────────── */
  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10);
    const duration = 2000;
    const start = performance.now();
    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString();
    }
    requestAnimationFrame(step);
  }

  const counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(el => counterObserver.observe(el));
  }

  /* ─── Featured Topics Interaction ────── */
  const topicContainers = document.querySelectorAll('.trending-topics__insight-container');
  const topicImage = document.getElementById('topicImage');
  const topicIcons = [
    'fas fa-laptop-code',
    'fas fa-shield-alt',
    'fas fa-file-invoice-dollar',
    'fas fa-chart-pie'
  ];
  const topicGradients = [
    'linear-gradient(135deg, #0056a6 0%, #0d1b2a 100%)',
    'linear-gradient(135deg, #0097a7 0%, #00796b 100%)',
    'linear-gradient(135deg, #0d1b2a 0%, #003d7a 100%)',
    'linear-gradient(135deg, #003d7a 0%, #0097a7 100%)'
  ];

  if (topicContainers.length) {
    topicContainers.forEach((container, i) => {
      container.addEventListener('click', () => {
        topicContainers.forEach(t => t.classList.remove('trending-topics__insight-container--active'));
        container.classList.add('trending-topics__insight-container--active');
        if (topicImage && topicIcons[i]) {
          topicImage.innerHTML = `<i class="${topicIcons[i]}"></i>`;
          topicImage.style.background = topicGradients[i] || topicGradients[0];
        }
      });
    });
  }

  /* ─── Hero Thumbnail Carousel ─────────── */
  const heroThumbs   = document.querySelectorAll('.hero-thumb');
  const heroPrev     = document.getElementById('heroCarouselPrev');
  const heroNext     = document.getElementById('heroCarouselNext');

  if (heroThumbs.length) {
    let heroIdx = 0;
    function setHeroThumb(idx) {
      heroIdx = (idx + heroThumbs.length) % heroThumbs.length;
      heroThumbs.forEach((t, i) => t.classList.toggle('is-active', i === heroIdx));
    }
    heroThumbs.forEach((t, i) => t.addEventListener('click', () => setHeroThumb(i)));
    if (heroPrev) heroPrev.addEventListener('click', () => setHeroThumb(heroIdx - 1));
    if (heroNext) heroNext.addEventListener('click', () => setHeroThumb(heroIdx + 1));
    setInterval(() => setHeroThumb(heroIdx + 1), 4500);
  }

  /* ─── Insight Carousel ────────────────── */
  const insightTrack = document.getElementById('insightCarouselTrack');
  const insightPrev  = document.getElementById('insightPrev');
  const insightNext  = document.getElementById('insightNext');

  if (insightTrack) {
    const cards = insightTrack.querySelectorAll('.animated-card');
    let insightIdx = 0;

    function getVisible() {
      if (window.innerWidth <= 640)  return 1;
      if (window.innerWidth <= 1024) return 2;
      return 4;
    }

    function goInsight(idx) {
      const visible = getVisible();
      const max = Math.max(0, cards.length - visible);
      insightIdx = Math.max(0, Math.min(idx, max));
      const cardW = cards[0].offsetWidth;
      insightTrack.style.transform = `translateX(-${insightIdx * cardW}px)`;
    }

    if (insightPrev) insightPrev.addEventListener('click', () => goInsight(insightIdx - 1));
    if (insightNext) insightNext.addEventListener('click', () => goInsight(insightIdx + 1));
    window.addEventListener('resize', () => goInsight(0));
  }

  /* ─── Insight Filter Pills ────────────── */
  document.querySelectorAll('.pill-container__item[data-filter]').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.pill-container__item').forEach(p => p.classList.remove('pill-container__item--active'));
      pill.classList.add('pill-container__item--active');
    });
  });

  /* ─── FAQ Accordion ───────────────────── */
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn = item.querySelector('.faq-question');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  });

  /* ─── Contact Form ────────────────────── */
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
      setTimeout(() => {
        if (btn) btn.style.display = 'none';
        if (formSuccess) formSuccess.classList.add('is-visible');
        contactForm.reset();
      }, 1200);
    });
  }

  /* ─── Smooth anchor scroll ────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--top-bar-h')) || 40) +
                     (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--navbar-h')) || 72) + 16;
      window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
    });
  });

  /* ─── Init ────────────────────────────── */
  onScroll();

})();
