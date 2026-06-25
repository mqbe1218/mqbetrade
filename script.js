/**
 * ============================================
 * THE PRO TRADING (TPT) - MAIN JAVASCRIPT
 * ============================================
 * Author: Muhammad Qadeer
 * Description: Premium Trading Website Interactions
 * Standard: ES6+ Vanilla JavaScript
 * ============================================
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* ==========================================
     UTILITY FUNCTIONS
     ========================================== */
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const debounce = (fn, delay = 100) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  };

  const throttle = (fn, limit = 100) => {
    let inThrottle;
    return (...args) => {
      if (!inThrottle) {
        fn.apply(this, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  };

  const isTouchDevice = () =>
    'ontouchstart' in window || navigator.maxTouchPoints > 0;

  /* ==========================================
     LOADER SYSTEM
     ========================================== */
  const initLoader = () => {
    const loader = $('.page-loader');
    if (!loader) return;

    const hideLoader = () => {
      loader.classList.add('hidden');
      setTimeout(() => loader.remove(), 600);
    };

    if (document.readyState === 'complete') {
      hideLoader();
    } else {
      window.addEventListener('load', hideLoader);
      setTimeout(hideLoader, 5000);
    }
  };

  /* ==========================================
     STICKY NAVBAR & ACTIVE SECTION HIGHLIGHTING
     ========================================== */
  const initNavbar = () => {
    const header = $('.site-header');
    if (!header) return;

    const handleScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 50);
    };

    window.addEventListener('scroll', throttle(handleScroll, 50));
  };

  const initActiveSection = () => {
    const sections = $$('section[id]');
    const navLinks = $$('.nav-link');
    if (!sections.length || !navLinks.length) return;

    const observerOptions = {
      rootMargin: '-30% 0px -70% 0px',
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, observerOptions);

    sections.forEach((section) => observer.observe(section));
  };

  /* ==========================================
     SMOOTH SCROLLING
     ========================================== */
  const initSmoothScroll = () => {
    const navLinks = $$('a[href^="#"]');
    const header = $('.site-header');
    const headerHeight = header ? header.offsetHeight : 80;

    navLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href || href === '#') return;

        const target = $(href);
        if (!target) return;

        e.preventDefault();

        const top = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        window.scrollTo({ top, behavior: 'smooth' });

        // Close mobile menu if open
        const mobileMenu = $('.nav-menu');
        const toggleBtn = $('.mobile-menu-toggle');
        if (mobileMenu && mobileMenu.classList.contains('active')) {
          mobileMenu.classList.remove('active');
          if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
        }
      });
    });
  };

  /* ==========================================
     MOBILE MENU
     ========================================== */
  const initMobileMenu = () => {
    const toggleBtn = $('.mobile-menu-toggle');
    const menu = $('.nav-menu');
    if (!toggleBtn || !menu) return;

    const closeMenu = () => {
      menu.classList.remove('active');
      toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };

    const openMenu = () => {
      menu.classList.add('active');
      toggleBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    };

    toggleBtn.addEventListener('click', () => {
      if (menu.classList.contains('active')) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    document.addEventListener('click', (e) => {
      if (
        menu.classList.contains('active') &&
        !menu.contains(e.target) &&
        !toggleBtn.contains(e.target)
      ) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('active')) {
        closeMenu();
      }
    });
  };

  /* ==========================================
     SCROLL REVEAL ANIMATIONS
     ========================================== */
  const initScrollReveal = () => {
    const revealElements = $$('[data-reveal]');
    if (!revealElements.length) {
      // Auto-assign to major sections and cards
      $$('.section-header, .service-card, .feature-item, .stat-item, .partner-card, .social-card, .chart-container, .market-widget, .skill-category, .faq-item, .about-grid, .mentor-content, .contact-wrapper').forEach((el, i) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = `opacity 0.7s ease ${i * 0.05}s, transform 0.7s ease ${i * 0.05}s`;
        el.classList.add('will-reveal');
      });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    $$('.will-reveal').forEach((el) => observer.observe(el));

    // Fallback for data-reveal elements
    revealElements.forEach((el) => {
      el.style.opacity = '0';
      const animation = el.dataset.reveal || 'fade-up';
      const delay = el.dataset.revealDelay || '0';

      let transform = 'translateY(30px)';
      if (animation === 'fade-left') transform = 'translateX(-30px)';
      if (animation === 'fade-right') transform = 'translateX(30px)';
      if (animation === 'zoom-in') transform = 'scale(0.95)';

      el.style.transform = transform;
      el.style.transition = `opacity 0.8s ease ${delay}ms, transform 0.8s ease ${delay}ms`;

      const elObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            el.style.opacity = '1';
            el.style.transform = 'none';
            elObserver.unobserve(el);
          }
        },
        { threshold: 0.1 }
      );
      elObserver.observe(el);
    });
  };

  /* ==========================================
     TYPING EFFECT
     ========================================== */
  const initTypingEffect = () => {
    const tagline = $('.hero-tagline');
    if (!tagline) return;

    const phrases = [
      'Crypto Futures Trader',
      'Forex Trader',
      'Stock Market Analyst',
      'Technical Analyst',
      'Risk Management Expert',
    ];

    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 100;

    const type = () => {
      const currentPhrase = phrases[phraseIndex];
      const displayedText = isDeleting
        ? currentPhrase.substring(0, charIndex - 1)
        : currentPhrase.substring(0, charIndex + 1);

      tagline.textContent = displayedText;

      if (isDeleting) {
        typeSpeed = 50;
      } else {
        typeSpeed = 100;
      }

      if (!isDeleting && displayedText === currentPhrase) {
        typeSpeed = 2000;
        isDeleting = true;
      } else if (isDeleting && displayedText === '') {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        typeSpeed = 500;
      }

      charIndex = isDeleting ? charIndex - 1 : charIndex + 1;
      setTimeout(type, typeSpeed);
    };

    setTimeout(type, 1000);
  };

  /* ==========================================
     ANIMATED COUNTERS
     ========================================== */
  const initCounters = () => {
    const counters = $$('.stat-number[data-target]');
    if (!counters.length) return;

    const animateCounter = (el) => {
      const target = parseInt(el.dataset.target, 10);
      if (isNaN(target)) return;

      const duration = 2000;
      const startTime = performance.now();
      const startValue = 0;

      const update = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const current = Math.floor(startValue + (target - startValue) * easeOutQuart);

        el.textContent = current.toLocaleString();

        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          el.textContent = target.toLocaleString();
        }
      };

      requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
            entry.target.classList.add('counted');
            animateCounter(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((counter) => observer.observe(counter));
  };

  /* ==========================================
     IMAGE SLIDER
     ========================================== */
  const initSlider = () => {
    const slider = $('.gallery-slider');
    const track = $('.gallery-track');
    const slides = $$('.gallery-slide');
    const prevBtn = $('.gallery-prev');
    const nextBtn = $('.gallery-next');
    const indicators = $$('.indicator');

    if (!slider || !track || !slides.length) return;

    let currentSlide = 0;
    let autoSlideInterval;
    const totalSlides = slides.length;
    const slideDuration = 5000;
    let isDragging = false;
    let startPos = 0;
    let currentTranslate = 0;

    const goToSlide = (index) => {
      if (index < 0) index = totalSlides - 1;
      if (index >= totalSlides) index = 0;

      currentSlide = index;
      track.style.transform = `translateX(-${currentSlide * 100}%)`;

      indicators.forEach((ind, i) => {
        ind.classList.toggle('active', i === currentSlide);
        ind.setAttribute('aria-selected', i === currentSlide);
      });
    };

    const nextSlide = () => goToSlide(currentSlide + 1);
    const prevSlide = () => goToSlide(currentSlide - 1);

    const startAutoSlide = () => {
      clearInterval(autoSlideInterval);
      autoSlideInterval = setInterval(nextSlide, slideDuration);
    };

    const stopAutoSlide = () => clearInterval(autoSlideInterval);

    if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); startAutoSlide(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); startAutoSlide(); });

    indicators.forEach((indicator, index) => {
      indicator.addEventListener('click', () => {
        goToSlide(index);
        startAutoSlide();
      });
    });

    // Touch support
    track.addEventListener('touchstart', (e) => {
      isDragging = true;
      startPos = e.touches[0].clientX;
      stopAutoSlide();
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      if (!isDragging) return;
      isDragging = false;
      const endPos = e.changedTouches[0].clientX;
      const diff = startPos - endPos;

      if (Math.abs(diff) > 50) {
        diff > 0 ? nextSlide() : prevSlide();
      }
      startAutoSlide();
    }, { passive: true });

    // Pause on hover
    slider.addEventListener('mouseenter', stopAutoSlide);
    slider.addEventListener('mouseleave', startAutoSlide);

    startAutoSlide();
  };

  /* ==========================================
     PARTNER CARDS - TILT EFFECT
     ========================================== */
  const initPartnerCards = () => {
    if (isTouchDevice()) return;

    const cards = $$('.partner-card');
    cards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  };

  /* ==========================================
     SERVICE CARDS - ENHANCED HOVER
     ========================================== */
  const initServiceCards = () => {
    const cards = $$('.service-card');
    cards.forEach((card) => {
      card.addEventListener('mouseenter', () => {
        cards.forEach((c) => {
          if (c !== card) c.style.opacity = '0.6';
        });
      });

      card.addEventListener('mouseleave', () => {
        cards.forEach((c) => {
          c.style.opacity = '1';
        });
      });
    });
  };

  /* ==========================================
     TRADINGVIEW PLACEHOLDER STRUCTURE
     ========================================== */
  const initTradingViewPlaceholders = () => {
    const tradingPairs = [
      { id: 'chart-btcusdt', symbol: 'BTCUSDT' },
      { id: 'chart-ethusdt', symbol: 'ETHUSDT' },
      { id: 'chart-xauusd', symbol: 'XAUUSD' },
      { id: 'chart-nasdaq', symbol: 'NASDAQ' },
      { id: 'chart-us30', symbol: 'US30' },
      { id: 'chart-eurusd', symbol: 'EURUSD' },
      { id: 'chart-gbpusd', symbol: 'GBPUSD' },
      { id: 'chart-dxy', symbol: 'DXY' },
    ];

    tradingPairs.forEach(({ id, symbol }) => {
      const container = $(`#${id} .chart-placeholder`);
      if (!container) return;

      container.innerHTML = `
        <div class="tradingview-loading">
          <span>${symbol} Chart</span>
          <small>TradingView widget ready for initialization</small>
        </div>
      `;
    });

    window.TPT = window.TPT || {};
    window.TPT.initTradingViewWidget = (containerId, symbol, interval = '1D') => {
      const container = $(`#${containerId}`);
      if (!container) {
        console.warn(`Container #${containerId} not found`);
        return;
      }
      console.log(`TradingView widget initialized for ${symbol} (${interval})`);
    };
  };

  /* ==========================================
     MARKET DASHBOARD PLACEHOLDERS
     ========================================== */
  const initMarketDashboard = () => {
    const widgets = {
      'top-gainers': 'Top Gainers data will be populated here.',
      'top-losers': 'Top Losers data will be populated here.',
      'trending-coins': 'Trending coins data will be populated here.',
      'forex-market': 'Forex market rates will be populated here.',
      'stock-market': 'Stock market data will be populated here.',
      'fear-greed': 'Fear & Greed index will be populated here.',
      'economic-calendar': 'Economic calendar events will be populated here.',
    };

    Object.entries(widgets).forEach(([id, message]) => {
      const widget = $(`#${id} .market-data-placeholder`);
      if (widget) widget.textContent = message;
    });

    window.TPT = window.TPT || {};
    window.TPT.updateMarketWidget = (widgetId, data) => {
      const widget = $(`#${widgetId} .market-data-placeholder`);
      if (widget && data) widget.textContent = JSON.stringify(data);
    };
  };

  /* ==========================================
     FAQ ACCORDION
     ========================================== */
  const initFAQ = () => {
    const faqItems = $$('.faq-item');
    if (!faqItems.length) return;

    faqItems.forEach((item) => {
      const summary = item.querySelector('summary');
      if (!summary) return;

      summary.addEventListener('click', (e) => {
        e.preventDefault();

        const isOpen = item.hasAttribute('open');

        // Close all others
        faqItems.forEach((other) => {
          if (other !== item && other.hasAttribute('open')) {
            other.removeAttribute('open');
          }
        });

        if (isOpen) {
          item.removeAttribute('open');
        } else {
          item.setAttribute('open', '');
        }
      });
    });
  };

  /* ==========================================
     CONTACT FORM
     ========================================== */
  const initContactForm = () => {
    const form = $('.contact-form');
    if (!form) return;

    const nameField = $('#contact-name');
    const emailField = $('#contact-email');
    const subjectField = $('#contact-subject');
    const messageField = $('#contact-message');

    const showError = (field, message) => {
      const group = field?.closest('.form-group');
      if (!group) return;

      let error = group.querySelector('.form-error');
      if (!error) {
        error = document.createElement('span');
        error.className = 'form-error';
        error.style.cssText = 'color: #ff6b6b; font-size: 0.8rem; margin-top: 0.25rem; display: block;';
        group.appendChild(error);
      }
      error.textContent = message;
      field.style.borderColor = '#ff6b6b';
    };

    const clearError = (field) => {
      const group = field?.closest('.form-group');
      if (!group) return;
      const error = group.querySelector('.form-error');
      if (error) error.remove();
      field.style.borderColor = '';
    };

    const validateEmail = (email) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    [nameField, emailField, subjectField, messageField].forEach((field) => {
      if (!field) return;
      field.addEventListener('input', () => clearError(field));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let hasError = false;

      if (!nameField?.value.trim()) {
        showError(nameField, 'Please enter your name.');
        hasError = true;
      }
      if (!emailField?.value.trim()) {
        showError(emailField, 'Please enter your email.');
        hasError = true;
      } else if (!validateEmail(emailField.value.trim())) {
        showError(emailField, 'Please enter a valid email address.');
        hasError = true;
      }
      if (!subjectField?.value.trim()) {
        showError(subjectField, 'Please enter a subject.');
        hasError = true;
      }
      if (!messageField?.value.trim()) {
        showError(messageField, 'Please enter your message.');
        hasError = true;
      }

      if (hasError) return;

      const name = encodeURIComponent(nameField.value.trim());
      const email = encodeURIComponent(emailField.value.trim());
      const subject = encodeURIComponent(subjectField.value.trim());
      const message = encodeURIComponent(messageField.value.trim());

      const mailtoLink = `mailto:mqbekhang@gmail.com?subject=${subject}&body=Name: ${name}%0D%0AEmail: ${email}%0D%0A%0D%0AMessage:%0D%0A${message}`;

      window.location.href = mailtoLink;
    });
  };

  /* ==========================================
     SOCIAL BUTTON EFFECTS
     ========================================== */
  const initSocialButtons = () => {
    const socialCards = $$('.social-card');
    socialCards.forEach((card) => {
      card.addEventListener('mouseenter', () => {
        card.style.transform = 'translateX(8px) scale(1.02)';
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    const socialIcons = $$('.partner-social a, .social-icons a');
    socialIcons.forEach((icon) => {
      icon.addEventListener('click', function () {
        this.style.transform = 'scale(0.9)';
        setTimeout(() => {
          this.style.transform = '';
        }, 150);
      });
    });
  };

  /* ==========================================
     BACK TO TOP BUTTON
     ========================================== */
  const initBackToTop = () => {
    let btn = $('.back-to-top');
    if (!btn) {
      btn = document.createElement('button');
      btn.className = 'back-to-top';
      btn.innerHTML = '&#8593;';
      btn.setAttribute('aria-label', 'Back to top');
      btn.style.cssText = `
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background: linear-gradient(135deg, #00ff88, #00ccff);
        color: #050505;
        border: none;
        font-size: 1.5rem;
        cursor: pointer;
        z-index: 999;
        opacity: 0;
        visibility: hidden;
        transform: translateY(20px);
        transition: all 0.3s ease;
        box-shadow: 0 4px 15px rgba(0,255,136,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      `;
      document.body.appendChild(btn);
    }

    const toggleVisibility = () => {
      const scrolled = window.scrollY > 500;
      btn.style.opacity = scrolled ? '1' : '0';
      btn.style.visibility = scrolled ? 'visible' : 'hidden';
      btn.style.transform = scrolled ? 'translateY(0)' : 'translateY(20px)';
    };

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    window.addEventListener('scroll', throttle(toggleVisibility, 100));
  };

  /* ==========================================
     FLOATING BUTTONS (Telegram & WhatsApp)
     ========================================== */
  const initFloatingButtons = () => {
    const container = document.createElement('div');
    container.className = 'floating-buttons';
    container.style.cssText = `
      position: fixed;
      bottom: 2rem;
      left: 2rem;
      z-index: 998;
      display: flex;
      flex-direction: column;
      gap: 1rem;
      opacity: 0;
      transform: translateY(20px);
      transition: all 0.4s ease;
    `;

    const createButton = (href, icon, label, color) => {
      const a = document.createElement('a');
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', label);
      a.style.cssText = `
        width: 52px;
        height: 52px;
        border-radius: 50%;
        background: ${color};
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 15px rgba(0,0,0,0.3);
        transition: transform 0.3s ease, box-shadow 0.3s ease;
      `;
      a.innerHTML = `<img src="${icon}" alt="${label}" style="width:24px;height:24px;filter:brightness(0)invert(1);">`;
      a.addEventListener('mouseenter', () => {
        a.style.transform = 'scale(1.1) translateY(-3px)';
      });
      a.addEventListener('mouseleave', () => {
        a.style.transform = '';
      });
      return a;
    };

    const telegramBtn = createButton(
      'https://t.me/+31imdZmSUC1jZGQ0',
      '/assets/icons/telegram.svg',
      'Telegram',
      '#0088cc'
    );
    const whatsappBtn = createButton(
      'https://chat.whatsapp.com/DNn6w2rSNfK00vEDWtZxdJ',
      '/assets/icons/whatsapp.svg',
      'WhatsApp',
      '#25d366'
    );

    container.appendChild(telegramBtn);
    container.appendChild(whatsappBtn);
    document.body.appendChild(container);

    const toggleVisibility = () => {
      const scrolled = window.scrollY > 300;
      container.style.opacity = scrolled ? '1' : '0';
      container.style.transform = scrolled ? 'translateY(0)' : 'translateY(20px)';
      container.style.pointerEvents = scrolled ? 'auto' : 'none';
    };

    window.addEventListener('scroll', throttle(toggleVisibility, 100));
  };

  /* ==========================================
     SCROLL PROGRESS BAR
     ========================================== */
  const initProgressBar = () => {
    let bar = $('.scroll-progress');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'scroll-progress';
      bar.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 0%;
        height: 3px;
        background: linear-gradient(90deg, #00ff88, #00ccff);
        z-index: 10000;
        transition: width 0.1s linear;
      `;
      document.body.appendChild(bar);
    }

    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.width = `${progress}%`;
    };

    window.addEventListener('scroll', throttle(updateProgress, 16));
  };

  /* ==========================================
     PARALLAX EFFECT (Hero Only)
     ========================================== */
  const initParallax = () => {
    if (isTouchDevice()) return;

    const heroVideo = $('.hero-video');
    const heroOverlay = $('.gradient-overlay');
    if (!heroVideo) return;

    const handleParallax = () => {
      const scrolled = window.scrollY;
      if (scrolled < window.innerHeight) {
        const yPos = scrolled * 0.4;
        requestAnimationFrame(() => {
          heroVideo.style.transform = `translateY(${yPos}px) scale(1.1)`;
          if (heroOverlay) {
            heroOverlay.style.opacity = `${0.4 + scrolled / window.innerHeight * 0.6}`;
          }
        });
      }
    };

    window.addEventListener('scroll', throttle(handleParallax, 16));
  };

  /* ==========================================
     MOUSE GLOW EFFECT
     ========================================== */
  const initMouseGlow = () => {
    if (isTouchDevice()) return;

    let glow = $('.mouse-glow');
    if (!glow) {
      glow = document.createElement('div');
      glow.className = 'mouse-glow';
      glow.style.cssText = `
        position: fixed;
        width: 400px;
        height: 400px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(0,255,136,0.08) 0%, transparent 70%);
        pointer-events: none;
        z-index: 9998;
        transform: translate(-50%, -50%);
        transition: opacity 0.3s ease;
        will-change: transform;
      `;
      document.body.appendChild(glow);
    }

    let mouseX = 0;
    let mouseY = 0;
    let currentX = 0;
    let currentY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    const animate = () => {
      currentX += (mouseX - currentX) * 0.1;
      currentY += (mouseY - currentY) * 0.1;
      glow.style.left = `${currentX}px`;
      glow.style.top = `${currentY}px`;
      requestAnimationFrame(animate);
    };

    animate();
  };

  /* ==========================================
     LIVE PRICE TICKER SIMULATION
     ========================================== */
  const initPriceTicker = () => {
    const tickerPrices = $$('.ticker-price');
    if (!tickerPrices.length) return;

    const mockPrices = {
      BTCUSDT: { base: 67432, decimals: 2 },
      ETHUSDT: { base: 3521, decimals: 2 },
      XAUUSD: { base: 2334.5, decimals: 2 },
      EURUSD: { base: 1.0845, decimals: 4 },
    };

    const updatePrices = () => {
      tickerPrices.forEach((el) => {
        const symbol = el.dataset.symbol;
        const data = mockPrices[symbol];
        if (!data) return;

        const change = (Math.random() - 0.5) * (data.base * 0.002);
        const newPrice = (data.base + change).toFixed(data.decimals);
        el.textContent = `$${newPrice}`;
        el.style.color = change >= 0 ? '#00ff88' : '#ff6b6b';
      });
    };

    updatePrices();
    setInterval(updatePrices, 5000);
  };

  /* ==========================================
     SKILL BARS ANIMATION
     ========================================== */
  const initSkillBars = () => {
    const skillBars = $$('.skill-progress');
    if (!skillBars.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !entry.target.classList.contains('animated')) {
            entry.target.classList.add('animated');
            const width = entry.target.style.width;
            entry.target.style.width = '0%';
            requestAnimationFrame(() => {
              setTimeout(() => {
                entry.target.style.width = width;
              }, 100);
            });
          }
        });
      },
      { threshold: 0.5 }
    );

    skillBars.forEach((bar) => observer.observe(bar));
  };

  /* ==========================================
     NAVBAR SCROLL SHRINK
     ========================================== */
  const initNavbarShrink = () => {
    const header = $('.site-header');
    if (!header) return;

    window.addEventListener('scroll', throttle(() => {
      if (window.scrollY > 100) {
        header.style.padding = '0';
        header.style.boxShadow = '0 4px 20px rgba(0,0,0,0.3)';
      } else {
        header.style.padding = '';
        header.style.boxShadow = '';
      }
    }, 50));
  };

  /* ==========================================
     CURRENT YEAR IN FOOTER
     ========================================== */
  const initCurrentYear = () => {
    const yearEl = $('#current-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  };

  /* ==========================================
     KEYBOARD ACCESSIBILITY
     ========================================== */
  const initKeyboardNav = () => {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        document.body.classList.add('keyboard-navigation');
      }
    });

    document.addEventListener('mousedown', () => {
      document.body.classList.remove('keyboard-navigation');
    });
  };

  /* ==========================================
     REDUCED MOTION CHECK
     ========================================== */
  const initReducedMotion = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.body.classList.add('reduced-motion');
    }
  };

  /* ==========================================
     INITIALIZE ALL MODULES
     ========================================== */
  const init = () => {
    try {
      initLoader();
      initNavbar();
      initActiveSection();
      initSmoothScroll();
      initMobileMenu();
      initScrollReveal();
      initTypingEffect();
      initCounters();
      initSlider();
      initPartnerCards();
      initServiceCards();
      initTradingViewPlaceholders();
      initMarketDashboard();
      initFAQ();
      initContactForm();
      initSocialButtons();
      initBackToTop();
      initFloatingButtons();
      initProgressBar();
      initParallax();
      initMouseGlow();
      initPriceTicker();
      initSkillBars();
      initNavbarShrink();
      initCurrentYear();
      initKeyboardNav();
      initReducedMotion();
    } catch (error) {
      console.error('TPT Initialization Error:', error);
    }
  };

  // Run initialization
  init();
});