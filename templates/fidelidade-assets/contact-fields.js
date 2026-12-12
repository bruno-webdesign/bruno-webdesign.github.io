const maxDigits = 11;
const phoneSelector = '#retorno[type="tel"]';

export const invalidEmailMessage = 'Digite um e-mail válido, como nome@exemplo.com.';

export function isContactEmail(field) {
  const [username, domain] = field.value.split('@');
  return !field.validity.typeMismatch && Boolean(username) &&
    Boolean(domain?.includes('.')) && !/(^\.|\.$|\.\.)/.test(username);
}

export function isBrazilianPhone(value) {
  const nationalNumber = value.replace(/^\((\d{2})\) (\d{4,5})-?(\d{4})$/, '$1$2$3');
  return /^[1-9][1-9](?:9\d{8}|[2-5]\d{7})$/.test(nationalNumber);
}

function onlyDigits(value) {
  return value.replace(/^\s*\+55\s*/, '').replace(/\D/g, '');
}

function formatPhone(digits) {
  if (!digits) return '';
  if (digits.length === 1) return '(' + digits;

  const subscriber = digits.slice(2);
  const prefixLength = subscriber.startsWith('9') ? 5 : 4;
  const prefix = subscriber.slice(0, prefixLength);
  const suffix = subscriber.slice(prefixLength);
  return '(' + digits.slice(0, 2) + ')' + (prefix ? ' ' + prefix : '') + (suffix ? '-' + suffix : '');
}

document.addEventListener('input', event => {
  const field = event.target;
  if (!field.matches?.(phoneSelector) || event.isComposing) return;

  const value = formatPhone(onlyDigits(field.value).slice(0, maxDigits));
  if (value === field.value) return;

  const digitsBeforeCaret = onlyDigits(field.value.slice(0, field.selectionStart)).length;
  const digitPositions = Array.from(value.matchAll(/\d/g), digit => digit.index);
  const atEnd = field.selectionStart === field.value.length;
  const deleting = event.inputType?.startsWith('delete');
  let caret = (digitPositions[digitsBeforeCaret - 1] ?? -1) + 1;
  if (atEnd && !deleting) caret = value.length;
  if (event.inputType === 'deleteContentForward') caret = digitPositions[digitsBeforeCaret] ?? value.length;
  field.value = value;
  field.setSelectionRange(caret, caret);
}, true);

document.addEventListener('paste', event => {
  const field = event.target;
  if (!field.matches?.(phoneSelector) || !event.clipboardData) return;

  event.preventDefault();
  const digits = onlyDigits(event.clipboardData.getData('text'));
  const selected = field.value.slice(field.selectionStart, field.selectionEnd);
  const remainingDigits = onlyDigits(field.value).length - onlyDigits(selected).length;
  if (!digits || remainingDigits + digits.length > maxDigits) return;

  field.setRangeText(digits, field.selectionStart, field.selectionEnd, 'end');
  field.dispatchEvent(new Event('input', { bubbles: true }));
});
