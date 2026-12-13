(({ markup, routes }) => {
  const route = location.pathname.replace(/\/index\.html$/, '/').replace(/\/?$/, '/');
  if (!routes.includes(route) ||
      document.querySelector('.secretaria-chat-widget')) return;
  document.body.insertAdjacentHTML('beforeend', markup);
  const widget = document.querySelector('.secretaria-chat-widget');
  const launcher = widget.querySelector('.secretaria-chat-launcher');
  const trigger = launcher.querySelector('.secretaria-chat-open');
  const hint = launcher.querySelector('.secretaria-chat-hint');
  const dismissTarget = widget.querySelector('.secretaria-chat-dismiss');
  const dialog = widget.querySelector('#secretaria-chat');

  const endpoint = "https://bruno-webdesign-catalogo.bruniversamente.workers.dev/api/chat";
  const log = dialog.querySelector('.secretaria-chat-log');
  const greeting = log.firstElementChild;
  const suggestions = log.querySelector('.secretaria-chat-suggestions');
  const status = dialog.querySelector('.secretaria-chat-status');
  const form = dialog.querySelector('form');
  const input = form.elements.question;
  const send = form.querySelector('[type="submit"]');
  const conversation = [];
  const storageKey = 'bn-chat-launcher';
  let launcherState = {};
  try {
    launcherState = JSON.parse(sessionStorage.getItem(storageKey)) || {};
  } catch {
    // The launcher still works when session storage is unavailable.
  }
  let drag;
  let suppressClick = false;

  function remember() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(launcherState));
    } catch {
      // Keep the current page usable without persistence.
    }
  }

  function viewportBounds() {
    const margin = 12;
    return {
      left: margin,
      top: margin,
      right: Math.max(margin, document.documentElement.clientWidth - trigger.offsetWidth - margin),
      bottom: Math.max(margin, innerHeight - trigger.offsetHeight - margin),
    };
  }

  function moveLauncher(x, y) {
    const bounds = viewportBounds();
    const left = Math.min(bounds.right, Math.max(bounds.left, x));
    const top = Math.min(bounds.bottom, Math.max(bounds.top, y));
    Object.assign(launcher.style, { left: left + 'px', top: top + 'px', right: 'auto', bottom: 'auto' });
    return {
      x: (left - bounds.left) / (bounds.right - bounds.left || 1),
      y: (top - bounds.top) / (bounds.bottom - bounds.top || 1),
    };
  }

  function restorePosition() {
    const position = launcherState.position;
    if (!Number.isFinite(position?.x) || !Number.isFinite(position?.y)) {
      launcher.removeAttribute('style');
      return;
    }
    const bounds = viewportBounds();
    moveLauncher(bounds.left + position.x * (bounds.right - bounds.left),
      bounds.top + position.y * (bounds.bottom - bounds.top));
  }

  function hideLauncher() {
    launcherState.dismissed = true;
    launcher.hidden = true;
    remember();
  }

  if (launcherState.dismissed) {
    launcher.hidden = true;
  } else {
    restorePosition();
    if (!launcherState.sawHint) {
      launcherState.sawHint = true;
      remember();
      hint.hidden = false;
      setTimeout(() => { hint.hidden = true; }, 4000);
    }
  }

  window.addEventListener('resize', () => {
    if (!drag && !launcher.hidden) restorePosition();
  });

  trigger.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    const { left, top } = launcher.getBoundingClientRect();
    suppressClick = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left, top };
    trigger.setPointerCapture(event.pointerId);
  });

  trigger.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const x = event.clientX - drag.x;
    const y = event.clientY - drag.y;
    if (!drag.position && Math.hypot(x, y) < 6) return;
    hint.hidden = true;
    dismissTarget.hidden = false;
    launcher.classList.add('secretaria-chat-dragging');
    drag.position = moveLauncher(drag.left + x, drag.top + y);
    const ball = launcher.getBoundingClientRect();
    const target = dismissTarget.getBoundingClientRect();
    drag.overTarget = Math.hypot(
      ball.left + ball.width / 2 - target.left - target.width / 2,
      ball.top + ball.height / 2 - target.top - target.height / 2,
    ) <= target.width * .7;
    dismissTarget.classList.toggle('secretaria-chat-dismiss-active', drag.overTarget);
  });

  function finishDrag(event) {
    if (drag?.id !== event.pointerId) return;
    const { position, overTarget } = drag;
    drag = undefined;
    dismissTarget.hidden = true;
    dismissTarget.classList.remove('secretaria-chat-dismiss-active');
    launcher.classList.remove('secretaria-chat-dragging');
    if (!position) return;
    suppressClick = true;
    if (event.type !== 'pointerup') {
      restorePosition();
    } else if (overTarget) {
      hideLauncher();
    } else {
      launcherState.position = position;
      remember();
    }
  }

  trigger.addEventListener('pointerup', finishDrag);
  trigger.addEventListener('pointercancel', finishDrag);
  trigger.addEventListener('lostpointercapture', finishDrag);

  trigger.addEventListener('keydown', event => {
    if (event.key === 'Delete') {
      event.preventDefault();
      hideLauncher();
      return;
    }
    const step = 24;
    const offsets = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    const { left, top } = launcher.getBoundingClientRect();
    launcherState.position = moveLauncher(left + offset[0], top + offset[1]);
    hint.hidden = true;
    remember();
  });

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
      message.querySelector('.secretaria-chat-avatar img').src = '/servicos/assets/contact-smile/yellow-face.svg';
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

  trigger.addEventListener('click', event => {
    if (suppressClick && event.detail) return;
    hint.hidden = true;
    const button = trigger.getBoundingClientRect();
    const centerX = button.left + button.width / 2;
    dialog.style.setProperty('--chat-launcher-right', `${document.documentElement.clientWidth - centerX}px`);
    dialog.style.setProperty('--chat-launcher-top-from-bottom', `${innerHeight - button.top}px`);
    dialog.showModal();
  });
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
})({"markup": "<div class=\"secretaria-chat-widget\" lang=\"pt-BR\">\n  <div class=\"secretaria-chat-launcher\">\n    <button type=\"button\" class=\"secretaria-chat-open\" aria-label=\"Precisa de ajuda?\" aria-haspopup=\"dialog\" aria-controls=\"secretaria-chat\" aria-describedby=\"secretaria-chat-move\" aria-keyshortcuts=\"ArrowUp ArrowDown ArrowLeft ArrowRight Delete\">\n      <svg aria-hidden=\"true\" class=\"secretaria-chat-face\" viewBox=\"398.376 184.468 235 235\" fill=\"none\">\n        <path d=\"M523.709 347.792C497.063 351.383 472.466 332.628 468.876 305.981C468.537 303.469 470.299 301.158 472.811 300.82C475.324 300.481 477.634 302.243 477.973 304.755C480.887 326.382 500.856 341.609 522.483 338.695C544.11 335.781 559.337 315.812 556.423 294.185C556.084 291.672 557.846 289.362 560.359 289.023C562.871 288.685 565.182 290.447 565.52 292.959C569.111 319.605 550.355 344.202 523.709 347.792Z\" fill=\"#000\"></path>\n        <g class=\"secretaria-chat-eyes\" fill=\"#000\">\n          <path d=\"M483.782 273.499C476.797 274.44 471.654 280.233 471.292 287.025C471.217 288.451 472.469 289.592 473.886 289.401L492.919 286.836C497.303 286.245 499.148 280.914 496.069 277.745C492.983 274.578 488.495 272.864 483.782 273.499Z\"></path>\n          <path d=\"M542.548 265.58C537.835 266.215 533.96 269.056 531.828 272.921C529.691 276.792 532.887 281.444 537.272 280.854L556.304 278.289C557.722 278.098 558.627 276.666 558.177 275.311C556.031 268.857 549.537 264.633 542.553 265.574L542.548 265.58Z\"></path>\n        </g>\n        <path class=\"secretaria-chat-eyes secretaria-chat-eyes-closed\" d=\"M474 284 Q484 277 494 282 M534 276 Q544 269 554 274\" stroke=\"#000\" stroke-width=\"6\" stroke-linecap=\"round\"></path>\n      </svg>\n    </button>\n    <span class=\"secretaria-chat-hint\" aria-hidden=\"true\" hidden>Precisa de ajuda?</span>\n    <span class=\"secretaria-chat-status\" id=\"secretaria-chat-move\">Use as setas para mover o botão e a tecla Delete para ocultá-lo nesta aba.</span>\n  </div>\n  <div class=\"secretaria-chat-dismiss\" aria-hidden=\"true\" hidden><span>×</span>Ocultar</div>\n  <dialog id=\"secretaria-chat\" aria-label=\"Dúvidas sobre os serviços\">\n    <header class=\"secretaria-chat-header\">\n      <img src=\"/favicon.svg\" width=\"32\" height=\"32\" alt=\"Bruno Nascimento\">\n      <button class=\"secretaria-chat-close\" type=\"button\" aria-label=\"Fechar chat\">×</button>\n    </header>\n    <div class=\"secretaria-chat-log\" role=\"log\" aria-live=\"polite\">\n      <div class=\"secretaria-chat-message\" role=\"group\" aria-label=\"Chatbot\">\n        <span class=\"secretaria-chat-avatar\" aria-hidden=\"true\"><img src=\"/servicos/assets/bruno-nascimento.jpg\" width=\"32\" height=\"32\" alt=\"\"></span>\n        <p class=\"secretaria-chat-bubble\">Oi! Como posso te ajudar?</p>\n      </div>\n      <div class=\"secretaria-chat-suggestions\" role=\"group\" aria-label=\"Perguntas sugeridas\">\n        <button type=\"button\">Quanto custa criar um site?</button>\n        <button type=\"button\">Qual a diferença entre template e design exclusivo?</button>\n        <button type=\"button\">Quanto tempo leva para ficar pronto?</button>\n        <button type=\"button\">O que preciso enviar para criar o site?</button>\n        <button type=\"button\">Como funciona o pagamento?</button>\n        <button type=\"button\">Domínio e hospedagem estão incluídos?</button>\n        <button type=\"button\">Quantas rodadas de ajustes estão incluídas?</button>\n      </div>\n    </div>\n    <span class=\"secretaria-chat-status\" role=\"status\"></span>\n    <form class=\"secretaria-chat-form\">\n      <input name=\"question\" aria-label=\"Sua pergunta\" placeholder=\"Escreva sua pergunta\" maxlength=\"280\" required>\n      <button type=\"submit\">Enviar</button>\n    </form>\n  </dialog>\n</div>\n", "routes": ["/", "/templates/", "/templates/nove-patios/", "/templates/alva/", "/templates/dobra/", "/templates/matiz/", "/templates/pingo/", "/templates/dito/", "/templates/vespera/", "/templates/miga/", "/templates/taco-da-rua/", "/templates/haste/", "/templates/ginga/", "/templates/veio/", "/templates/lume/"]});
