document.addEventListener('DOMContentLoaded', () => {
  const panels = document.querySelectorAll('[data-scroll-panel]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wizard = document.getElementById('cpQuoteWizard');

  if (wizard) {
    const steps = [...wizard.querySelectorAll('[data-wizard-step]')];
    const status = document.getElementById('cpWizardStatus');
    const progress = wizard.querySelector('.cp-wizard-progress');
    const progressFill = document.getElementById('cpWizardProgress');
    const contactError = document.getElementById('cpContactError');
    let currentStep = 0;
    const issues = new Map();
    const clearError = field => {
      field.removeAttribute('aria-invalid');
      if (issues.has(field)) issues.get(field).hidden = true;
    };
    const showError = (field, text) => {
      if (!issues.has(field)) {
        const error = document.createElement('p');
        error.id = `${field.id || 'cpProjectType'}-validation`;
        error.className = 'cp-form-error';
        (field.closest('.cp-choice-grid') || field).after(error);
        field.setAttribute('aria-describedby', [field.getAttribute('aria-describedby'), error.id].filter(Boolean).join(' '));
        issues.set(field, error);
      }
      const error = issues.get(field);
      error.textContent = text;
      error.hidden = false;
      field.setAttribute('aria-invalid', 'true');
      field.focus();
    };
    const email = document.getElementById('cpCustomerEmail');
    const phone = document.getElementById('cpCustomerPhone');
    wizard.addEventListener('input', event => {
      if (event.target.type === 'radio') {
        steps[0].querySelectorAll('input[type="radio"]').forEach(clearError);
      } else clearError(event.target);
      if (event.target === email || event.target === phone) {
        if (!contactError.hidden) clearError(email);
        contactError.hidden = true;
      }
    });

    const showStep = (index, moveFocus = false) => {
      currentStep = Math.max(0, Math.min(index, steps.length - 1));
      steps.forEach((step, stepIndex) => { step.hidden = stepIndex !== currentStep; });
      const value = currentStep + 1;
      status.textContent = `Étape ${value} sur ${steps.length} · ${['Votre projet', 'Le chantier', 'Vos coordonnées'][currentStep]}`;
      progress.setAttribute('aria-valuenow', String(value));
      progressFill.style.width = `${(value / steps.length) * 100}%`;
      if (moveFocus) steps[currentStep].querySelector('legend').focus();
    };

    showStep(0);

    wizard.addEventListener('click', event => {
      const next = event.target.closest('[data-wizard-next]');
      const back = event.target.closest('[data-wizard-back]');
      if (next) {
        const requiredFields = [...steps[currentStep].querySelectorAll('[required]')];
        const invalidField = requiredFields.find(field => !field.validity.valid || !field.value.trim());
        if (invalidField) {
          showError(invalidField, invalidField.type === 'radio' ? 'Choisissez un type de travaux.' : 'Renseignez ce champ pour continuer.');
          return;
        }
        showStep(currentStep + 1, true);
      } else if (back) {
        showStep(currentStep - 1, true);
      }
    });

    wizard.addEventListener('submit', event => {
      const invalid = steps.flatMap(step => [...step.querySelectorAll('[required]')]).find(field => !field.validity.valid || !field.value.trim());
      if (invalid) {
        event.preventDefault();
        showStep(steps.indexOf(invalid.closest('[data-wizard-step]')));
        showError(invalid, invalid.id === 'cpCustomerName' ? 'Indiquez votre nom.' : invalid.type === 'radio' ? 'Choisissez un type de travaux.' : 'Renseignez ce champ pour continuer.');
        return;
      }
      if (email.value && !email.checkValidity()) {
        event.preventDefault();
        showError(email, 'Saisissez une adresse e-mail valide, par exemple nom@exemple.fr.');
        return;
      }
      if (!email.value.trim() && !phone.value.trim()) {
        event.preventDefault();
        contactError.hidden = false;
        email.setAttribute('aria-invalid', 'true');
        email.focus();
        return;
      }
      const phoneValue = phone.value.trim();
      const digits = phoneValue.replace(/\D/g, '').length;
      if (phoneValue && (!/^[+\d\s().-]+$/.test(phoneValue) || digits < 7 || digits > 15)) {
        event.preventDefault();
        showError(phone, 'Saisissez un numéro de téléphone valide, par exemple 06 12 34 56 78.');
      }
    });
  }

  if (!panels.length || reduceMotion.matches || !('IntersectionObserver' in window)) return;

  document.body.classList.add('cp-scroll-effects');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const panel = entry.target;
      if (entry.isIntersecting) {
        panel.classList.add('cp-seen');
        requestAnimationFrame(() => panel.classList.add('cp-active'));
      } else if (panel.classList.contains('cp-seen')) {
        panel.classList.remove('cp-active');
      }
    });
  }, { threshold: 0.12 });

  panels.forEach(panel => observer.observe(panel));

  const progressBar = document.getElementById('cpScrollProgress');
  const art = document.querySelector('.cp-art');
  let animationFrame = 0;
  const updateScrollVisuals = () => {
    animationFrame = 0;
    const pageRange = document.documentElement.scrollHeight - window.innerHeight;
    const pageProgress = pageRange > 0 ? Math.min(1, Math.max(0, window.scrollY / pageRange)) : 0;
    if (progressBar) progressBar.style.transform = `scaleX(${pageProgress})`;

    if (art) {
      const bounds = art.getBoundingClientRect();
      const range = window.innerHeight + bounds.height;
      const sceneProgress = Math.min(1, Math.max(0, (window.innerHeight - bounds.top) / range));
      art.style.setProperty('--cp-orbit-one', `${34 + sceneProgress * 48}deg`);
      art.style.setProperty('--cp-orbit-two', `${-38 - sceneProgress * 42}deg`);
      art.style.setProperty('--cp-tile-drift', `${Math.sin(sceneProgress * Math.PI * 2) * 20}px`);
    }
  };
  const requestVisualUpdate = () => {
    if (!animationFrame) animationFrame = requestAnimationFrame(updateScrollVisuals);
  };
  window.addEventListener('scroll', requestVisualUpdate, { passive: true });
  window.addEventListener('resize', requestVisualUpdate, { passive: true });
  updateScrollVisuals();
});
