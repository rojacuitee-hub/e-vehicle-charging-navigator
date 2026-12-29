const map = L.map("map").setView([userPosition.lat, userPosition.lng], 11);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19, attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

const colours = { available: "#22c55e", occupied: "#f59e0b", offline: "#ef4444", unknown: "#64748b" };
const markerLayer = L.layerGroup().addTo(map);
let markers = {};
let userMarker;

// Makes text safe to place inside HTML
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// Same details are used in the popup and the list
function stationDetails(s) {
  return `<h3>${esc(s.name)}</h3>
    <p>${esc(s.address)}</p>
    <p>${esc(s.connectors.join(", "))} · ${s.power} kW · ${s.price === null ? "Price not listed" : "₹" + s.price + "/kWh"}</p>
    <p><b class="status-${s.status}">${s.status.toUpperCase()}</b> · ${s.distance.toFixed(1)} km away</p>`;
}

function drawMarkers(list) {
  markerLayer.clearLayers();
  markers = {};
  list.forEach(s => {
    markers[s.id] = L.circleMarker([s.lat, s.lng], {
      radius: 10, color: "#fff", weight: 2, fillColor: colours[s.status], fillOpacity: 1
    }).bindPopup(stationDetails(s)).addTo(markerLayer);
  });
}

function showUser() {
  if (userMarker) userMarker.remove();
  userMarker = L.circleMarker([userPosition.lat, userPosition.lng], { radius: 8, color: "#2563eb", fillOpacity: .8 })
    .bindPopup("You are here").addTo(map);
  map.setView([userPosition.lat, userPosition.lng], 11);
}
