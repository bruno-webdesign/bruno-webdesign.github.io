const catalog = document.querySelector('.destination-catalog');
const mapSurface = catalog.querySelector('.catalog-map-surface');
const mapNote = catalog.querySelector('.catalog-map-provider');
const places = [...catalog.querySelectorAll('.catalog-place')];
const booking = document.querySelector('#consulta');
const destinationSelect = booking.elements.destino;
const preferenceFields = ['pessoas', 'chegada', 'saida', 'logo'];
const currentPreferences = new URLSearchParams(location.search);
const compact = matchMedia('(max-width: 800px)');
let map;

function destinationLink(place, preferences) {
  const destination = new URL(place.querySelector('.catalog-card-copy h3 a').href, location.href);
  for (const field of preferenceFields) {
    const value = preferences.get(field);
    if (value) destination.searchParams.set(field, value);
    else if (field !== 'logo') destination.searchParams.delete(field);
  }
  return destination;
}

for (const place of places) {
  const target = destinationLink(place, currentPreferences);
  for (const link of place.querySelectorAll('.cabin-card a')) link.href = target.href;
}

booking.addEventListener('submit', (event) => {
  if (event.defaultPrevented || !destinationSelect.value) return;
  const matching = places.find((place) => destinationLink(place, currentPreferences).pathname.endsWith(`/${destinationSelect.value}.html`));
  if (!matching) return;
  event.preventDefault();
  location.assign(destinationLink(matching, new FormData(booking)).href);
});

function fitMap() {
  map.fitBounds(places.map(coordinates), {
    padding: [48, 40],
    maxZoom: 10,
    animate: false,
  });
}

function coordinates(place) {
  return [Number(place.dataset.lat), Number(place.dataset.lng)];
}

function loadLeafletAsset(tag, url, integrity) {
  return new Promise((resolve, reject) => {
    const node = document.createElement(tag);
    node.integrity = integrity;
    node.crossOrigin = 'anonymous';
    node.addEventListener('load', resolve, { once: true });
    node.addEventListener('error', reject, { once: true });
    if (tag === 'link') {
      node.rel = 'stylesheet';
      node.href = url;
    } else {
      node.src = url;
    }
    document.head.append(node);
  });
}

async function initMap() {
  const lib = 'https://unpkg.com/leaflet@1.9.4/dist/';
  try {
    await Promise.all([
      loadLeafletAsset('link', `${lib}leaflet.css`, 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY='),
      loadLeafletAsset('script', `${lib}leaflet.js`, 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo='),
    ]);
  } catch {
    mapSurface.dataset.message = 'Mapa indisponível. Consulte a lista de destinos.';
    return;
  }

  const L = window.L;
  map = L.map(mapSurface, {
    dragging: !compact.matches,
    scrollWheelZoom: false,
    minZoom: 6,
    maxZoom: 15,
    zoomControl: false,
  });
  fitMap();
  L.control.zoom({ zoomInTitle: 'Aproximar', zoomOutTitle: 'Afastar' }).addTo(map);
  map.attributionControl.setPrefix(false);
  const baseMap = L.tileLayer(mapSurface.dataset.tileUrl, {
    maxZoom: 15,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  });
  baseMap.on('tileerror', () => { mapNote.hidden = false; });
  baseMap.on('tileload', () => { mapNote.hidden = true; });
  baseMap.addTo(map);

  for (const place of places) {
    const title = place.querySelector('.catalog-place-title').textContent;
    const marker = L.marker(coordinates(place), {
      title,
      icon: L.divIcon({ className: 'catalog-pin', html: '•', iconSize: [34, 34] }),
    }).addTo(map);
    marker.getElement().setAttribute('aria-label', title);
    const popup = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = title;
    const link = document.createElement('a');
    link.href = destinationLink(place, currentPreferences).href;
    link.textContent = 'Ver destino';
    popup.append(name, document.createElement('br'), link);
    marker.bindPopup(popup);
    marker.on('popupopen', () => marker.getElement()?.classList.add('is-selected'));
    marker.on('popupclose', () => marker.getElement()?.classList.remove('is-selected'));
  }

  new ResizeObserver(refreshMap).observe(mapSurface);
  compact.addEventListener('change', () => {
    if (compact.matches) map.dragging.disable();
    else map.dragging.enable();
  });
  refreshMap();
}

function refreshMap() {
  map.invalidateSize({ pan: false });
  fitMap();
}

const startMap = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  startMap.disconnect();
  initMap();
}, { rootMargin: '120px' });

startMap.observe(mapSurface);
