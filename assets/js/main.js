document.addEventListener('DOMContentLoaded', () => {
  const navbar = document.querySelector('.navbar');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const pageHeader = navbar || document.querySelector('.cp-header');
  if (pageHeader && 'ResizeObserver' in window) {
    new ResizeObserver(() => {
      root.style.setProperty('--site-header-height', `${pageHeader.offsetHeight}px`);
    }).observe(pageHeader);
  }
  document.querySelector('.site-skip')?.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const main = document.querySelector('main');
    if (!main) return;
    event.preventDefault();
    main.focus({ preventScroll: true });
    main.scrollIntoView({ behavior: 'instant' });
  });
  // =========================
  // NAVBAR SCROLL EFFECT
  // =========================
  if (navbar) {
    const scrollPosition = () => Math.max(0, Math.min(window.scrollY,
      document.documentElement.scrollHeight - window.innerHeight));
    let reference = scrollPosition();
    let frame = 0;

    const updateNavbar = () => {
      frame = 0;
      const current = scrollPosition();
      const delta = current - reference;
      const expanded = navbar.querySelector('button[aria-expanded="true"]');
      navbar.classList.toggle('scrolled', current > 50);

      if (current <= navbar.offsetHeight || expanded?.getClientRects().length) {
        navbar.classList.remove('nav-scroll-hidden');
      } else if (Math.abs(delta) >= 8) {
        navbar.classList.toggle('nav-scroll-hidden', delta > 0);
      } else {
        return;
      }
      reference = current;
    };

    window.addEventListener('scroll', () => {
      if (!frame) frame = requestAnimationFrame(updateNavbar);
    }, { passive: true });
  }
  // =========================
  // MOBILE MENU - Unified for all pages
  // Move the existing links into a native modal; never duplicate the navigation.
  function setupMobileMenu(toggleBtn, menuEl, breakpoint) {
    if (!toggleBtn || !menuEl || !('showModal' in HTMLDialogElement.prototype)) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'site-menu';
    dialog.setAttribute('aria-labelledby', 'site-menu-title');
    dialog.innerHTML = `<div class="site-menu-bar"><h2 id="site-menu-title">Navigation</h2>
      <button type="button" class="site-dialog-button" aria-label="Fermer le menu" autofocus>×</button></div>
      <div class="site-menu-scroll"></div>`;
    document.body.append(dialog);
    const closeButton = dialog.querySelector('button');
    const scroller = dialog.querySelector('.site-menu-scroll');
    const desktop = window.matchMedia(breakpoint);
    const marker = document.createComment('navigation links');
    menuEl.before(marker);
    toggleBtn.setAttribute('aria-controls', menuEl.id);
    toggleBtn.setAttribute('aria-haspopup', 'dialog');
    toggleBtn.removeAttribute('data-bs-toggle');
    toggleBtn.removeAttribute('data-bs-target');

    function closeMenu() {
      if (!dialog.open) return;
      dialog.close();
      marker.after(menuEl);
      toggleBtn.setAttribute('aria-expanded', 'false');
      root.classList.remove('site-modal-open');
      (desktop.matches ? menuEl.querySelector('a') : toggleBtn)?.focus({ preventScroll: true });
    }
    toggleBtn.addEventListener('click', () => {
      if (dialog.open || desktop.matches) return;
      navbar?.classList.remove('nav-scroll-hidden');
      scroller.append(menuEl);
      dialog.showModal();
      toggleBtn.setAttribute('aria-expanded', 'true');
      root.classList.add('site-modal-open');
      scroller.scrollTop = 0;
      closeButton.focus();
    });
    closeButton.addEventListener('click', closeMenu);
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      closeMenu();
    });
    dialog.addEventListener('click', event => { if (event.target === dialog) closeMenu(); });
    menuEl.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); }, true);
    desktop.addEventListener('change', event => { if (event.matches) closeMenu(); });
  }
  setupMobileMenu(navToggle, navMenu, '(width > 1100px)');
  setupMobileMenu(document.querySelector('.navbar-toggler'), document.getElementById('navbarNav'), '(min-width: 992px)');
  document.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const dialog = event.target.closest?.(':is(.site-menu, .site-viewer)[open]');
    if (!dialog) return;
    const controls = [...dialog.querySelectorAll('a[href], button:not([disabled])')]
      .filter(control => control.getClientRects().length);
    const first = controls[0], last = controls.at(-1);
    if ((event.shiftKey && event.target === first) || (!event.shiftKey && event.target === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });
  // =========================
  // SMOOTH SCROLL (respects prefers-reduced-motion)
  // =========================
  document.querySelectorAll('a[href*="#"]:not(.site-skip)').forEach(anchor => {
    anchor.addEventListener('click', event => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || anchor.target) return;
      const { hash, origin, pathname, search } = new URL(anchor.href);
      if (!hash || origin !== location.origin || pathname !== location.pathname || search !== location.search) return;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;
      event.preventDefault();
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      if (location.hash !== hash) history.pushState(null, '', hash);
      target.scrollIntoView({
        behavior: reducedMotion.matches ? 'auto' : 'smooth',
        block: 'start'
      });
    });
  });
  // =========================
  // FAQ ACCORDION (single open)
  // =========================
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    item.addEventListener('toggle', () => {
      if (!item.open) {
        return;
      }
      faqItems.forEach(other => {
        if (other !== item) {
          other.open = false;
        }
      });
    });
  });
  // =========================
  // GA4 EVENT TRACKING
  // =========================
  // Clics en teléfono
  document.querySelectorAll('a[href^="tel:"]').forEach(el => {
    el.addEventListener('click', () => {
      if (typeof gtag === 'function') {
        gtag('event', 'click_phone', { method: 'tel', page_path: window.location.pathname });
      }
    });
  });
  // Clics en email
  document.querySelectorAll('a[href^="mailto:"]').forEach(el => {
    el.addEventListener('click', () => {
      if (typeof gtag === 'function') {
        gtag('event', 'click_email', { method: 'mailto', page_path: window.location.pathname });
      }
    });
  });
  // Envío de formulario (FormSubmit)
  document.querySelectorAll('form[action*="formsubmit"]:not(.cp-quote-wizard)').forEach(form => {
    const contact = form.elements.namedItem('contact');
    const group = contact?.closest('.form-group');
    if (!group) return;
    contact.type = 'hidden';
    contact.required = false;
    contact.removeAttribute('id');
    group.replaceChildren(contact);
    group.insertAdjacentHTML('beforeend', `<fieldset class="site-contact-fields">
      <legend>Vos coordonnées</legend>
      <p id="site-contact-hint">Indiquez au moins une adresse e-mail ou un numéro de téléphone.</p>
      <label for="site-email">Adresse e-mail</label>
      <input id="site-email" type="email" autocomplete="email" placeholder="Ex. : nom@exemple.fr" aria-describedby="site-contact-hint">
      <label for="site-phone">Téléphone</label>
      <input id="site-phone" type="tel" autocomplete="tel" placeholder="Ex. : 06 12 34 56 78" aria-describedby="site-contact-hint">
    </fieldset>`);
    const email = group.querySelector('#site-email');
    const phone = group.querySelector('#site-phone');
    const name = form.elements.namedItem('nom');
    const message = form.elements.namedItem('message');
    const status = document.createElement('p');
    status.className = 'site-validation-status';
    status.setAttribute('role', 'status');
    form.append(status);
    const errors = new Map();
    const fields = [name, email, phone, message].filter(Boolean);
    fields.forEach(field => {
      const error = document.createElement('p');
      error.id = `${field.id}-validation`;
      error.className = 'site-field-error';
      error.hidden = true;
      field.after(error);
      const description = field.getAttribute('aria-describedby');
      field.setAttribute('aria-describedby', [description, error.id].filter(Boolean).join(' '));
      errors.set(field, error);
      field.addEventListener('input', () => {
        (field === email || field === phone ? [email, phone] : [field]).forEach(item => {
          item.removeAttribute('aria-invalid');
          errors.get(item).hidden = true;
        });
      });
    });
    form.noValidate = true;
    form.addEventListener('submit', event => {
      const phoneValue = phone.value.trim();
      const emailValue = email.value.trim();
      const digits = phoneValue.replace(/\D/g, '').length;
      const problems = new Map([
        [name, !name?.value.trim() ? 'Indiquez votre nom.' : ''],
        [email, email.validity.typeMismatch ? 'Saisissez une adresse e-mail valide, par exemple nom@exemple.fr.' :
          !emailValue && !phoneValue ? 'Indiquez votre adresse e-mail ou votre numéro de téléphone.' : ''],
        [phone, phoneValue && (!/^[+\d\s().-]+$/.test(phoneValue) || digits < 7 || digits > 15) ? 'Saisissez un numéro de téléphone valide, par exemple 06 12 34 56 78.' : ''],
        [message, !message?.value.trim() ? 'Décrivez votre projet.' : '']
      ]);
      let firstError;
      fields.forEach(field => {
        const text = problems.get(field);
        const error = errors.get(field);
        error.hidden = !text;
        error.textContent = text;
        if (text) {
          field.setAttribute('aria-invalid', 'true');
          firstError ||= field;
        } else field.removeAttribute('aria-invalid');
      });
      if (firstError) {
        event.preventDefault();
        if (document.activeElement === firstError) status.textContent = problems.get(firstError);
        else {
          status.textContent = '';
          firstError.focus();
        }
      } else {
        status.textContent = '';
        contact.value = [emailValue, phoneValue].filter(Boolean).join(' / ');
      }
    });
  });
  document.querySelectorAll('form[action*="formsubmit"]').forEach(form => {
    form.addEventListener('submit', event => {
      if (!event.defaultPrevented && typeof gtag === 'function') {
        gtag('event', 'generate_lead', { form_location: window.location.pathname });
      }
    });
  });
  // Clics en CTA "Devis gratuit" (anclas a #contacto)
  document.querySelectorAll('a[href="#contacto"], a[href$="#contacto"], a[href="/#contacto"]').forEach(el => {
    el.addEventListener('click', () => {
      if (typeof gtag === 'function') {
        gtag('event', 'cta_devis_click', { page_path: window.location.pathname });
      }
    });
  });
  // Profundidad de scroll 90% (una sola vez por página)
  let maxScrollPct = 0;
  const scrollHandler = () => {
    const scrollHeight = document.body.scrollHeight - window.innerHeight;
    if (scrollHeight <= 0) return;
    const pct = Math.round((window.scrollY / scrollHeight) * 100);
    if (pct > maxScrollPct) maxScrollPct = pct;
    if (maxScrollPct >= 90) {
      if (typeof gtag === 'function') {
        gtag('event', 'scroll_depth_90', { page_path: window.location.pathname });
      }
      window.removeEventListener('scroll', scrollHandler);
    }
  };
  window.addEventListener('scroll', scrollHandler, { passive: true });
  // =========================
  // FLOATING ACTION BUTTONS (FAB) - Show on scroll
  // =========================
  const fabPhone = document.querySelector('.fab--phone');
  const fabEmail = document.querySelector('.fab--email');
  function handleFabVisibility() {
    const show = window.scrollY > 200;
    if (fabPhone) fabPhone.classList.toggle('is-visible', show);
    if (fabEmail) fabEmail.classList.toggle('is-visible', show);
  }
  window.addEventListener('scroll', handleFabVisibility, { passive: true });
  // Initial check
  handleFabVisibility();
  // =========================
  // COOKIE CONSENT
  // =========================
  const COOKIE_CONSENT_KEY = 'relief_cookie_consent';
  const COOKIE_EXPIRY_DAYS = 365;
  function getCookieConsent() {
    try {
      const stored = localStorage.getItem(COOKIE_CONSENT_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        // Check expiry
        if (data.expiry && Date.now() < data.expiry) {
          return data.consent; // true = accepted, false = rejected
        }
      }
    } catch (e) {
      // Ignore parse errors
    }
    return null; // No valid consent stored
  }
  function setCookieConsent(consent) {
    const expiry = Date.now() + COOKIE_EXPIRY_DAYS * 24 * 60 * 60 * 1000;
    try { localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({ consent, expiry })); }
    catch { /* The choice still applies on this page. */ }
  }
  function loadGA4() {
    if (window.gtagLoaded) return;
    window.gtagLoaded = true;
    // Load GTM script
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=G-3VBMWRMRQ4';
    document.head.appendChild(script);
    // Initialize dataLayer and gtag
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', 'G-3VBMWRMRQ4');
  }
  function loadClarity() {
    if (window.clarityLoaded) return;
    window.clarityLoaded = true;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments) };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', 'ywrd2mri8a');
  }
  const banner = document.getElementById('cookieBanner');
  let settingsOpener;
  if (banner) document.querySelector('main')?.before(banner);
  function updateCookieClearance() {
    root.style.setProperty('--site-cookie-height', `${banner.hidden ? 0 : banner.offsetHeight}px`);
  }
  if (banner && 'ResizeObserver' in window) new ResizeObserver(updateCookieClearance).observe(banner);
  document.addEventListener('focusin', event => {
    if (!banner || banner.hidden || event.target.closest('.cookie-banner, .site-skip, .navbar, .cp-header, dialog')) return;
    if (event.target.getBoundingClientRect().bottom + 6 > banner.getBoundingClientRect().top) {
      event.target.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  });
  function showCookieBanner(opener = null) {
    if (!banner) return;
    if (opener && !banner.contains(opener)) {
      settingsOpener = opener;
      document.querySelector('footer')?.before(banner);
    }
    banner.hidden = false;
    updateCookieClearance();
    if (opener) banner.querySelector('[data-cookie-reject]')?.focus();
  }
  function hideCookieBanner() {
    if (!banner) return;
    const returnFocus = banner.contains(document.activeElement);
    banner.hidden = true;
    updateCookieClearance();
    if (returnFocus) (settingsOpener || document.querySelector('main'))?.focus({ preventScroll: true });
    settingsOpener = null;
  }
  function handleCookieAccept() {
    setCookieConsent(true);
    hideCookieBanner();
    loadGA4();
    loadClarity();
  }
  function handleCookieReject() {
    setCookieConsent(false);
    hideCookieBanner();
    // GA4 not loaded
  }
  // Initialize cookie consent
  const consent = getCookieConsent();
  if (consent === true) {
    // Already accepted - load analytics immediately
    loadGA4();
    loadClarity();
  } else if (consent === null) {
    showCookieBanner();
  }
  // If consent === false, do nothing (GA4 not loaded)
  // Event listeners for banner buttons
  document.addEventListener('click', (e) => {
    if (e.target.matches('[data-cookie-accept]')) {
      handleCookieAccept();
    } else if (e.target.matches('[data-cookie-reject]')) {
      handleCookieReject();
    }
  });
  // Cookie settings link (in banner and footer)
  const settingsLinks = document.querySelectorAll('#cookieSettingsLink, .cookie-settings-link');
  settingsLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      showCookieBanner(link);
    });
  });
});
