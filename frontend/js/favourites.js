CF.favourites = (() => {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('cfFavs')) || {}; } catch (e) {}
  return {
    has: id => Boolean(saved[id]),
    all: () => Object.values(saved),
    toggle(station) {
      if (saved[station.id]) delete saved[station.id];
      else saved[station.id] = station;
      try { localStorage.setItem('cfFavs', JSON.stringify(saved)); } catch (e) {}
    }
  };
})();
