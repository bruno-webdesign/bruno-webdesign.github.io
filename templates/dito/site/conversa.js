import { invalidEmailMessage, isContactEmail } from '../../fidelidade-assets/contact-fields.js';

export function initContactForm(form, topicNames, params) {
  const fields = [...form.querySelectorAll('input[required], textarea[required]')];
  const submit = form.querySelector('button[type="submit"]');
  const review = document.querySelector('#request-review');
  const success = document.querySelector('#request-success');
  const summary = document.querySelector('#request-summary');
  const error = form.querySelector('#form-error');
  const message = form.querySelector('#mensagem');
  const topics = [...new Set((params.get('temas') || '').split(','))]
    .filter(topic => Object.hasOwn(topicNames, topic));

  if (topics.includes('nao-sei')) {
    message.value = 'Ainda não sei por onde começar.';
  } else if (topics.length) {
    message.value = `Assuntos para a conversa: ${topics.map(topic => topicNames[topic]).join(', ')}.`;
  }

  function updateError(field, text = '') {
    const hint = document.getElementById(`${field.id}-error`);
    hint.textContent = text;
    hint.hidden = !text;
    if (text) {
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', hint.id);
    } else {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
    }
  }

  function fieldError(field) {
    if (!field.value.trim()) return 'Preencha este campo.';
    if (field.type === 'email' && !isContactEmail(field)) return invalidEmailMessage;
    return '';
  }

  function showState(active) {
    for (const state of [form, review, success]) {
      state.hidden = state !== active;
    }
  }

  fields.forEach(field => field.addEventListener('input', () => {
    updateError(field);
    error.hidden = !fields.some(input => input.hasAttribute('aria-invalid'));
  }));

  form.addEventListener('submit', event => {
    event.preventDefault();
    for (const field of fields) updateError(field, fieldError(field));

    const invalid = fields.find(field => field.hasAttribute('aria-invalid'));
    error.hidden = !invalid;
    if (invalid) {
      error.textContent = 'Confira os campos indicados antes de continuar.';
      invalid.focus();
      return;
    }

    summary.replaceChildren();
    for (const field of fields) {
      const label = document.createElement('dt');
      const value = document.createElement('dd');
      label.textContent = field.labels[0].textContent.trim().replace(/\*$/, '');
      value.textContent = field.value.trim();
      summary.append(label, value);
    }
    showState(review);
  });

  document.querySelector('#edit-request').addEventListener('click', () => showState(form));
  document.querySelector('#confirm-request').addEventListener('click', () => {
    form.reset();
    summary.replaceChildren();
    showState(success);
  });
  document.querySelector('#restart-request').addEventListener('click', () => showState(form));

  form.noValidate = true;
  submit.disabled = false;
  document.documentElement.dataset.formReady = 'true';
}
