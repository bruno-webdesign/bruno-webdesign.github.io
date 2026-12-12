import { templateTierLabel } from './viewer-order.js';

function normalizeQuestion(value) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function helpTopics(template, tiers) {
  const pageCount = template.pages.length;
  return [
    {
      id: 'hosting',
      match: /\b(dominio|hospedagem|hospedar|email profissional|e-mail profissional|publicar|publicacao)\b/,
      text: 'Confirme a publicação e a conexão do domínio na proposta. Registro do domínio, hospedagem, e-mail profissional e ferramentas são custos separados.',
    },
    {
      id: 'monthly',
      match: /\b(mensalidade|mensal|manutencao|recorrente|assinatura)\b/,
      text: 'A adaptação do template entra no orçamento do projeto. Há cobrança mensal se você contratar um serviço recorrente, como manutenção ou marketing digital.',
    },
    {
      id: 'price',
      match: /\b(precos?|valores?|orcamento|custa|custam|custo|pagamento|parcelar|parcelas)\b/,
      text: 'Em “Quero este template”, selecione uma faixa de páginas para ver o preço. Toque em “Escolher” para conferir o resumo e os complementos disponíveis.',
    },
    {
      id: 'pages',
      match: /\b(quantas paginas|numero de paginas|limite de paginas|qtd de paginas)\b/,
      text: `A prévia de ${template.name} tem ${pageCount} páginas de demonstração. Clique em “Quero este template” para escolher a faixa de páginas do seu site.`,
    },
    {
      id: 'hire',
      match: /\b(contratar|encomendar|comprar|comecar|pedido|como escolher)\b/,
      text: `Para usar o template ${template.name}, selecione uma faixa de páginas em “Quero este template”. Toque em “Escolher”, confira o resumo e siga para o WhatsApp.`,
    },
    {
      id: 'mobile',
      match: /\b(celular|mobile|responsiv[oa]|telefone|desktop|computador)\b/,
      text: 'Use os dois ícones no topo da prévia para experimentar o template no computador e no celular.',
    },
    {
      id: 'adjustments',
      match: /\b(ajustes?|revisao|revisoes|corrigir|rodadas?)\b/,
      text: 'O site com template inclui pelo menos três rodadas de ajustes. Use as que precisar e reúna os pedidos de cada rodada em uma lista.',
    },
    {
      id: 'materials',
      match: /\b(materiais|textos?|enviar|fotos?|imagens|logo|logotipo)\b/,
      text: 'Para criar o site, o Bruno precisa dos textos, das imagens, da identidade visual e das informações do seu negócio. Se faltar algum material, você pode contratar a produção como complemento.',
    },
    {
      id: 'extras',
      match: /\b(complementos?|adicion(ar|ais)|servicos extras?)\b/,
      text: 'Ao pedir o orçamento, diga ao Bruno se também precisa de textos, imagens ou outros serviços para seu site.',
    },
    {
      id: 'packages',
      match: /\b(pacotes?|planos?|tamanhos?|essencial|sob medida|completo)\b/,
      text: `Para sites com template, você pode escolher entre ${tiers.map(templateTierLabel).join(', ')}. Selecione uma faixa em “Quero este template” para ver o preço.`,
    },
    {
      id: 'model',
      match: /\b(modelo|template|adaptar|personalizar|personalizacao|identidade|previa|navegar)\b/,
      text: `Você está vendo o template ${template.name}. Use “Páginas” para explorar o site. O Bruno pode adaptar a identidade, as imagens e os textos ao seu negócio.`,
    },
  ];
}

function createHelpDialog(trigger) {
  const template = document.createElement('template');
  template.innerHTML = `
  <dialog class="viewer-help" id="viewer-help" aria-labelledby="viewer-help-title">
    <header class="viewer-help-header">
      <span class="viewer-smile" aria-hidden="true"><img alt="" width="42" height="42"></span>
      <h2 id="viewer-help-title">Como posso ajudar?</h2>
      <button class="viewer-help-close" type="button" aria-label="Fechar conversa" autofocus>×</button>
    </header>
    <div class="viewer-help-scroll">
      <div class="viewer-help-log" role="log" aria-label="Mensagens da conversa"></div>
      <div class="viewer-help-questions" role="group" aria-label="Perguntas rápidas">
        <button type="button" data-help-topic="model">Sobre este template</button>
        <button type="button" data-help-topic="packages">Ver tamanhos</button>
        <button type="button" data-help-topic="hire">Como escolher?</button>
      </div>
    </div>
    <footer class="viewer-help-footer">
      <form class="viewer-help-form">
        <input type="text" name="question" aria-label="Sua pergunta" placeholder="Digite sua pergunta" maxlength="280" autocomplete="off" required>
        <button type="submit" aria-label="Enviar mensagem" disabled>↑</button>
      </form>
    </footer>
  </dialog>
  `;
  const dialog = template.content.firstElementChild;
  dialog.querySelector('.viewer-smile img').src = trigger.querySelector('.viewer-smile img').src;
  document.body.append(dialog);
  return dialog;
}

export function bindViewerHelp(slug, template, tiers) {
  const trigger = document.querySelector('#viewer-help-open');
  const dialog = createHelpDialog(trigger);
  const anchor = trigger.closest('.viewer-toolbar') ?? trigger;
  const closeButton = dialog.querySelector('.viewer-help-close');
  const transcript = dialog.querySelector('.viewer-help-scroll');
  const log = dialog.querySelector('.viewer-help-log');
  const form = dialog.querySelector('.viewer-help-form');
  const input = form.elements.question;
  const send = form.querySelector('button');
  const topics = helpTopics(template, tiers);
  const history = [];
  let pending = false;

  function addMessage(author, text) {
    const message = document.createElement('p');
    message.className = 'viewer-help-message';
    message.dataset.author = author;
    const speaker = document.createElement('span');
    speaker.className = 'viewer-help-speaker';
    speaker.textContent = author === 'user' ? 'Você. ' : 'Assistente. ';
    message.append(speaker, text);
    log.append(message);
    transcript.scrollTop = transcript.scrollHeight;
    return message;
  }

  async function answer(question, topicID) {
    if (pending) return;
    const normalized = normalizeQuestion(question);
    const topic = topics.find(item => topicID ? item.id === topicID : item.match.test(normalized));
    addMessage('user', question);
    history.push({ role: 'user', content: question });
    let reply = topic?.text ?? 'Posso ajudar com a prévia e a escolha da quantidade de páginas do seu site.';

    if (!topicID) {
      pending = true;
      send.disabled = true;
      const waiting = addMessage('assistant', 'Consultando o catálogo…');
      try {
        const response = await fetch("https://bruno-webdesign-catalogo.bruniversamente.workers.dev/api/chat", {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ template: slug, messages: history.slice(-8) }),
          signal: AbortSignal.timeout(20_000),
        });
        if (response.ok) {
          const data = await response.json();
          if (typeof data.answer === 'string' && data.answer.trim()) reply = data.answer.trim();
        }
      } catch {
        // The existing catalog answers also work when the local API is unavailable.
      } finally {
        waiting.remove();
        pending = false;
        send.disabled = !input.value.trim();
      }
    }

    addMessage('assistant', reply);
    history.push({ role: 'assistant', content: reply.slice(0, 1200) });
    if (history.length > 8) history.splice(0, history.length - 8);
  }

  function positionDialog() {
    const button = trigger.getBoundingClientRect();
    const buttonCenterX = button.left + button.width / 2;
    const viewportWidth = document.documentElement.clientWidth;
    dialog.style.setProperty('--help-anchor', `${Math.max(0, anchor.getBoundingClientRect().bottom)}px`);
    dialog.style.setProperty('--help-viewport-height', `${window.visualViewport?.height ?? window.innerHeight}px`);
    dialog.style.setProperty('--help-gap-right', `${Math.max(12, viewportWidth - button.right)}px`);
    dialog.style.setProperty('--help-trigger-right', `${viewportWidth - buttonCenterX}px`);
    dialog.style.setProperty('--help-trigger-bottom', `${button.bottom}px`);
  }

  trigger.addEventListener('click', () => {
    if (!log.childElementCount) addMessage('assistant', `Oi! Quer saber mais sobre o template ${template.name} ou sobre as opções de páginas?`);
    positionDialog();
    dialog.showModal();
  });
  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => trigger.focus({ preventScroll: true }));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  new ResizeObserver(positionDialog).observe(anchor);
  window.visualViewport?.addEventListener('resize', positionDialog);

  for (const button of dialog.querySelectorAll('[data-help-topic]')) {
    button.addEventListener('click', () => answer(button.textContent, button.dataset.helpTopic));
  }
  input.addEventListener('input', () => { send.disabled = pending || !input.value.trim(); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || pending) return;
    answer(question);
    input.value = '';
    send.disabled = true;
    input.focus();
  });
  trigger.disabled = false;
}
