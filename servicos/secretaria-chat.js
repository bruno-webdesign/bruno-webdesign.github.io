(() => {
  const trigger = document.querySelector('.secretaria-chat-open');
  const dialog = document.querySelector('#secretaria-chat');
  if (!trigger || !dialog) return;

  const endpoint = 'https://bruno-webdesign-catalogo.bruniversamente.workers.dev/api/chat';
  const log = dialog.querySelector('.secretaria-chat-log');
  const greeting = log.firstElementChild;
  const suggestions = log.querySelector('.secretaria-chat-suggestions');
  const status = dialog.querySelector('.secretaria-chat-status');
  const form = dialog.querySelector('form');
  const input = form.elements.question;
  const send = form.querySelector('[type="submit"]');
  const conversation = [];

  function appendMessage(message) {
    log.append(message);
    log.scrollTop = log.scrollHeight;
  }

  function newMessage(text, user = false) {
    const message = greeting.cloneNode(true);
    message.querySelector('.secretaria-chat-bubble').textContent = text;
    if (user) {
      message.classList.add('secretaria-chat-user');
      message.setAttribute('aria-label', 'Você');
    }
    return message;
  }

  function showTyping() {
    const message = newMessage('');
    message.classList.add('secretaria-chat-typing');
    message.setAttribute('aria-hidden', 'true');
    const bubble = message.querySelector('.secretaria-chat-bubble');
    bubble.append(document.createElement('span'), document.createElement('span'), document.createElement('span'));
    status.textContent = 'Estou preparando a resposta.';
    appendMessage(message);
    return message;
  }

  trigger.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('.secretaria-chat-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => trigger.focus());

  suggestions?.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || send.disabled) return;
    input.value = button.textContent.trim();
    form.requestSubmit();
    if (event.detail === 0) input.focus({ preventScroll: true });
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || send.disabled) return;
    send.disabled = true;
    suggestions?.setAttribute('hidden', '');
    input.value = '';
    appendMessage(newMessage(question, true));
    const waiting = showTyping();
    const messages = [...conversation, { role: 'user', content: question }].slice(-8);
    let reply;
    try {
      const response = await fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }), signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) throw new Error(String(response.status));
      const { answer } = await response.json();
      if (typeof answer !== 'string' || !answer.trim()) throw new Error('invalid_answer');
      reply = answer;
      conversation.splice(0, conversation.length, ...messages, { role: 'assistant', content: answer.slice(0, 1200) });
    } catch {
      reply = 'Não consegui responder agora. Você pode tentar de novo ou falar comigo pelo botão de contato da página.';
      if (!input.value) input.value = question;
    } finally {
      waiting.remove();
      status.textContent = '';
      appendMessage(newMessage(reply));
      send.disabled = false;
    }
  });
})();
