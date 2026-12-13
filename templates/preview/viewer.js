import { bindDragScroll, bindPhoneBackGesture } from './viewer-gestures.js';
import { bindViewerHelp } from './viewer-help.js';
import { bindViewerOrder } from './viewer-order.js';
import { populateTemplatePages, templateSinglePage } from './viewer-pages.js';

const stage = document.querySelector('#viewer-stage');
const screen = document.querySelector('#viewer-screen');
const frame = document.querySelector('#template-frame');
const phoneTime = document.querySelector('#viewer-phone-time');
const pageSelect = document.querySelector('#template-page');
const pageControl = pageSelect.closest('.viewer-page');
const interest = document.querySelector('#template-interest');
const identity = interest.parentElement;
const toolbarTools = pageControl.parentElement;
const order = document.querySelector('#viewer-order');
const footer = document.querySelector('.viewer-footer');
const footerActions = footer.querySelector('.viewer-footer-actions');
const compactLayout = window.matchMedia('(max-width: 760px)');
const interestCueMedia = window.matchMedia('(max-width: 760px) and (hover: none) and (prefers-reduced-motion: no-preference)');
const templateName = document.querySelector('#template-name');
const catalogReturn = document.querySelector('#catalog-return');
const status = document.querySelector('#preview-status');
const devices = [...document.querySelectorAll('[data-device][aria-pressed]')];
const params = new URLSearchParams(location.search);
const slug = document.documentElement.dataset.template;
const defaultDevice = window.matchMedia('(max-width: 660px)').matches ? 'celular' : 'desktop';
const desktopWidth = 1366;
const mobileWidth = 402;
// Screen coordinates in the approved 1260 × 2604 Rakestra mock.
const phoneMock = { width: 1260, height: 2604, x: 54, y: 154, screenBottom: 2550, contentWidth: 1152 };
const phoneUnit = mobileWidth / phoneMock.contentWidth;
const phoneNavigationHeight = 24;
const mobileHeight = (phoneMock.screenBottom - phoneMock.y) * phoneUnit - phoneNavigationHeight;
const phoneClock = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
let device = defaultDevice;
let frameMobileStyle;
let interestCueTimer;

const catalogURL = new URL('/templates/' + (slug ? slug + '/' : ''), location.origin);
for (const key of ['categoria', 'plano']) {
  if (params.has(key)) catalogURL.searchParams.set(key, params.get(key));
}

catalogReturn.href = catalogURL;

function placePreviewControls() {
  const focused = document.activeElement;
  if (compactLayout.matches) {
    footer.prepend(order);
    footerActions.append(pageControl, interest);
    footer.hidden = false;
  } else {
    stage.before(order);
    toolbarTools.prepend(pageControl);
    identity.append(interest);
    footer.hidden = true;
  }
  if (document.activeElement !== focused) focused.focus({ preventScroll: true });
}

placePreviewControls();
compactLayout.addEventListener('change', placePreviewControls);

function scheduleInterestCue() {
  window.clearTimeout(interestCueTimer);
  interest.removeAttribute('data-interest-cue');
  if (!interestCueMedia.matches || document.hidden) return;

  interestCueTimer = window.setTimeout(() => {
    if (order.hasAttribute('data-expanded') || document.querySelector('dialog[open]')) {
      scheduleInterestCue();
      return;
    }
    interest.setAttribute('data-interest-cue', '');
    interestCueTimer = window.setTimeout(scheduleInterestCue, 460);
  }, 8000);
}

function fitScreen() {
  const isMobile = device === 'celular';
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  if (!width || !height) return;

  const roomWidth = isMobile ? width - 24 : width;
  const roomHeight = isMobile ? height - 24 : height;
  const layoutWidth = isMobile ? phoneMock.width * phoneUnit : Math.max(desktopWidth, width);
  const widthScale = Math.min(1, Math.max(1, roomWidth) / layoutWidth);
  const layoutHeight = isMobile ? phoneMock.height * phoneUnit : height / widthScale;
  const scale = isMobile ? Math.min(widthScale, Math.max(1, roomHeight) / layoutHeight) : widthScale;
  const frameWidth = isMobile ? mobileWidth : layoutWidth;
  const frameHeight = isMobile ? mobileHeight : layoutHeight;

  frame.style.left = (isMobile ? phoneMock.x * phoneUnit * scale : 0) + 'px';
  frame.style.top = (isMobile ? phoneMock.y * phoneUnit * scale : 0) + 'px';
  frame.style.width = frameWidth + 'px';
  frame.style.height = frameHeight + 'px';
  frame.style.transform = 'scale(' + scale + ')';
  screen.style.width = (layoutWidth * scale) + 'px';
  screen.style.height = (layoutHeight * scale) + 'px';
  screen.style.setProperty('--phone-scale', scale);
  screen.style.setProperty('--phone-screen-side-inset', frame.style.left);
  screen.style.setProperty('--phone-content-top', frame.style.top);
  screen.style.setProperty('--phone-navigation-height', phoneNavigationHeight * scale + 'px');
  screen.style.setProperty('--phone-screen-bottom-inset', (phoneMock.height - phoneMock.screenBottom) * phoneUnit * scale + 'px');
}

function updatePhoneTime() {
  const now = new Date();
  const time = phoneClock.format(now);
  phoneTime.textContent = time;
  phoneTime.dateTime = time;
  setTimeout(updatePhoneTime, 60_000 - now.getTime() % 60_000);
}

function updateAddress(home) {
  const address = new URL(location.href);
  if (device === defaultDevice) address.searchParams.delete('dispositivo');
  else address.searchParams.set('dispositivo', device);
  if (!pageSelect.value || pageSelect.value === home) address.searchParams.delete('pagina');
  else address.searchParams.set('pagina', pageSelect.value);
  history.replaceState(null, '', address);
}

function displayDevice(next) {
  device = next;
  stage.dataset.device = device;
  for (const button of devices) {
    button.setAttribute('aria-pressed', String(button.dataset.device === device));
  }
  if (frameMobileStyle) frameMobileStyle.disabled = device !== 'celular';
  fitScreen();
}

async function start() {
  const response = await fetch(new URL('templates.json', import.meta.url));
  if (!response.ok) throw new Error('Catálogo indisponível');
  const templates = await response.json();
  if (!Object.hasOwn(templates, slug) && location.hostname === '127.0.0.1' && location.port === '8776') {
    const local = await fetch('templates-local.json');
    if (local.ok) Object.assign(templates, await local.json());
  }
  if (!Object.hasOwn(templates, slug)) {
    status.textContent = 'Escolha um template no catálogo para ver a prévia.';
    return;
  }
  const template = templates[slug];
  const singlePage = templateSinglePage.file;
  const allPages = [templateSinglePage, ...template.pages];
  const pages = new Map(allPages.map(page => [page.file, page]));
  const templateURL = new URL(template.root, location.origin);
  populateTemplatePages(pageSelect, allPages);

  templateName.textContent = template.name;
  const templateTiers = JSON.parse(document.querySelector('#viewer-template-tiers').textContent)
    .map((tier, index, tiers) => ({ minPages: index === 0 ? 1 : tiers[index - 1].maxPages + 1, ...tier }));
  bindViewerOrder(template, templateTiers, ({ maxPages }) => {
    if (maxPages === 1 && pageSelect.value !== singlePage) openPage(singlePage);
    if (maxPages > 1 && pageSelect.value === singlePage) openPage(lastRegularPage);
  }, { expanded: params.get('escolher') === '1' });
  interest.addEventListener('click', event => {
    scheduleInterestCue();
    if (compactLayout.matches && event.detail === 0 && order.hasAttribute('data-expanded')) {
      const option = order.querySelector('input:checked') ?? order.querySelector('input');
      option?.focus();
    }
  });
  interestCueMedia.addEventListener('change', scheduleInterestCue);
  document.addEventListener('visibilitychange', scheduleInterestCue);
  scheduleInterestCue();
  bindViewerHelp(slug, template, templateTiers);
  document.title = template.name + ' · Prévia | Bruno Nascimento';
  frame.title = 'Prévia de ' + template.name;
  pageSelect.value = pages.has(params.get('pagina')) ? params.get('pagina') : template.home;
  pageSelect.disabled = false;

  const visitedPages = [];
  let lastRegularPage = pageSelect.value === singlePage ? template.home : pageSelect.value;
  let activePageURL;
  let backDestination;

  function openPage(file) {
    if (file !== singlePage) lastRegularPage = file;
    pageSelect.value = file;
    frame.src = new URL(file, templateURL);
    updateAddress(template.home);
  }

  function syncFramePage() {
    const activeURL = new URL(frame.contentWindow.location.href);
    if (activeURL.origin !== templateURL.origin || !activeURL.pathname.startsWith(templateURL.pathname)) return false;
    const file = activeURL.pathname.slice(templateURL.pathname.length) || template.home;
    if (!pages.has(file)) return false;
    if (file !== singlePage) lastRegularPage = file;

    activePageURL = activeURL.href;
    if (activePageURL === backDestination) visitedPages.pop();
    else if (visitedPages.at(-1) !== activePageURL) visitedPages.push(activePageURL);
    backDestination = undefined;
    pageSelect.value = file;
    updateAddress(template.home);
    return true;
  }

  bindPhoneBackGesture(screen, () => {
    if (!activePageURL || backDestination || visitedPages.length < 2) return;
    backDestination = visitedPages.at(-2);
    frame.contentWindow.location.replace(backDestination);
  });

  const requestedDevice = params.get('dispositivo');
  const initialDevice = devices.some(button => button.dataset.device === requestedDevice) ? requestedDevice : defaultDevice;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let selectedDevice = initialDevice;

  for (const button of devices) {
    button.addEventListener('click', () => {
      const next = button.dataset.device;
      if (next === selectedDevice) return;
      selectedDevice = next;

      const updateDevice = () => {
        if (next !== selectedDevice) return;
        displayDevice(next);
        updateAddress(template.home);
      };

      if (!reducedMotion.matches && document.startViewTransition) {
        document.startViewTransition(updateDevice);
      } else {
        updateDevice();
        if (!reducedMotion.matches) stage.animate([{ opacity: .7 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
      }
    });
  }
  pageSelect.addEventListener('change', () => openPage(pageSelect.value));
  frame.addEventListener('load', () => {
    frameMobileStyle = null;
    activePageURL = undefined;
    try {
      if (!syncFramePage()) return;
      const embeddedDocument = frame.contentDocument;
      frameMobileStyle = embeddedDocument.createElement('style');
      frameMobileStyle.textContent = `
        html { scrollbar-width: none; }
        [data-viewer-dragging] { scroll-snap-type: none !important; cursor: grabbing; }
        [data-viewer-dragging] * { cursor: inherit; }
      `;
      embeddedDocument.head.append(frameMobileStyle);
      frameMobileStyle.disabled = device !== 'celular';
      bindDragScroll(embeddedDocument, () => device === 'celular');
      frame.contentWindow.addEventListener('hashchange', syncFramePage);
    } catch {
      // A template may open an external link inside the frame.
    }
  });

  screen.hidden = false;
  status.hidden = true;
  updatePhoneTime();
  displayDevice(initialDevice);
  new ResizeObserver(fitScreen).observe(stage);
  frame.src = new URL(pageSelect.value, templateURL);
}

start().catch(() => {
  status.hidden = false;
  screen.hidden = true;
  status.textContent = 'Não foi possível carregar a prévia.';
});
