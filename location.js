// Start at Chengalpattu; replaced by the real position when the user allows it
let userPosition = { lat: 12.6920, lng: 79.9750 };

// Straight-line distance in km (haversine formula)
function distanceKm(a, b) {
  const rad = d => d * Math.PI / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

function detectLocation(onSuccess, onError) {
  if (!navigator.geolocation) return onError();
  navigator.geolocation.getCurrentPosition(p => {
    userPosition = { lat: p.coords.latitude, lng: p.coords.longitude };
    onSuccess();
  }, onError, { enableHighAccuracy: true, timeout: 10000 });
}
