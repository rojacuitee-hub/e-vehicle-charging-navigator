CF.filters.init();
$('detect').onclick = () => CF.location.detect();
$('form').onsubmit = e => { e.preventDefault(); const q = $('place').value.trim(); if (q) CF.location.search(q); };

$('list').onclick = e => {
  const card = e.target.closest('article');
  if (!card || e.target.closest('a')) return;
  const id = card.dataset.id, act = e.target.closest('button')?.dataset.act;
  if (act === 'fav') { CF.favourites.toggle(CF.visible().find(s => s.id === id)); CF.render(); return; }
  CF.select(id);
  CF.map.focus(id);
  if (act === 'view') $('map').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
};

$('menu').onclick = () => $('menu').setAttribute('aria-expanded', $('links').classList.toggle('open'));
$('links').onclick = () => $('links').classList.remove('open');
$('navFav').onclick = () => { CF.favOnly = true; CF.render(true); };
$('navAll').onclick = () => { CF.favOnly = false; CF.render(true); };

function calculate() {
  const n = id => Math.max(0, Number($(id).value) || 0);
  const soc = Math.min(100, n('soc')), cap = n('cap');
  $('result').textContent = `About ${Math.round(cap * soc / 100 * n('eff'))} km of range. Charging to full costs about ₹${Math.round(cap * (100 - soc) / 100 * n('rate'))}.`;
}
$('calc').oninput = calculate;
calculate();
CF.render();
$('msg').textContent = 'Detect your location or search for a place to start.';
