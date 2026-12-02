(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  $('#year').textContent = new Date().getFullYear();

  // Balanced reveal motion: content remains visible when reduced motion is preferred.
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.body.classList.add('reveal-ready');
    const revealTargets = $( '.section-heading, .service-card, .solution-card, .process-list > div, .faq-list details, .founder-note, .request-form' );
    revealTargets.forEach((element, index) => {
      element.classList.add('reveal');
      element.style.transitionDelay = (index % 3) * 75 + 'ms';
    });
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealTargets.forEach(element => revealObserver.observe(element));
  }

  const menuToggle = $('.menu-toggle');
  const nav = $('.nav');
  menuToggle.addEventListener('click', () => {
    const opened = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(opened));
  });
  $$('.nav a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));

  // Soft interface sounds are opt-in and generated locally with Web Audio.
  let soundEnabled = false;
  let audioContext = null;
  const soundButton = $('#soundToggle');
  const playUiTone = (frequency = 520) => {
    if (!soundEnabled) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state === 'suspended') audioContext.resume();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.35, audioContext.currentTime + 0.055);
      gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.035, audioContext.currentTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.12);
      oscillator.connect(gain); gain.connect(audioContext.destination);
      oscillator.start(); oscillator.stop(audioContext.currentTime + 0.13);
    } catch (_) { /* Audio is an optional enhancement. */ }
  };
  soundButton?.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundButton.setAttribute('aria-pressed', String(soundEnabled));
    soundButton.querySelector('.sound-label').textContent = soundEnabled ? 'SONIDO ON' : 'SONIDO OFF';
    if (soundEnabled) playUiTone(660);
  });
  document.addEventListener('click', event => {
    if (event.target.closest('a, button, summary')) playUiTone(480);
  }, { passive:true });

  // Subtle route transition for internal page navigation.
  const transition = document.createElement('div');
  transition.className = 'page-transition';
  transition.setAttribute('aria-hidden', 'true');
  document.body.appendChild(transition);
  $('a[href$=".html"]').forEach(link => {
    link.addEventListener('click', event => {
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      transition.classList.add('is-active');
      window.setTimeout(() => { window.location.href = url.href; }, 430);
    });
  });

  // Dialogs for terms, privacy and cookie details.
  const openModal = id => {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('[data-close]', modal)?.focus();
  };
  const closeModal = modal => {
    modal.hidden = true;
    document.body.style.overflow = '';
  };
  $$('[data-open]').forEach(button => button.addEventListener('click', () => openModal(button.dataset.open)));
  $$('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', event => {
      if (event.target === backdrop || event.target.closest('[data-close]')) closeModal(backdrop);
    });
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') $$('.modal-backdrop:not([hidden])').forEach(closeModal);
  });

  // Cookie preference: this site currently sets no analytics or advertising cookies.
  const cookieKey = 'vantera-cookie-choice-v1';
  const cookieBanner = $('#cookieBanner');
  if (!localStorage.getItem(cookieKey)) cookieBanner.hidden = false;
  const saveCookieChoice = choice => {
    localStorage.setItem(cookieKey, choice);
    cookieBanner.hidden = true;
  };
  $('#acceptCookies').addEventListener('click', () => saveCookieChoice('accepted'));
  $('#rejectCookies').addEventListener('click', () => saveCookieChoice('necessary-only'));
  $('#closeCookieInfo').addEventListener('click', () => closeModal($('#cookieModal')));

  // Service cards can preselect the corresponding request form option.
  $$('[data-service]').forEach(link => link.addEventListener('click', () => {
    const select = $('[name="service"]');
    const option = [...select.options].find(item => item.textContent === link.dataset.service);
    if (option) select.value = option.value;
  }));

  // Mailto keeps the visitor in control; submission is not an automatic booking.
  $('#requestForm').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    if (!$('#termsConsent').checked) return;
    const data = new FormData(form);
    const subject = encodeURIComponent('Nueva solicitud de proyecto — VANTERA');
    const body = encodeURIComponent([
      'Nueva solicitud recibida desde la web de VANTERA',
      '',
      'Nombre: ' + data.get('name'),
      'Correo: ' + data.get('email'),
      'Empresa: ' + (data.get('company') || 'No indicada'),
      'Servicio: ' + data.get('service'),
      'Presupuesto: ' + (data.get('budget') || 'Por definir'),
      'Fecha ideal: ' + (data.get('date') || 'Por definir'),
      '',
      'Descripción:',
      data.get('details'),
      '',
      'El usuario aceptó los términos y la política de privacidad en el formulario.'
    ].join('\n'));
    $('#formStatus').textContent = 'Tu aplicación de correo está preparada. Revisa el mensaje y pulsa Enviar para completar la solicitud.';
    window.location.href = 'mailto:juanselh.jje@gmail.com?subject=' + subject + '&body=' + body;
  });
})();