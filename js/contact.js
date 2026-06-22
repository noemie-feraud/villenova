import { fetchEvents } from './api.js';
import { initCityMap, waitForLeaflet } from './map.js';

export async function initContact() {
  initAccordions();
  initContactForm();
  try {
    await waitForLeaflet();
    const events = await fetchEvents();
    initCityMap('#footer-map', events, { fitBounds: true });
  } catch {}
}

function initAccordions() {
  const faqList = document.getElementById('faq-list');
  if (!faqList) return;
  faqList.querySelectorAll('.accordion-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panel = document.getElementById(trigger.getAttribute('aria-controls'));
      const accordion = trigger.closest('.accordion');
      trigger.setAttribute('aria-expanded', String(!expanded));
      if (expanded) {
        panel.setAttribute('hidden', '');
        accordion.dataset.open = 'false';
      } else {
        panel.removeAttribute('hidden');
        accordion.dataset.open = 'true';
      }
    });
  });
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const email = document.getElementById('contact-email');
  const subject = document.getElementById('contact-subject');
  const message = document.getElementById('contact-message');
  const feedback = document.getElementById('form-feedback');

  const setError = (input, errorId, show) => {
    const errEl = document.getElementById(errorId);
    if (show) {
      input.setAttribute('aria-invalid', 'true');
      errEl.dataset.visible = 'true';
      // role=alert ajoute SEULEMENT quand l erreur s affiche -> annonce immediate
      // par le lecteur d ecran (sinon l alert permanent dans le DOM est ignore).
      errEl.setAttribute('role', 'alert');
    } else {
      input.removeAttribute('aria-invalid');
      errEl.dataset.visible = 'false';
      errEl.removeAttribute('role');
    }
  };

  email.addEventListener('blur', () => {
    const v = email.value.trim();
    setError(email, 'email-error', !v || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
  });
  subject.addEventListener('blur', () => setError(subject, 'subject-error', !subject.value));
  message.addEventListener('blur', () => setError(message, 'message-error', !message.value.trim()));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const errors = {
      email: !email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()),
      subject: !subject.value,
      message: !message.value.trim(),
    };
    setError(email, 'email-error', errors.email);
    setError(subject, 'subject-error', errors.subject);
    setError(message, 'message-error', errors.message);

    if (errors.email || errors.subject || errors.message) {
      feedback.dataset.status = 'error';
      feedback.textContent = 'Veuillez corriger les erreurs avant d envoyer.';
      if (errors.email) email.focus();
      else if (errors.subject) subject.focus();
      else message.focus();
      return;
    }
    feedback.dataset.status = 'success';
    feedback.textContent = 'Votre message a bien ete envoye.';
    form.reset();
  });
}
