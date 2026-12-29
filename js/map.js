const CF = { origin: null, stations: [], favOnly: false, selected: null };
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

CF.map = (() => {
  const map = L.map('map').setView([20.6, 79], 5);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap contributors' }).addTo(map);
  const layer = L.layerGroup().addTo(map);
  const icon = (cls, html, size) => L.divIcon({ className: '', html: `<div class="${cls}">${html}</div>`, iconSize: [size, size] });
  let marks = {};
  return {
    draw(list, fit) {
      layer.clearLayers(); marks = {};
      const points = list.map(s => [s.lat, s.lon]);
      if (CF.origin) {
        L.marker(CF.origin, { icon: icon('me', '', 18) }).bindPopup('Search centre').addTo(layer);
        if (!CF.favOnly) points.push(CF.origin);
      }
      list.forEach(s => {
        marks[s.id] = L.marker([s.lat, s.lon], { icon: icon('pin', '⚡', 30), title: s.name })
          .bindPopup(`<b>${esc(s.name)}</b><br>${esc(s.address)}<br>${s.distance == null ? '' : s.distance.toFixed(1) + ' km away'}`)
          .on('click', () => CF.select(s.id)).addTo(layer);
      });
      if (fit && points.length) map.fitBounds(points, { padding: [30, 30], maxZoom: 14 });
    },
    focus(id) {
      if (!marks[id]) return;
      map.setView(marks[id].getLatLng(), 16);
      marks[id].openPopup();
    }
  };
})();
