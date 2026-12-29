CF.filters = {
  apply(list) {
    const plug = $('plug').value, speed = Number($('speed').value), q = $('q').value.toLowerCase();
    return list.filter(s =>
      (!plug || s.connectors.includes(plug)) &&
      (!speed || s.powerKw >= speed) &&
      s.name.toLowerCase().includes(q));
  },
  init() {
    ['plug', 'speed', 'q'].forEach(id => $(id).oninput = () => CF.render(true));
    $('radius').onchange = () => { CF.favOnly = false; CF.load(); };
  }
};
