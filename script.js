(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktop = window.matchMedia('(min-width: 1025px)').matches;

  // Enable JS-based reveal hiding. Without this class, [data-reveal] elements stay visible (safe fallback).
  if (!reduceMotion) document.documentElement.classList.add('has-js');

  /* ---------- Lenis smooth scroll ---------- */
  let lenis = null;
  if (!reduceMotion && window.Lenis) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      smoothTouch: false,
      touchMultiplier: 1.5,
    });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  /* ---------- nav: scroll state + smooth anchor + mobile ---------- */
  const nav = document.getElementById('nav');
  const navMobile = document.getElementById('navMobile');
  const burger = document.querySelector('.nav-burger');

  const setNavState = () => {
    if (window.scrollY > 24) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  setNavState();
  window.addEventListener('scroll', setNavState, { passive: true });

  // Burger menu
  if (burger && navMobile) {
    burger.addEventListener('click', () => {
      const open = navMobile.classList.toggle('open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
      if (lenis) open ? lenis.stop() : lenis.start();
    });
    navMobile.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') {
        navMobile.classList.remove('open');
        burger.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        if (lenis) lenis.start();
      }
    });
  }

  // Smooth anchor scrolling via Lenis
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -80, duration: 1.4 });
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ---------- reveal animations via IntersectionObserver ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -8% 0px' }
    );
    revealEls.forEach((el) => {
      // If already in viewport on load, reveal immediately
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.classList.add('revealed');
      } else {
        io.observe(el);
      }
    });
  } else {
    revealEls.forEach((el) => el.classList.add('revealed'));
  }

  // Failsafe: any reveal still hidden 4s after load gets shown anyway
  window.addEventListener('load', () => {
    setTimeout(() => {
      document.querySelectorAll('[data-reveal]:not(.revealed)').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.2) el.classList.add('revealed');
      });
    }, 1500);
  });

  /* ---------- GSAP enhancements ---------- */
  if (!reduceMotion && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    // Connect Lenis to ScrollTrigger
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    // Hero parallax
    gsap.to('.hero-img', {
      yPercent: 14,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });

    // Hero copy lift / fade as user scrolls past hero
    gsap.to('.hero-content', {
      yPercent: -10,
      opacity: 0.4,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom 30%',
        scrub: true,
      },
    });

    // Subtle gallery image float on scroll
    gsap.utils.toArray('.gallery-tile img').forEach((img) => {
      gsap.fromTo(
        img,
        { y: -10 },
        {
          y: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: img,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.5,
          },
        }
      );
    });

    // Service image parallax
    gsap.utils.toArray('.service-img img').forEach((img) => {
      gsap.fromTo(
        img,
        { y: -20 },
        {
          y: 20,
          ease: 'none',
          scrollTrigger: {
            trigger: img.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
          },
        }
      );
    });
  }

  /* ---------- floating call button ---------- */
  const floatCall = document.querySelector('.float-call');
  if (floatCall) {
    const updateFloat = () => {
      if (window.scrollY > 600) floatCall.classList.add('show');
      else floatCall.classList.remove('show');
    };
    updateFloat();
    window.addEventListener('scroll', updateFloat, { passive: true });
  }

  /* ---------- custom cursor (desktop only) ---------- */
  if (isDesktop && !reduceMotion) {
    const cursor = document.querySelector('.cursor');
    if (cursor) {
      let mx = 0, my = 0, cx = 0, cy = 0;
      window.addEventListener('mousemove', (e) => {
        mx = e.clientX - 16;
        my = e.clientY - 16;
        cursor.style.opacity = '1';
      });
      const animate = () => {
        cx += (mx - cx) * 0.15;
        cy += (my - cy) * 0.15;
        cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
        requestAnimationFrame(animate);
      };
      animate();

      document.querySelectorAll('a, button, .btn, .service-img, .gallery-tile, .showcase-card, .faq-item summary, input, textarea, select').forEach((el) => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
      });

      document.addEventListener('mouseleave', () => (cursor.style.opacity = '0'));
    }
  }

  /* ---------- FAQ — single-open accordion ---------- */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (item.open) {
        faqItems.forEach((other) => {
          if (other !== item && other.open) other.open = false;
        });
      }
    });
  });

  /* ---------- contact form ---------- */
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');

  const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRx = /^[\d\s\-\+\(\)]{8,}$/;

  const setError = (input, msg) => {
    input.style.borderColor = '#FF8B7A';
    input.setAttribute('aria-invalid', 'true');
    if (status) {
      status.textContent = msg;
      status.className = 'form-status error';
    }
  };
  const clearError = (input) => {
    input.style.borderColor = '';
    input.removeAttribute('aria-invalid');
  };

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (status) { status.textContent = ''; status.className = 'form-status'; }
      const fd = new FormData(form);
      const name = (fd.get('name') || '').toString().trim();
      const phone = (fd.get('phone') || '').toString().trim();
      const email = (fd.get('email') || '').toString().trim();
      const vehicle = (fd.get('vehicle') || '').toString().trim();
      const pkg = (fd.get('package') || '').toString().trim();

      // Validate
      if (!name) return setError(form.querySelector('[name="name"]'), 'Please add your name.');
      if (!phoneRx.test(phone)) return setError(form.querySelector('[name="phone"]'), 'Please add a contactable phone number.');
      if (email && !emailRx.test(email)) return setError(form.querySelector('[name="email"]'), 'Please check your email looks right.');
      if (!vehicle) return setError(form.querySelector('[name="vehicle"]'), 'Tell Macy what car you drive.');
      if (!pkg) return setError(form.querySelector('[name="package"]'), 'Pick a package — or "Not sure" works too.');

      form.querySelectorAll('input,select,textarea').forEach(clearError);

      const btn = form.querySelector('button[type="submit"]');
      const originalBtnHTML = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = 'Sending…';

      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: fd,
          headers: { Accept: 'application/json' },
        });
        if (res.ok) {
          form.reset();
          if (status) {
            status.textContent = 'Thanks! Macy will be in touch shortly.';
            status.className = 'form-status success';
          }
        } else {
          throw new Error('Form submission failed');
        }
      } catch (err) {
        if (status) {
          status.innerHTML = "Couldn't send right now. Please call Macy on <a href='tel:0448337126' style='color:var(--gold)'>0448 337 126</a>.";
          status.className = 'form-status error';
        }
      } finally {
        btn.disabled = false;
        btn.innerHTML = originalBtnHTML;
      }
    });

    // Clear errors as user types
    form.querySelectorAll('input,select,textarea').forEach((field) => {
      field.addEventListener('input', () => clearError(field));
    });
  }

  /* ---------- magnetic primary CTAs (desktop only) ---------- */
  if (isDesktop && !reduceMotion) {
    document.querySelectorAll('.btn-primary').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.15;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.15;
        btn.style.transform = `translate(${dx}px, ${dy - 2}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ---------- footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
