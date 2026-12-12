import { attachPointerShift } from './pointer-shift.js';

const motion=matchMedia('(prefers-reduced-motion: reduce)');
const header=document.querySelector('.site-header');
const compactAfter = Number(header?.dataset.compactAfter ?? 50);
function syncHeader(){header?.classList.toggle('scrolled',scrollY>compactAfter)}
addEventListener('scroll',syncHeader,{passive:true});syncHeader();
const mobileToggle = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('#mobile-nav');
const mobileLayout = matchMedia('(width <= 1300px)');

if (mobileToggle && mobileNav) {
  const brand = header.querySelector('.brand');
  const contact = header.querySelector('.header-cta');
  const pageContent = document.querySelectorAll('body > :is(main, footer, .skip, .photo-callout)');
  const menuIsOpen = () => mobileToggle.getAttribute('aria-expanded') === 'true';
  mobileNav.inert = true;
  mobileNav.hidden = false;

  function setMobileMenu(open) {
    if (open) {
      mobileNav.querySelectorAll('details[open]').forEach(group => { group.open = false; });
      mobileNav.scrollTop = 0;
    }
    mobileToggle.setAttribute('aria-expanded', String(open));
    mobileToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    mobileNav.toggleAttribute('data-open', open);
    mobileNav.inert = !open;
    brand?.toggleAttribute('inert', open);
    pageContent.forEach(element => { element.inert = open; });
    document.body.classList.toggle('mobile-menu-open', open);
  }

  mobileToggle.addEventListener('click', () => setMobileMenu(!menuIsOpen()));
  mobileNav.addEventListener('click', event => {
    if (event.target.closest('a[href]')) setMobileMenu(false);
  });
  contact?.addEventListener('click', () => {
    if (menuIsOpen()) setMobileMenu(false);
  });
  mobileLayout.addEventListener('change', event => {
    if (!event.matches && menuIsOpen()) setMobileMenu(false);
  });

  document.addEventListener('keydown', event => {
    if (!menuIsOpen()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setMobileMenu(false);
      mobileToggle.focus({ preventScroll: true });
      return;
    }
    if (event.key !== 'Tab') return;
    const links = [...mobileNav.querySelectorAll('summary, a[href]')].filter(item => {
      return item.getClientRects().length && (item.matches('summary') || !item.closest('details:not([open])'));
    });
    const items = [contact, mobileToggle, ...links].filter(Boolean);
    const first = items[0];
    const last = items.at(-1);
    if (document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });
}

const desktopNav = document.querySelector('.desktop-nav');
const navTitles = desktopNav?.querySelector('.nav-titles');
let openGroup;

function closeDesktopGroup(restoreFocus = false) {
  if (!openGroup) return;
  const { trigger, submenu } = openGroup;
  openGroup = undefined;
  navTitles.inert = false;
  submenu.hidden = true;
  trigger.setAttribute('aria-expanded', 'false');
  if (restoreFocus) trigger.focus({ preventScroll: true });
}

if (navTitles) {
  desktopNav.addEventListener('click', event => {
    if (event.target.closest('.nav-panel-close')) {
      closeDesktopGroup(true);
      return;
    }

    const link = event.target.closest('a[href]');
    if (link?.hash && openGroup?.submenu.contains(link)
        && link.pathname === location.pathname && link.search === location.search) {
      closeDesktopGroup();
      return;
    }

    const trigger = event.target.closest('button[aria-controls]');
    if (!trigger || !navTitles.contains(trigger)) return;
    const submenu = document.getElementById(trigger.getAttribute('aria-controls'));
    closeDesktopGroup();
    openGroup = { trigger, submenu };
    submenu.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    submenu.querySelector('a').focus({ preventScroll: true });
    navTitles.inert = true;
  });

  desktopNav.addEventListener('focusout', event => {
    if (event.relatedTarget && !desktopNav.contains(event.relatedTarget)) closeDesktopGroup();
  });

  document.addEventListener('click', event => {
    if (!desktopNav.contains(event.target)) closeDesktopGroup();
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !openGroup) return;
    event.preventDefault();
    closeDesktopGroup(true);
  });
}

mobileLayout.addEventListener('change', event => {
  if (event.matches) closeDesktopGroup();
});
if(!motion.matches&&!new URLSearchParams(location.search).has('captura')){
 document.documentElement.classList.add('reveal-ready');
 const observer=new IntersectionObserver(entries=>entries.forEach(x=>{if(x.isIntersecting){x.target.classList.add('is-visible');observer.unobserve(x.target)}}),{threshold:.1});
 document.querySelectorAll('.original-opening h1,.original-opening p:not(.eyebrow),.visit-copy h2,.visit-copy [role=tabpanel]>p,.service-selector h2,.photo-callout h2,.photo-callout p,.photo-callout .button,.editorial h2,.editorial>div>p,.stack-cards article,.numbered-stack article,.related>h2,[data-plan-reveal],[data-scroll-reveal]').forEach(x=>{x.dataset.reveal='';observer.observe(x)});
}
// Named FAQ groups use native exclusivity and CSS transitions.
document.querySelectorAll('.original-faq details:not([name])').forEach(detail=>{
 const summary=detail.querySelector('summary'),answer=detail.querySelector('.answer');let animating=false;
 summary.addEventListener('click',e=>{if(motion.matches)return;e.preventDefault();if(animating)return;animating=true;
   if(!detail.open){detail.open=true;const end=answer.getBoundingClientRect().height;const a=answer.animate([{height:'0px',opacity:0,overflow:'hidden'},{height:end+'px',opacity:1,overflow:'hidden'}],{duration:400,easing:'cubic-bezier(.2,0,0,1)'});a.onfinish=()=>{animating=false}}
   else{const end=answer.getBoundingClientRect().height;const a=answer.animate([{height:end+'px',opacity:1,overflow:'hidden'},{height:'0px',opacity:0,overflow:'hidden'}],{duration:350,easing:'cubic-bezier(.2,0,0,1)'});a.onfinish=()=>{detail.open=false;animating=false}}
 });
});

// Keep the mobile card rail and its controls in sync.
for (const card of document.querySelectorAll(':is(.faq-services, .service-related) .related-grid > :is(a, article)')) {
  attachPointerShift(card);
}

const railLayout = matchMedia('(width < 768px)');

for (const track of document.querySelectorAll('.related-grid, [data-related-track]')) {
  const cards = [...track.children];
  const indicators = document.querySelector(`[data-rail-indicators="${track.id}"]`);
  if (indicators) {
    cards.forEach((card, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.relatedSlide = index;
      button.setAttribute('aria-controls', track.id);
      button.setAttribute('aria-label', `Mostrar ${card.querySelector('h3').textContent.trim()}`);
      indicators.append(button);
    });
  }
  const dots = [...document.querySelectorAll(`[data-related-slide][aria-controls="${track.id}"]`)];
  if (!dots.length) continue;

  let current = 0;
  const offset = card => {
    const padding = parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
    const left = card.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft - padding;
    return Math.max(0, Math.min(left, track.scrollWidth - track.clientWidth));
  };
  const show = (index, instant = false) => {
    if (railLayout.matches) {
      track.scrollTo({ left: offset(cards[index]), behavior: instant || motion.matches ? 'instant' : 'smooth' });
    }
  };
  const sync = () => {
    current = cards.reduce((nearest, card, index) =>
      Math.abs(offset(card) - track.scrollLeft) < Math.abs(offset(cards[nearest]) - track.scrollLeft) ? index : nearest, 0);
    dots.forEach((dot, index) => dot.setAttribute('aria-pressed', String(index === current)));
  };

  if (!track.hasAttribute('tabindex')) {
    const syncTabIndex = () => track.tabIndex = railLayout.matches ? 0 : -1;
    railLayout.addEventListener('change', syncTabIndex);
    syncTabIndex();
  }
  cards.forEach((card, index) => card.addEventListener('focusin', () => show(index, true)));
  track.addEventListener('keydown', event => {
    if (!railLayout.matches || !['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(cards.length - 1, current + (event.key === 'ArrowRight' ? 1 : -1)));
    show(next, true);
    if (event.target === track) return;
    const target = cards[next].matches('a[href]') ? cards[next] : cards[next].querySelector('a[href]');
    (target ?? dots[next]).focus({ preventScroll: true });
  });
  dots.forEach((dot, index) => dot.addEventListener('click', () => show(index)));
  track.addEventListener('scroll', sync, { passive: true });
  new ResizeObserver(sync).observe(track);
  railLayout.addEventListener('change', event => {
    if (!event.matches) track.scrollTo({ left: 0, behavior: 'instant' });
  });
  sync();
}
