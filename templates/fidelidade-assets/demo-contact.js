const feedback = Object.assign(document.createElement('output'), { id: 'contato-demonstrativo' });
feedback.setAttribute('role', 'status');
feedback.setAttribute('aria-live', 'polite');
feedback.setAttribute('popover', 'manual');
feedback.hidden = true;
Object.assign(feedback.style, {
  position: 'fixed',
  inset: 'auto 16px max(16px, env(safe-area-inset-bottom))',
  margin: '0 auto',
  width: 'fit-content',
  maxWidth: 'calc(100% - 32px)',
  boxSizing: 'border-box',
  padding: '12px 16px',
  border: '1px solid #666',
  borderRadius: '4px',
  background: '#202020',
  color: '#fff',
  font: '400 14px/1.4 system-ui, sans-serif',
  pointerEvents: 'none',
  zIndex: '100',
});

let hideTimer;
const contactMessages = new Map([
  ['map', 'Localização demonstrativa.'],
  ['order', 'Pedido demonstrativo. Nenhuma mensagem foi enviada.'],
]);

export function showContactFeedback(trigger) {
  clearTimeout(hideTimer);
  if (feedback.showPopover && feedback.matches(':popover-open')) feedback.hidePopover();
  const context = trigger.closest('dialog[open]') || document.body;
  context.append(feedback);
  feedback.textContent = contactMessages.get(trigger.dataset.demoContact)
    ?? 'Contato demonstrativo. Nenhuma mensagem foi enviada.';
  feedback.hidden = false;
  feedback.showPopover?.();
  hideTimer = setTimeout(() => {
    if (feedback.showPopover && feedback.matches(':popover-open')) feedback.hidePopover();
    feedback.hidden = true;
  }, 4400);
}

function handleDemoContact(event) {
  const link = event.target.closest('a[href="#contato-demonstrativo"]');
  if (!link || (event.type === 'auxclick' && event.button !== 1)) return;
  event.preventDefault();
  showContactFeedback(link);
}

document.addEventListener('click', handleDemoContact, { capture: true });
document.addEventListener('auxclick', handleDemoContact, { capture: true });
