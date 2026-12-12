const mapSurface = document.querySelector('[data-pingo-map]');
const fallback = mapSurface.nextElementSibling;
const status = fallback.querySelector('[role="status"]');
const pins = [...mapSurface.parentElement.querySelectorAll('template[data-map-lat]')];
const library = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/';

function loadAsset(element, url, integrity) {
  return new Promise((resolve, reject) => {
    element.integrity = integrity;
    element.crossOrigin = 'anonymous';
    element.addEventListener('load', resolve, { once: true });
    element.addEventListener('error', reject, { once: true });
    if (element.tagName === 'LINK') {
      element.rel = 'stylesheet';
      element.href = url;
    } else {
      element.src = url;
    }
    document.head.append(element);
  });
}

async function openMap() {
  status.textContent = 'Carregando mapa…';
  try {
    await Promise.all([
      loadAsset(document.createElement('link'), library + 'leaflet.css', 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY='),
      loadAsset(document.createElement('script'), library + 'leaflet.js', 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo='),
    ]);
  } catch {
    status.textContent = 'Mapa indisponível no momento.';
    return;
  }

  const L = window.L;
  const touchPointer = matchMedia('(pointer: coarse)');
  const map = L.map(mapSurface, {
    dragging: !touchPointer.matches,
    scrollWheelZoom: false,
    zoomControl: false,
    zoomAnimation: !matchMedia('(prefers-reduced-motion: reduce)').matches,
  });
  touchPointer.addEventListener('change', ({ matches }) => {
    if (matches) map.dragging.disable();
    else map.dragging.enable();
  });
  const coordinates = pins.map(pin => [Number(pin.dataset.mapLat), Number(pin.dataset.mapLng)]);
  if (coordinates.length === 1) {
    map.setView(coordinates[0], 18);
  } else {
    map.fitBounds(coordinates, { padding: [40, 40], maxZoom: 16 });
  }

  L.control.zoom({
    zoomInTitle: 'Aproximar',
    zoomOutTitle: 'Afastar',
  }).addTo(map);
  map.attributionControl.setPrefix(false);

  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">colaboradores do OpenStreetMap</a>',
  });
  tiles.on('tileload', () => {
    status.textContent = '';
    fallback.hidden = true;
  });
  tiles.on('load', () => {
    if (mapSurface.querySelector('.leaflet-tile-loaded')) return;
    status.textContent = 'Mapa indisponível no momento.';
    fallback.hidden = false;
  });
  tiles.addTo(map);

  pins.forEach((pin, index) => {
    const label = pin.dataset.mapLabel;
    const marker = L.marker(coordinates[index], {
      title: label,
      icon: L.divIcon({ className: 'space-map-pin', html: 'P', iconSize: [40, 40] }),
    }).addTo(map);
    marker.getElement().setAttribute('aria-label', label);
    const content = pin.content.firstElementChild.cloneNode(true);
    marker.bindPopup(content, { maxWidth: 225, offset: [0, -16] });
    marker.on('popupopen', ({ popup }) => {
      const close = popup.getElement().querySelector('.leaflet-popup-close-button');
      close.setAttribute('aria-label', 'Fechar informações do marcador');
    });
  });

  new ResizeObserver(() => map.invalidateSize({ pan: false })).observe(mapSurface);
}

const observer = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting)) return;
  observer.disconnect();
  openMap();
}, { rootMargin: '320px' });
observer.observe(mapSurface);
