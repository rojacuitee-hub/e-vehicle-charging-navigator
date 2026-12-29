CF.location = {
  use(lat, lon) { CF.origin = [lat, lon]; CF.favOnly = false; CF.load(); },
  detect() {
    if (!navigator.geolocation) return $('msg').textContent = 'Location is not supported. Search for a place instead.';
    $('msg').textContent = 'Waiting for location permission…';
    navigator.geolocation.getCurrentPosition(
      p => this.use(p.coords.latitude, p.coords.longitude),
      e => $('msg').textContent = e.code === 1
        ? 'Permission denied. Allow location in browser settings, or search for a place.'
        : 'Location unavailable. Check GPS, or search for a place.',
      { enableHighAccuracy: true, timeout: 15000 });
  },
  async search(query) {
    $('msg').textContent = 'Finding that place…';
    try {
      const res = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q=' + encodeURIComponent(query));
      const [hit] = await res.json();
      if (hit) this.use(Number(hit.lat), Number(hit.lon));
      else $('msg').textContent = 'Place not found. Try adding the city name.';
    } catch (e) { $('msg').textContent = 'Location search failed. Check your connection.'; }
  }
};
