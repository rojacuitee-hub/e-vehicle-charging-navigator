const $ = id => document.getElementById(id);
let currentTab = "stations";
let maxKm = null; // set by the range finder
let favourites = [];
try { favourites = JSON.parse(localStorage.getItem("cf-favourites")) || []; } catch (e) {}

// Redraws the map, list and statistics
function refresh() {
  stations.forEach(s => s.distance = distanceKm(userPosition, s));
  const list = filterStations(stations, {
    search: $("search").value,
    connectors: [...document.querySelectorAll(".connector:checked")].map(c => c.value),
    available: $("onlyAvailable").checked,
    fast: $("onlyFast").checked,
    maxKm,
    ids: currentTab === "favourites" ? favourites : null
  }).sort((a, b) => a.distance - b.distance);

  drawMarkers(list);
  $("list").innerHTML = list.map(s => `<article class="card station">${stationDetails(s)}
    <button data-show="${s.id}">Show on map</button>
    <button data-fav="${s.id}" aria-pressed="${favourites.includes(s.id)}">
      <i class="${favourites.includes(s.id) ? "fa-solid" : "fa-regular"} fa-star"></i>
      ${favourites.includes(s.id) ? "Saved" : "Save"}</button>
  </article>`).join("") || `<p class="card">No stations match. Try Reset filters.</p>`;

  $("statTotal").textContent = list.length;
  $("statAvailable").textContent = list.filter(s => s.status === "available").length;
  $("statFast").textContent = list.filter(s => s.power >= 50).length;
  $("statFav").textContent = favourites.length;
}

// Sidebar navigation
document.querySelectorAll(".nav").forEach(button => button.addEventListener("click", () => {
  currentTab = button.dataset.tab;
  document.querySelectorAll(".nav").forEach(b => b.classList.toggle("active", b === button));
  document.querySelectorAll(".tab").forEach(t => t.hidden = t.dataset.tab !== currentTab);
  $("sidebar").classList.remove("open");
  refresh();
}));
$("menu").addEventListener("click", () => $("sidebar").classList.toggle("open"));

// Search and filters
$("search").addEventListener("input", refresh);
document.querySelectorAll(".filters input").forEach(i => i.addEventListener("change", refresh));

$("reset").addEventListener("click", () => {
  document.querySelectorAll(".filters input").forEach(i => i.checked = false);
  $("search").value = "";
  maxKm = null;
  $("rangeResult").textContent = "";
  refresh();
});

// Buttons inside the station list
$("list").addEventListener("click", e => {
  const button = e.target.closest("button");
  if (!button) return;
  if (button.dataset.fav) {
    const id = Number(button.dataset.fav);
    favourites = favourites.includes(id) ? favourites.filter(x => x !== id) : [...favourites, id];
    try { localStorage.setItem("cf-favourites", JSON.stringify(favourites)); } catch (err) {}
    refresh();
  } else {
    const marker = markers[button.dataset.show];
    map.setView(marker.getLatLng(), 14);
    marker.openPopup();
    $("map").scrollIntoView?.({ behavior: "smooth", block: "nearest" });
  }
});

$("locate").addEventListener("click", () => {
  $("status").textContent = "Finding your location...";
  detectLocation(() => {
    $("status").textContent = "Distances are from your location.";
    showUser();
    refresh();
  }, () => $("status").textContent = "Location unavailable. Distances are from the last known point (Chengalpattu by default).");
});

$("rangeForm").addEventListener("submit", e => {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(e.target));
  const range = calculateRange(+v.capacity, +v.percent, +v.efficiency);
  maxKm = range * 0.7; // margin because roads are longer than straight lines
  refresh();
  $("rangeResult").textContent = `Estimated range: ${range.toFixed(0)} km. Showing stations within ${maxKm.toFixed(0)} km straight-line (30% safety margin).`;
});

$("costForm").addEventListener("submit", e => {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(e.target));
  const result = calculateCost(+v.capacity, +v.current, +v.target, +v.price);
  $("costResult").textContent = result
    ? `${result.energy.toFixed(1)} kWh, about ₹${result.cost.toFixed(2)} (excluding charging losses and fees).`
    : "Target must be higher than the current battery level.";
});

refresh();
