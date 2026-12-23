
(function () {
  const root = document.documentElement;
  const storageKey = 'tj-lang';
  let currentLang = 'ko';

  function safeGetLang() {
    try {
      return localStorage.getItem(storageKey) || root.getAttribute('data-lang') || 'ko';
    } catch (e) {
      return root.getAttribute('data-lang') || 'ko';
    }
  }

  function safeSetLang(lang) {
    try {
      localStorage.setItem(storageKey, lang);
    } catch (e) {}
  }

  function applyDataAttributes(lang) {
    document.querySelectorAll('[data-placeholder-ko]').forEach(function (el) {
      const value = lang === 'en' ? el.getAttribute('data-placeholder-en') : el.getAttribute('data-placeholder-ko');
      if (value) el.setAttribute('placeholder', value);
    });

    document.querySelectorAll('[data-text-ko]').forEach(function (el) {
      const value = lang === 'en' ? el.getAttribute('data-text-en') : el.getAttribute('data-text-ko');
      if (value !== null) el.textContent = value;
    });

    document.querySelectorAll('[data-html-ko]').forEach(function (el) {
      const value = lang === 'en' ? el.getAttribute('data-html-en') : el.getAttribute('data-html-ko');
      if (value !== null) el.innerHTML = value;
    });

    document.querySelectorAll('[data-aria-ko]').forEach(function (el) {
      const value = lang === 'en' ? el.getAttribute('data-aria-en') : el.getAttribute('data-aria-ko');
      if (value) el.setAttribute('aria-label', value);
    });

    document.querySelectorAll('[data-title-ko]').forEach(function (el) {
      const value = lang === 'en' ? el.getAttribute('data-title-en') : el.getAttribute('data-title-ko');
      if (value && el.hasAttribute('title')) el.setAttribute('title', value);
    });
  }

  function applyLang(lang) {
    currentLang = lang === 'en' ? 'en' : 'ko';
    root.setAttribute('data-lang', currentLang);
    root.setAttribute('lang', currentLang);
    document.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-lang-btn') === currentLang);
    });
    applyDataAttributes(currentLang);
    safeSetLang(currentLang);
  }

  const menuBtn = document.querySelector('[data-menu-btn]');
  const mobileNav = document.querySelector('[data-mobile-nav]');

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', function () {
      const isOpen = mobileNav.classList.toggle('open');
      document.body.classList.toggle('menu-open', isOpen);
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        document.body.classList.remove('menu-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('[data-nav] a').forEach(function (link) {
    const href = link.getAttribute('href');
    if (href === current) link.classList.add('active');
  });

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const lightbox = document.querySelector('[data-lightbox]');
  const lightboxImg = lightbox ? lightbox.querySelector('[data-lightbox-img]') : null;
  const lightboxTitle = lightbox ? lightbox.querySelector('[data-lightbox-title]') : null;
  const lightboxClose = lightbox ? lightbox.querySelector('[data-lightbox-close]') : null;

  function getLangTitle(el) {
    return currentLang === 'en'
      ? (el.getAttribute('data-title-en') || el.getAttribute('data-title') || '')
      : (el.getAttribute('data-title-ko') || el.getAttribute('data-title') || '');
  }

  function openLightbox(src, title) {
    if (!lightbox || !lightboxImg || !src) return;
    lightboxImg.src = src;
    lightboxImg.alt = title || '';
    if (lightboxTitle) lightboxTitle.textContent = title || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox || !lightboxImg) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setTimeout(function () {
      lightboxImg.src = '';
      lightboxImg.alt = '';
      if (lightboxTitle) lightboxTitle.textContent = '';
    }, 120);
  }

  document.addEventListener('click', function (event) {
    const trigger = event.target.closest('[data-open-lightbox]');
    if (trigger) {
      event.preventDefault();
      const src = trigger.getAttribute('data-src') || trigger.getAttribute('href');
      openLightbox(src, getLangTitle(trigger));
      return;
    }

    const langBtn = event.target.closest('[data-lang-btn]');
    if (langBtn) {
      applyLang(langBtn.getAttribute('data-lang-btn'));
      return;
    }

    if (lightbox && event.target === lightbox) closeLightbox();
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeLightbox();
  });

  document.querySelectorAll('[data-slider]').forEach(function (slider) {
    const track = slider.querySelector('[data-slider-track]');
    const slides = Array.from(slider.querySelectorAll('[data-slide]'));
    const dotsWrap = slider.querySelector('[data-slider-dots]');
    const prev = slider.querySelector('[data-prev]');
    const next = slider.querySelector('[data-next]');
    const tabs = Array.from(slider.querySelectorAll('[data-slide-to]'));
    const currentLabel = slider.querySelector('[data-slider-current]');
    const totalLabel = slider.querySelector('[data-slider-total]');
    let index = 0;

    if (!track || !slides.length) return;

    function renderDots() {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = '';
      slides.forEach(function (_, i) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('aria-label', 'Go to slide ' + (i + 1));
        btn.classList.toggle('active', i === index);
        btn.addEventListener('click', function () {
          go(i);
        });
        dotsWrap.appendChild(btn);
      });
    }

    function go(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(' + (-100 * index) + '%)';
      slides.forEach(function (slide, slideIndex) {
        slide.setAttribute('aria-hidden', String(slideIndex !== index));
      });
      tabs.forEach(function (tab, tabIndex) {
        const isActive = tabIndex === index;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-selected', String(isActive));
        tab.setAttribute('tabindex', isActive ? '0' : '-1');
      });
      if (currentLabel) currentLabel.textContent = String(index + 1).padStart(2, '0');
      renderDots();
    }

    if (prev) prev.addEventListener('click', function () { go(index - 1); });
    if (next) next.addEventListener('click', function () { go(index + 1); });
    if (totalLabel) totalLabel.textContent = String(slides.length).padStart(2, '0');

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        go(Number(tab.getAttribute('data-slide-to')) || 0);
      });
      tab.addEventListener('keydown', function (event) {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        go(index + (event.key === 'ArrowRight' ? 1 : -1));
        if (tabs[index]) tabs[index].focus();
      });
    });

    let touchStartX = 0;
    let touchEndX = 0;

    track.addEventListener('touchstart', function (event) {
      touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });

    track.addEventListener('touchend', function (event) {
      touchEndX = event.changedTouches[0].clientX;
      const delta = touchEndX - touchStartX;
      if (Math.abs(delta) < 40) return;
      if (delta < 0) go(index + 1);
      if (delta > 0) go(index - 1);
    }, { passive: true });

    go(0);
  });

  applyLang(safeGetLang());

  const inquiry = document.querySelector('[data-inquiry-form]');
  if (inquiry) {
    const status = inquiry.querySelector('[data-form-status]');
    const button = inquiry.querySelector('[type="submit"]');
    const say = function (ko, en) { status.textContent = currentLang === 'en' ? en : ko; };
    inquiry.addEventListener('submit', function (event) {
      event.preventDefault();
      button.disabled = true;
      say('문의 내용을 보내고 있습니다.', 'Sending your inquiry.');
      fetch(inquiry.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), { method: 'POST', body: new FormData(inquiry), headers: { Accept: 'application/json' } })
        .then(function (res) {
          if (!res.ok) throw new Error(String(res.status));
          return res.json();
        })
        .then(function (data) {
          if (String(data.success) !== 'true') throw new Error(data.message || 'not accepted');
          inquiry.reset();
          say('문의가 접수되었습니다. 검토 후 연락드리겠습니다.', 'Your inquiry has been received. We will reply after review.');
        })
        .catch(function () {
          say('전송하지 못했습니다. tj@tjcompany.co.kr로 메일을 보내시거나 02-2038-8681로 전화 주세요.', 'Your inquiry was not sent. Please email tj@tjcompany.co.kr or call +82 2 2038 8681.');
        })
        .then(function () { button.disabled = false; });
    });
  }
})();
