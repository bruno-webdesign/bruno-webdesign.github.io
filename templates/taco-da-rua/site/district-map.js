const districtMap = document.querySelector('.district-map');
const leaflet = window.L;

if (districtMap && leaflet) {
  const [west, south, east, north] = districtMap.dataset.bounds.split(',').map(Number);
  const points = [...document.querySelectorAll('.district-places article[data-point]')];
  const fallback = districtMap.querySelector('.district-map-fallback');
  const map = leaflet.map(districtMap, {
    scrollWheelZoom: false,
    zoomControl: false,
    zoomSnap: 0.5,
    minZoom: 12,
    maxZoom: 19,
  });
  const coordinates = points.map(point => point.dataset.point.split(',').map(Number));
  const markerIcon = leaflet.icon({
    iconUrl: 'assets/logo-taco-colorida.png',
    iconSize: [42, 42],
    iconAnchor: [21, 21],
    popupAnchor: [0, -22],
    className: 'district-map-marker',
  });

  const bounds = leaflet.latLngBounds([[south, west], [north, east]]);
  coordinates.forEach(point => bounds.extend(point));
  map.fitBounds(bounds, { padding: [24, 24] });
  leaflet.control.zoom({
    position: 'bottomright',
    zoomInTitle: 'Ampliar',
    zoomOutTitle: 'Reduzir',
  }).addTo(map);

  // Keep nearby landmarks separately clickable in the initial view.
  const [first, second] = coordinates.map(point => map.latLngToContainerPoint(point));
  if (first.distanceTo(second) < 44) {
    map.fitBounds(coordinates, { maxZoom: 17, padding: [68, 68] });
  }

  const tiles = leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
    opacity: 0.64,
    className: 'district-map-tiles',
  });
  tiles.once('tileload', () => { fallback.hidden = true; });
  tiles.addTo(map);

  points.forEach((point, index) => {
    const title = point.querySelector('h3').textContent;
    const popup = document.createElement('div');
    const heading = document.createElement('strong');
    heading.textContent = title;
    const link = point.querySelector('a').cloneNode(true);
    link.textContent = 'Ver no mapa';
    popup.append(heading, link);
    leaflet.marker(coordinates[index], { icon: markerIcon, title, alt: title })
      .addTo(map)
      .bindPopup(popup);
  });
}
