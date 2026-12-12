const booking = document.querySelector('.campo-booking');
const form = booking.querySelector('form');
const continueButton = form.querySelector('button[type="submit"]');
const fields = form.querySelector('.campo-reservation-fields');
const toggle = booking.querySelector('.campo-date-toggle');
const panel = booking.querySelector('#campo-calendar');
const label = toggle?.querySelector('span');
const status = panel.querySelector('.calendar-status');
const arrival = panel.querySelector('#pref-chegada');
const departure = panel.querySelector('#pref-saida');
const guests = form.elements.pessoas;
const stayLinks = document.querySelectorAll('.campo-card-actions a[href$="#datas"]:not([data-open-dates])');
const formatDate = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' });
const reserve = document.querySelector('.campo-floating-reserve');
const cabinReserve = document.querySelector('.cabin-detail-reserve');
const mobileDestination = reserve?.matches('.campo-destination-reserve') ? matchMedia('(max-width: 800px)') : null;
const destinationCabins = mobileDestination ? booking.closest('.campo-other') : null;
const endSection = document.querySelector('.cabin-crosslinks, .site-footer');
const returnToDestination = document.querySelector('.cabin-detail-bar a');
document.querySelectorAll('.cabin-detail-more[aria-controls]').forEach((trigger) => {
  const dialog = document.getElementById(trigger.getAttribute('aria-controls'));
  trigger.addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
});

if (returnToDestination && ['#localizacao', '#relatos', '#experiencia'].includes(location.hash)) {
  const destination = new URL(returnToDestination.href);
  destination.search = location.search;
  destination.hash = location.hash;
  location.replace(destination);
}

function updateFloatingReserve() {
  if (destinationCabins) {
    const cabins = destinationCabins.getBoundingClientRect();
    const button = reserve.getBoundingClientRect();
    const overCabins = cabins.top < button.bottom && cabins.bottom > button.top;
    const reachedFooter = endSection.getBoundingClientRect().top < button.bottom;
    reserve.toggleAttribute('data-reserve-hidden', mobileDestination.matches && (overCabins || reachedFooter));
    return;
  }

  if (!cabinReserve) return;
  let datesInView = !panel.hidden;
  if (!toggle) {
    const bounds = booking.getBoundingClientRect();
    datesInView = bounds.top < window.innerHeight - 100 && bounds.bottom > 0;
  }
  cabinReserve.hidden = datesInView
    || endSection.getBoundingClientRect().top < window.innerHeight - 30;
}

document.querySelectorAll('.campo-card-content').forEach((content) => {
  const details = content.querySelector('h3 a');

  content.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.target.closest('a, button') || window.getSelection()?.toString()) return;
    details.click();
  });
});

function positionCalendar(keepSubmitVisible = false) {
  if (!toggle || panel.hidden || getComputedStyle(panel).position !== 'fixed') return;

  const anchor = fields.getBoundingClientRect();
  const width = document.documentElement.clientWidth;
  const height = document.documentElement.clientHeight;
  const inset = 12;
  const gap = 8;
  const below = anchor.bottom + gap;
  const above = anchor.top - gap - panel.offsetHeight;
  const lastTop = height - inset - panel.offsetHeight;
  const top = below <= lastTop ? below : Math.max(inset, above >= inset ? above : lastTop);
  let left = Math.max(inset, Math.min(anchor.right, width - inset) - panel.offsetWidth);

  if (top < anchor.bottom && top + panel.offsetHeight > anchor.top) {
    const leftOfSubmit = continueButton.getBoundingClientRect().left - gap - panel.offsetWidth;
    if (leftOfSubmit >= inset) {
      left = Math.min(left, leftOfSubmit);
    } else if (keepSubmitVisible) {
      // Leave the booking row below the calendar on narrower desktop viewports.
      window.scrollBy({ top: anchor.bottom - (height - inset), behavior: 'instant' });
      positionCalendar();
      return;
    }
  }

  panel.style.left = `${left}px`;
  panel.style.top = `${top}px`;
  panel.dataset.positioned = "";
}

function setCalendar(open) {
  if (!toggle) {
    updateFloatingReserve();
    return;
  }
  const visible = open && !mobileDestination?.matches;
  panel.hidden = !visible;
  toggle.setAttribute('aria-expanded', String(visible));
  updateFloatingReserve();
  if (visible) {
    positionCalendar(true);
    requestAnimationFrame(() => positionCalendar(true));
  } else {
    delete panel.dataset.positioned;
  }
}

function updateCalendarLabel() {
  if (label) {
    const dates = [arrival, departure].map((field) => field.value
      ? formatDate.format(new Date(`${field.value}T12:00:00`))
      : field.labels[0].textContent);
    label.textContent = dates.join(' — ');
  } else {
    status.classList.toggle('sr-only', !arrival.value);
  }
  continueButton.disabled = !arrival.validity.valid || !departure.validity.valid
    || departure.valueAsNumber - arrival.valueAsNumber < 2 * 86400000;
  updateStayLinks();
  if (!continueButton.disabled) positionCalendar(true);
}

function updateStayLinks() {
  for (const link of stayLinks) {
    const target = new URL(link.href);
    target.searchParams.set('pessoas', guests.value);
    for (const date of [arrival, departure]) {
      if (date.value) target.searchParams.set(date.name, date.value);
      else target.searchParams.delete(date.name);
    }
    link.href = target.href;
  }
}

toggle?.addEventListener('click', () => setCalendar(panel.hidden));
window.addEventListener('scroll', () => {
  positionCalendar();
  updateFloatingReserve();
}, { passive: true });
window.addEventListener('resize', () => {
  positionCalendar(true);
  updateFloatingReserve();
});
arrival.addEventListener('input', updateCalendarLabel);
departure.addEventListener('input', updateCalendarLabel);
guests.addEventListener('change', updateStayLinks);

document.querySelectorAll('[data-open-dates]').forEach((link) => {
  link.addEventListener('click', () => setCalendar(true));
});

reserve?.addEventListener('click', () => {
  if (mobileDestination?.matches) return;
  const focusTarget = toggle ?? booking.querySelector('h2');
  requestAnimationFrame(() => focusTarget.focus({ preventScroll: true }));
});

window.addEventListener('hashchange', () => {
  if (location.hash === '#datas') setCalendar(true);
});

document.addEventListener('click', (event) => {
  if (!toggle || panel.hidden || event.composedPath().includes(booking) || event.target.closest('[data-open-dates]')) return;
  setCalendar(false);
});

booking.addEventListener('keydown', (event) => {
  if (!toggle || event.key !== 'Escape' || panel.hidden) return;
  setCalendar(false);
  toggle.focus();
});

form.addEventListener('submit', (event) => {
  if (!event.defaultPrevented) return;
  setCalendar(true);
  panel.querySelector('.calendar-grid button:not(:disabled)')?.focus({ preventScroll: true });
});

const preferences = new URLSearchParams(location.search);
const group = preferences.get('pessoas');
if ([...guests.options].some((option) => option.value === group)) guests.value = group;
for (const date of [arrival, departure]) {
  const value = preferences.get(date.name);
  if (value && /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= date.min) {
    date.value = value;
    date.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

if (toggle) toggle.hidden = false;
setCalendar(location.hash === '#datas');
updateCalendarLabel();
