(() => {
  const trigger = document.querySelector('.secretaria-chat-open');
  const dialog = document.querySelector('#secretaria-chat');
  if (!trigger || !dialog) return;

  const endpoint = 'https://bruno-webdesign-catalogo.bruniversamente.workers.dev/api/chat';
  const log = dialog.querySelector('.secretaria-chat-log');
  const form = dialog.querySelector('form');
  const input = form.elements.question;
  const send = form.querySelector('[type="submit"]');
  const conversation = [];

  function showMessage(text, user = false) {
    const line = document.createElement('p');
    if (user) line.classList.add('secretaria-chat-user');
    line.textContent = text;
    log.append(line);
    log.scrollTop = log.scrollHeight;
    return line;
  }

  trigger.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('.secretaria-chat-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => trigger.focus());

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || send.disabled) return;
    send.disabled = true;
    input.value = '';
    showMessage(question, true);
    const waiting = showMessage('Consultando os serviços…');
    const messages = [...conversation, { role: 'user', content: question }].slice(-8);
    try {
      const response = await fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }), signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) throw new Error(String(response.status));
      const { answer } = await response.json();
      if (typeof answer !== 'string' || !answer.trim()) throw new Error('invalid_answer');
      waiting.textContent = answer;
      conversation.splice(0, conversation.length, ...messages, { role: 'assistant', content: answer.slice(0, 1200) });
    } catch {
      waiting.textContent = 'O chat está indisponível agora. Você pode tentar de novo ou falar com o Bruno pelo botão de contato da página.';
      if (!input.value) input.value = question;
    } finally {
      send.disabled = false;
      log.scrollTop = log.scrollHeight;
    }
  });
})();
