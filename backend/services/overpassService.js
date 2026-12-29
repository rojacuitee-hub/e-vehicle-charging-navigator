const config = require('../config/config');

async function query(q) {
  const res = await fetch(config.overpassUrl, {
    method: 'POST',
    headers: { 'User-Agent': config.userAgent },
    body: new URLSearchParams({ data: `[out:json][timeout:25];${q}out center;` }),
    signal: AbortSignal.timeout(config.timeoutMs)
  });
  if (!res.ok) throw new Error(`Overpass returned ${res.status}`);
  const data = await res.json();
  if (data.remark) throw new Error(data.remark);
  return data.elements.map(toStation);
}

function toStation(e) {
  const t = e.tags || {};
  const has = key => t[`socket:${key}`] && t[`socket:${key}`] !== 'no';
  const connectors = [];
  if (has('type2_combo')) connectors.push('CCS2');
  if (has('type2') || has('type2_cable')) connectors.push('Type 2');
  if (has('chademo')) connectors.push('CHAdeMO');
  const powers = Object.keys(t).filter(k => k.includes('output')).map(k => parseFloat(t[k]) || 0);
  return {
    id: `${e.type}-${e.id}`,
    name: t.name || t.operator || t.brand || 'Unnamed charging station',
    address: [t['addr:housenumber'], t['addr:street'], t['addr:suburb'], t['addr:city']].filter(Boolean).join(', ') || 'Address not listed',
    lat: e.lat ?? e.center.lat,
    lon: e.lon ?? e.center.lon,
    connectors,
    powerKw: Math.max(0, ...powers),
    price: t.charge || null,
    status: 'unknown'
  };
}

exports.findNearby = (lat, lng, km) => query(`nwr["amenity"="charging_station"](around:${km * 1000},${lat},${lng});`);
exports.findById = async (type, id) => (await query(`${type}(${id})["amenity"="charging_station"];`))[0];
