import { mountDialogMotion } from './dialog-motion.js';
import '../../fidelidade-assets/demo-contact.js';

const weekdays = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
const dateFormat = options => new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...options });
const weekdayFormat = dateFormat({ weekday: 'short' });
const fullWeekdayFormat = dateFormat({ weekday: 'long' });
const dayFormat = dateFormat({ weekday: 'long', day: 'numeric', month: 'long' });
const monthFormat = dateFormat({ month: 'long', year: 'numeric' });
const monthStart = (date, offset = 0) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1));
const shortDate = dateFormat({ day: '2-digit', month: '2-digit' });
const weekDateLabel = date => `${weekdayFormat.format(date).replace(/\.$/, '')} ${shortDate.format(date)}`;
const studioDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' });
const dateKey = date => date.toISOString().slice(0, 10);
const moveDate = (date, days) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + days));

const rooms = {
  aparelhos: {
    room: 'Sala de aparelhos',
    capacity: 6,
    description: 'Trabalhe força e controle do movimento no reformer, em um grupo pequeno com orientação ao longo da aula.',
    instructors: { manha: 'Marina', noite: 'Rafael' },
  },
  solo: {
    room: 'Sala de solo',
    capacity: 8,
    description: 'Uma prática no colchonete com foco em mobilidade, respiração e controle do movimento.',
    instructors: { manha: 'Clara', noite: 'Marina' },
  },
};

function classTime(time) {
  const [hours, minutes] = time.split(':').map(Number);
  const end = hours * 60 + minutes + 50;
  const endTime = [Math.floor(end / 60), end % 60].map(part => String(part).padStart(2, '0')).join(':');
  return `${time} – ${endTime}`;
}

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}

const normalize = value => value.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

export function mountAgenda(agenda, { slots, modalities }, { initialModality, initialSlot }) {
  const today = new Date(studioDate.format(new Date()) + 'T00:00:00Z');
  const firstWeek = moveDate(today, -today.getUTCDay());
  const daysUntilSlot = slot => (weekdays.indexOf(slot.day) - today.getUTCDay() + 7) % 7;
  const modalitySlots = slots.filter(slot => slot.modality === initialModality);
  let offset = 0;
  if (initialSlot) {
    offset = daysUntilSlot(initialSlot);
  } else if (modalitySlots.length) {
    offset = Math.min(...modalitySlots.map(daysUntilSlot));
  }
  let selectedDate = moveDate(today, offset);
  const modalitiesById = new Map(modalities.map(modality => [modality.id, modality]));
  const classes = slots.map(slot => {
    const modality = modalitiesById.get(slot.modality);
    const room = rooms[modality.room ?? slot.modality];
    const occupied = slot.occupied ?? 0;
    return {
      ...slot,
      ...room,
      description: modality.description ?? room.description,
      instructor: room.instructors[slot.period],
      occupied,
      isFull: occupied >= room.capacity,
      level: slot.period === 'manha' ? 'Todos os níveis' : 'Iniciante',
    };
  });

  const search = agenda.querySelector('#agenda-search');
  const weekPicker = agenda.querySelector('.agenda-week-picker');
  const monthLabel = agenda.querySelector('#agenda-month');
  const monthDays = agenda.querySelector('#agenda-month-days');
  const previousMonth = agenda.querySelector('[data-month="-1"]');
  let calendarMonth;
  const weekLabel = agenda.querySelector('#agenda-week');
  const previous = agenda.querySelector('[data-week="-1"]');
  const next = agenda.querySelector('[data-week="1"]');
  const days = agenda.querySelector('#agenda-days');
  const title = agenda.querySelector('#agenda-day-title');
  const count = agenda.querySelector('#agenda-count');
  const list = agenda.querySelector('#agenda-list');
  const dialog = document.querySelector('#agenda-details');
  const bookLink = dialog.querySelector('#agenda-continue');
  const { open: openDialog } = mountDialogMotion(dialog);
  const filters = [
    { id: 'modality', options: modalities.map(({ id, name }) => [id, name]) },
    ...['level', 'instructor', 'room'].map(id => ({
      id, options: [...new Set(classes.map(lesson => lesson[id]))].sort().map(value => [value, value]),
    })),
  ];

  for (const filter of filters) {
    const menu = agenda.querySelector('#agenda-' + filter.id);
    const summary = menu.querySelector('summary');
    const label = summary.textContent;
    filter.active = new Set(filter.id === 'modality' && modalities.some(item => item.id === initialModality)
      ? [initialModality] : []);

    const panel = element('div', '', 'agenda-panel agenda-filter-panel');
    const optionList = element('div', '', 'agenda-filter-options');
    optionList.setAttribute('data-lenis-prevent', '');
    const options = filter.options.map(([value, name]) => {
      const option = element('label', '', 'agenda-option');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.value = value;
      option.append(checkbox, element('span', name));
      optionList.append(option);
      return checkbox;
    });
    const actions = element('div', '', 'agenda-filter-actions');
    const selectAll = element('button', 'Selecionar todos', 'agenda-select-all');
    const apply = element('button', 'Confirmar', 'agenda-apply');
    selectAll.type = apply.type = 'button';
    selectAll.disabled = options.length === 0;
    function updateSelectionAction() {
      selectAll.textContent = options.length && options.every(checkbox => checkbox.checked)
        ? 'Limpar seleção' : 'Selecionar todos';
    }
    optionList.addEventListener('change', updateSelectionAction);
    selectAll.addEventListener('click', () => {
      const checked = !options.every(checkbox => checkbox.checked);
      for (const checkbox of options) checkbox.checked = checked;
      updateSelectionAction();
    });
    apply.addEventListener('click', () => {
      filter.active = new Set(options.filter(checkbox => checkbox.checked).map(checkbox => checkbox.value));
      updateLabel();
      closePanel(menu, true);
      render();
    });
    actions.append(selectAll, apply);
    panel.append(optionList, actions);
    menu.append(panel);
    menu.addEventListener('toggle', () => {
      if (menu.open) {
        for (const checkbox of options) checkbox.checked = filter.active.has(checkbox.value);
        updateSelectionAction();
      }
    });
    function updateLabel() {
      summary.textContent = filter.active.size ? `${label} (${filter.active.size})` : label;
    }
    updateLabel();
  }

  function closePanel(panel, returnFocus = false) {
    panel.open = false;
    if (returnFocus) panel.querySelector('summary').focus();
  }

  const panels = [...agenda.querySelectorAll('.agenda-disclosure')];
  document.addEventListener('click', event => {
    for (const panel of panels) {
      if (panel.open && !panel.contains(event.target)) closePanel(panel);
    }
  });
  agenda.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const openPanel = panels.find(panel => panel.open);
    if (openPanel) {
      event.preventDefault();
      closePanel(openPanel, true);
    }
  });

  function renderMonth() {
    monthLabel.textContent = monthFormat.format(calendarMonth);
    previousMonth.disabled = calendarMonth <= monthStart(today);
    const labels = weekdays.map((_, index) => element('span',
      fullWeekdayFormat.format(moveDate(firstWeek, index))[0].toLocaleUpperCase('pt-BR'), 'agenda-month-label'));
    const firstDay = moveDate(calendarMonth, -calendarMonth.getUTCDay());
    const lastDay = moveDate(monthStart(calendarMonth, 1), -1);
    const cellCount = Math.ceil((lastDay.getUTCDate() + calendarMonth.getUTCDay()) / 7) * 7;
    const cells = Array.from({ length: cellCount }, (_, index) => {
      const date = moveDate(firstDay, index);
      const button = element('button', String(date.getUTCDate()));
      button.type = 'button';
      button.disabled = date < today || date.getUTCMonth() !== calendarMonth.getUTCMonth();
      if (dateKey(date) === dateKey(today)) button.setAttribute('aria-current', 'date');
      button.setAttribute('aria-label', dayFormat.format(date));
      button.setAttribute('aria-pressed', String(dateKey(date) === dateKey(selectedDate)));
      button.addEventListener('click', () => {
        selectedDate = date;
        closePanel(weekPicker, true);
        render();
      });
      return button;
    });
    monthDays.replaceChildren(...labels, ...cells);
  }

  weekPicker.addEventListener('toggle', () => {
    if (!weekPicker.open) return;
    calendarMonth = monthStart(selectedDate);
    renderMonth();
  });
  weekPicker.querySelectorAll('[data-month]').forEach(button => button.addEventListener('click', () => {
    calendarMonth = monthStart(calendarMonth, Number(button.dataset.month));
    renderMonth();
  }));

  function openDetails(lesson, trigger) {
    const dialogDate = selectedDate;
    dialog.querySelector('#agenda-details-title').textContent = lesson.label;
    dialog.querySelector('.agenda-dialog-heading').dataset.modality = lesson.modality;
    const date = dialog.querySelector('#agenda-details-date');
    date.dateTime = dateKey(dialogDate);
    date.textContent = dayFormat.format(dialogDate);
    dialog.querySelector('#agenda-details-time').textContent = classTime(lesson.time);
    dialog.querySelector('#agenda-details-room').textContent = `${lesson.room} · Curitiba, PR`;
    const level = dialog.querySelector('#agenda-details-level');
    level.textContent = lesson.level;
    level.classList.toggle('is-beginner', lesson.level === 'Iniciante');
    dialog.querySelector('#agenda-details-occupancy').textContent =
      `${lesson.occupied} de ${lesson.capacity} vagas ocupadas`;
    dialog.querySelector('#agenda-details-description').textContent = lesson.description;
    dialog.querySelector('#agenda-details-condition').textContent = lesson.isFull
      ? 'A turma está lotada. Se quiser, indique sua preferência na lista de espera.'
      : 'A aula depende de confirmação do estúdio.';
    dialog.querySelector('#agenda-details-teacher').textContent = lesson.instructor;
    dialog.querySelector('#agenda-teacher-initial').textContent = lesson.instructor.slice(0, 1);
    bookLink.textContent = lesson.isFull ? 'Lista de espera' : 'Agendar';

    const map = dialog.querySelector('.agenda-map');
    if (!map.hasAttribute('src')) map.src = map.dataset.src;
    openDialog(trigger);
  }

  const dayButtons = weekdays.map((_, index) => {
    const button = element('button', '', 'agenda-day');
    button.type = 'button';
    const name = element('span', '', 'agenda-day-name');
    name.append(element('span', '', 'agenda-day-full'), element('span', '', 'agenda-day-short'));
    const marker = element('span', '', 'agenda-day-marker');
    marker.setAttribute('aria-hidden', 'true');
    button.append(name, element('strong'), marker);
    button.addEventListener('click', () => {
      selectedDate = moveDate(selectedDate, index - selectedDate.getUTCDay());
      render();
    });
    return button;
  });
  days.append(...dayButtons);

  function makeRow(lesson) {
    const row = element('li', '', 'agenda-session');
    const time = element('time', classTime(lesson.time), 'agenda-time');
    time.dateTime = `${dateKey(selectedDate)}T${lesson.time}`;
    const copy = element('div', '', 'agenda-copy');
    const occupancy = element('p', '', 'agenda-occupancy');
    const occupancyCount = element('span', `${lesson.occupied}/${lesson.capacity}`);
    occupancyCount.setAttribute('aria-hidden', 'true');
    occupancy.append(occupancyCount, element('span',
      `${lesson.occupied} de ${lesson.capacity} vagas ocupadas`, 'agenda-visually-hidden'));
    copy.append(
      element('h3', lesson.label),
      time,
      occupancy,
      element('p', lesson.room, 'agenda-room'),
      element('p', lesson.instructor, 'agenda-instructor'),
    );
    const level = element('span', lesson.level, 'agenda-level');
    if (lesson.level === 'Iniciante') level.classList.add('is-beginner');
    const action = lesson.isFull ? 'Lista de espera' : 'Reservar';
    const button = element('button', action, 'agenda-reserve');
    button.type = 'button';
    button.setAttribute('aria-label', `${action} · ${lesson.label} às ${lesson.time}`);
    button.setAttribute('aria-haspopup', 'dialog');
    row.addEventListener('click', () => openDetails(lesson, button));
    row.append(copy, level, button);
    return row;
  }

  function render() {
    const weekStart = moveDate(selectedDate, -selectedDate.getUTCDay());
    weekLabel.textContent = `${weekDateLabel(weekStart)} a ${weekDateLabel(moveDate(weekStart, 6))}`;
    previous.disabled = weekStart <= firstWeek;
    next.disabled = false;
    const query = normalize(search.value);
    const filtered = classes.filter(lesson =>
      filters.every(({ id, active }) => !active.size || active.has(lesson[id]))
      && normalize(`${lesson.label} ${lesson.instructor} ${lesson.room} ${lesson.time}`).includes(query)
    );
    dayButtons.forEach((button, index) => {
      const date = moveDate(weekStart, index);
      button.disabled = date < today;
      button.setAttribute('aria-label', dayFormat.format(date));
      button.setAttribute('aria-pressed', String(index === selectedDate.getUTCDay()));
      const dayName = fullWeekdayFormat.format(date);
      button.querySelector('.agenda-day-full').textContent = dayName[0].toLocaleUpperCase('pt-BR') + dayName.slice(1);
      button.querySelector('.agenda-day-short').textContent = weekdayFormat.format(date).replace('.', '');
      button.children[1].textContent = date.getUTCDate();
      button.children[2].hidden = button.disabled || !filtered.some(lesson => lesson.day === weekdays[index]);
    });

    const sessions = filtered
      .filter(lesson => lesson.day === weekdays[selectedDate.getUTCDay()])
      .sort((a, b) => a.time.localeCompare(b.time));
    title.textContent = dayFormat.format(selectedDate);
    count.textContent = sessions.length === 1 ? '1 aula' : `${sessions.length} aulas`;
    list.replaceChildren(...(sessions.length
      ? sessions.map(makeRow)
      : [element('li', 'Nenhuma aula para esta data com os filtros selecionados.', 'agenda-empty')]));
  }

  agenda.querySelectorAll('[data-week]').forEach(button => button.addEventListener('click', () => {
    const nextDate = moveDate(selectedDate, Number(button.dataset.week) * 7);
    selectedDate = nextDate < today ? today : nextDate;
    render();
  }));
  search.addEventListener('input', render);
  render();
}
