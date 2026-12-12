const form = document.querySelector('.contact-form');
const status = form.querySelector('[role="status"]');
const textFields = [form.elements.namedItem('name'), form.elements.namedItem('message')];

form.addEventListener('input', event => {
  event.target.setCustomValidity('');
  status.textContent = '';
});

form.addEventListener('submit', event => {
  event.preventDefault();
  for (const field of textFields) {
    field.setCustomValidity(field.value.trim() ? '' : 'Preencha este campo.');
  }
  if (!form.reportValidity()) return;

  status.textContent = 'Envio simulado com sucesso.';
});

form.querySelector('button[type="submit"]').disabled = false;
