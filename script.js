
(() => {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Footer year                                                        */
  /* ------------------------------------------------------------------ */

  const yearEl = document.getElementById('year');

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------ */
  /* Nav: scrolled state + build progress line                          */
  /* ------------------------------------------------------------------ */

  const nav = document.getElementById('nav');
  const buildFill = document.getElementById('buildFill');

  function onScroll() {
    const scrollY = window.scrollY || document.documentElement.scrollTop;

    if (nav) {
      nav.classList.toggle('is-scrolled', scrollY > 24);
    }

    if (buildFill) {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;

      const pct = docHeight > 0
        ? Math.min(100, (scrollY / docHeight) * 100)
        : 0;

      buildFill.style.width = pct + '%';
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------ */
  /* Mobile nav                                                         */
  /* ------------------------------------------------------------------ */

  const burger = document.getElementById('navBurger');
  const navLinks = document.getElementById('navLinks');

  if (burger && navLinks) {

    burger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');

      burger.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {

      link.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      });

    });

  }

  /* ------------------------------------------------------------------ */
  /* Reveal-on-scroll                                                   */
  /* ------------------------------------------------------------------ */

  const revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {

    const revealObserver = new IntersectionObserver(
      (entries) => {

        entries.forEach((entry) => {

          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }

        });

      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -60px 0px'
      }
    );

    revealEls.forEach((el) => revealObserver.observe(el));

  } else {

    revealEls.forEach((el) => {
      el.classList.add('is-visible');
    });

  }

  /* ------------------------------------------------------------------ */
  /* Project slider — buttons + drag/swipe                              */
  /* ------------------------------------------------------------------ */

  const slider = document.getElementById('projectSlider');
  const track = document.getElementById('projectTrack');

  const cards = track ? Array.from(track.children) : [];

  const prevBtn = document.getElementById('prevProject');
  const nextBtn = document.getElementById('nextProject');

  const currentLabel = document.getElementById('slideCurrent');
  const totalLabel = document.getElementById('slideTotal');

  let currentIndex = 0;
  let cardWidth = 0;
  let gap = 0;

  function pad(n) {
    return String(n + 1).padStart(2, '0');
  }

  function measure() {

    if (!cards.length || !track) return;

    const style = window.getComputedStyle(track);

    gap = parseFloat(style.columnGap || style.gap || '0');

    cardWidth = cards[0].getBoundingClientRect().width + gap;

  }

  function updateSlider(animate = true) {

    if (!cards.length || !track) return;

    track.style.transition = animate ? '' : 'none';

    track.style.transform =
      `translateX(-${currentIndex * cardWidth}px)`;

    if (currentLabel) {
      currentLabel.textContent = pad(currentIndex);
    }

    if (prevBtn) {
      prevBtn.disabled = currentIndex === 0;
    }

    if (nextBtn) {
      nextBtn.disabled = currentIndex === cards.length - 1;
    }

  }

  function goTo(index) {

    currentIndex = Math.max(
      0,
      Math.min(cards.length - 1, index)
    );

    updateSlider(true);

  }

  if (slider && track && cards.length) {

    if (totalLabel) {
      totalLabel.textContent = pad(cards.length - 1);
    }

    measure();
    updateSlider(false);

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goTo(currentIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goTo(currentIndex + 1);
      });
    }

    window.addEventListener('resize', () => {
      measure();
      updateSlider(false);
    });

    /* Drag / swipe support */

    let isDragging = false;
    let startX = 0;
    let startTranslate = 0;
    let dragDelta = 0;

    function pointerDown(x) {

      isDragging = true;
      startX = x;
      dragDelta = 0;

      startTranslate = -currentIndex * cardWidth;

      slider.classList.add('is-dragging');

      track.style.transition = 'none';

    }

    function pointerMove(x) {

      if (!isDragging) return;

      dragDelta = x - startX;

      track.style.transform =
        `translateX(${startTranslate + dragDelta}px)`;

    }

    function pointerUp() {

      if (!isDragging) return;

      isDragging = false;

      slider.classList.remove('is-dragging');

      const threshold = cardWidth * 0.18;

      if (dragDelta < -threshold) {

        goTo(currentIndex + 1);

      } else if (dragDelta > threshold) {

        goTo(currentIndex - 1);

      } else {

        updateSlider(true);

      }

    }

    slider.addEventListener('mousedown', (e) => {
      pointerDown(e.clientX);
    });

    window.addEventListener('mousemove', (e) => {
      pointerMove(e.clientX);
    });

    window.addEventListener('mouseup', pointerUp);

    slider.addEventListener(
      'touchstart',
      (e) => {
        pointerDown(e.touches[0].clientX);
      },
      { passive: true }
    );

    slider.addEventListener(
      'touchmove',
      (e) => {
        pointerMove(e.touches[0].clientX);
      },
      { passive: true }
    );

    slider.addEventListener('touchend', pointerUp);

    /* Keyboard support */

    slider.setAttribute('tabindex', '0');

    slider.addEventListener('keydown', (e) => {

      if (e.key === 'ArrowRight') {
        goTo(currentIndex + 1);
      }

      if (e.key === 'ArrowLeft') {
        goTo(currentIndex - 1);
      }

    });

  }

  /* ------------------------------------------------------------------ */
  /* Contact form — Google Sheets integration                           */
  /* ------------------------------------------------------------------ */

  const form = document.getElementById('contactForm');

  if (form) {

    const successMsg = document.getElementById('formSuccess');

    const SCRIPT_URL =
      'https://script.google.com/macros/s/AKfycbwgRIJBmywrdo33PqlRCl7UGZkM3qHBaM99DEKfy8XHho3C3cgg9pYRdA6mTJQaFkLgYA/exec';

    const fields = {

      name: {
        input: document.getElementById('cf-name'),
        validate: (v) => v.trim().length > 1
      },

      email: {
        input: document.getElementById('cf-email'),
        validate: (v) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
      },

      message: {
        input: document.getElementById('cf-message'),
        validate: (v) => v.trim().length > 9
      }

    };

    /* Field validation state */

    function setFieldState(key, isValid) {

      const input = fields[key].input;

      if (!input) return;

      const field = input.closest('.form-field');

      if (field) {
        field.classList.toggle('has-error', !isValid);
      }

    }

    /* Validate on blur */

    Object.keys(fields).forEach((key) => {

      const input = fields[key].input;

      if (!input) {
        console.error(
          `[CONTACT FORM] Missing input element: ${key}`
        );
        return;
      }

      input.addEventListener('blur', () => {

        setFieldState(
          key,
          fields[key].validate(input.value)
        );

      });

    });

    /* Form submission */

    form.addEventListener('submit', async (e) => {

      e.preventDefault();

      console.log('[CONTACT FORM] Submission started');

      /* Validate all fields */

      let allValid = true;

      Object.keys(fields).forEach((key) => {

        const input = fields[key].input;

        if (!input) {
          allValid = false;
          return;
        }

        const valid = fields[key].validate(input.value);

        setFieldState(key, valid);

        if (!valid) {
          allValid = false;
        }

      });

      /* Stop if invalid */

      if (!allValid) {

        if (successMsg) {
          successMsg.classList.remove('is-visible');
        }

        const firstInvalid = Object.keys(fields).find((key) => {

          const input = fields[key].input;

          return !input || !fields[key].validate(input.value);

        });

        if (firstInvalid && fields[firstInvalid].input) {
          fields[firstInvalid].input.focus();
        }

        console.warn('[CONTACT FORM] Validation failed');

        return;

      }

      /* Disable submit button */

      const submitButton = form.querySelector('[type="submit"]');

      if (submitButton) {
        submitButton.disabled = true;
      }

      try {

        /* Prepare form data */

        const formData = new FormData(form);

        const params = new URLSearchParams();

        params.append('name', formData.get('name') || '');
        params.append('email', formData.get('email') || '');
        params.append('message', formData.get('message') || '');

        console.log('[CONTACT FORM] Sending to Google Apps Script');

        /* Send to Google Sheets */

        const response = await fetch(SCRIPT_URL, {
          method: 'POST',
          mode: 'no-cors',
          body: params
        });

        console.log(
          '[CONTACT FORM] Request completed. Response type:',
          response.type
        );

        /*
          IMPORTANT:
          no-cors does not allow reading the server response.
          Check Google Sheets Logs to verify actual saving.
        */

        /* Show success */

        if (successMsg) {
          successMsg.classList.add('is-visible');
        }

        form.reset();

        /* Reset validation styles */

        Object.keys(fields).forEach((key) => {
          setFieldState(key, true);
        });

        console.log('[CONTACT FORM] Form reset');

      } catch (error) {

        console.error(
          '[CONTACT FORM ERROR]',
          error
        );

        if (successMsg) {
          successMsg.classList.remove('is-visible');
        }

        alert(
          'Unable to submit your message. Please try again.'
        );

      } finally {

        /* Re-enable button */

        if (submitButton) {
          submitButton.disabled = false;
        }

      }

    });

  }

})();
