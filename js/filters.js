// Returns only the stations that match every chosen filter
function filterStations(list, f) {
  const text = f.search.trim().toLowerCase();
  return list.filter(s =>
    (!text || (s.name + " " + s.address).toLowerCase().includes(text)) &&
    (!f.connectors.length || f.connectors.some(c => s.connectors.includes(c))) &&
    (!f.available || s.status === "available") &&
    (!f.fast || s.power >= 50) &&
    (f.maxKm === null || s.distance <= f.maxKm) &&
    (!f.ids || f.ids.includes(s.id))
  );
}
