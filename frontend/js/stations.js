function distanceKm([a, b], [c, d]) {
  const r = Math.PI / 180;
  const h = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
const withDistance = s => ({ ...s, distance: CF.origin ? distanceKm(CF.origin, [s.lat, s.lon]) : null });
let requestNo = 0;

CF.load = async () => {
  if (!CF.origin) return;
  const mine = ++requestNo, [lat, lng] = CF.origin;
  CF.stations = [];
  CF.map.draw([], true);
  $('list').innerHTML = '<div class="sk"></div>'.repeat(4);
  $('msg').textContent = 'Searching for charging stations…';
  try {
    const res = await fetch(`/api/stations/nearby?lat=${lat}&lng=${lng}&radius=${$('radius').value}`);
    const body = await res.json();
    if (!res.ok) throw new Error(body.error);
    if (mine !== requestNo) return;
    CF.stations = body.stations;
    CF.render(true);
  } catch (err) {
    if (mine !== requestNo) return;
    $('list').innerHTML = '';
    $('msg').textContent = err.message || 'Could not reach the server.';
  }
};

CF.visible = () => CF.filters.apply(CF.favOnly ? CF.favourites.all() : CF.stations)
  .map(withDistance).sort((a, b) => a.distance - b.distance);

CF.render = fit => {
  const list = CF.visible();
  $('list').innerHTML = list.map(s => `
    <article data-id="${s.id}" class="${s.id === CF.selected ? 'on' : ''}">
      <h3>${esc(s.name)}</h3><small>${esc(s.address)}</small><br>
      ${s.distance == null ? '' : `<b>${s.distance.toFixed(1)} km</b><br>`}
      ${(s.connectors.length ? s.connectors : ['Connector not listed']).map(c => `<span class="tag">${c}</span>`).join('')}
      <span class="tag u">Status unknown</span>
      <div>Speed: ${s.powerKw ? s.powerKw + ' kW' : 'not listed'}. Price: ${s.price ? esc(s.price) + ' (unverified)' : 'not listed'}.</div>
      <div class="row">
        <button data-act="view"><i data-lucide="map-pin"></i> View on map</button>
        <a class="btn pri" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}"><i data-lucide="navigation"></i> Directions</a>
        <button data-act="fav"><i data-lucide="heart"></i> ${CF.favourites.has(s.id) ? 'Saved' : 'Save'}</button>
      </div>
    </article>`).join('') || '<div class="box">No stations to show. Try a larger distance or fewer filters.</div>';
  $('msg').textContent = CF.favOnly ? 'Showing your favourites.' : `${list.length} of ${CF.stations.length} stations shown, nearest first.`;
  $('stats').innerHTML = [
    [CF.stations.length, 'Nearby stations'], ['—', 'Available (no live data)'],
    [CF.stations.filter(s => s.powerKw >= 50).length, 'Fast (50 kW+)'], [CF.favourites.all().length, 'Favourites']
  ].map(([n, label]) => `<div><strong>${n}</strong>${label}</div>`).join('');
  CF.map.draw(list, fit);
  lucide.createIcons();
};

CF.select = id => {
  CF.selected = id;
  document.querySelectorAll('article').forEach(card => {
    card.classList.toggle('on', card.dataset.id === id);
    if (card.dataset.id === id) card.scrollIntoView({ block: 'nearest' });
  });
};
