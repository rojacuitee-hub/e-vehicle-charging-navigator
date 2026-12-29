const service = require('../services/overpassService');
const config = require('../config/config');

const inRange = (value, min, max) => value !== '' && Number(value) >= min && Number(value) <= max;
const fail = (res, err) => {
  console.error(err);
  res.status(502).json({ error: 'The station service did not respond. Wait a minute and try again.' });
};

exports.nearby = async (req, res) => {
  const { lat, lng, radius = '10' } = req.query;
  if (!inRange(lat, -90, 90) || !inRange(lng, -180, 180)) return res.status(400).json({ error: 'Invalid latitude or longitude.' });
  if (!inRange(radius, 1, config.maxRadiusKm)) return res.status(400).json({ error: `Radius must be 1 to ${config.maxRadiusKm} km.` });
  try {
    const stations = await service.findNearby(Number(lat), Number(lng), Number(radius));
    res.json({ count: stations.length, stations });
  } catch (err) { fail(res, err); }
};

exports.byId = async (req, res) => {
  const match = /^(node|way|relation)-(\d+)$/.exec(req.params.id);
  if (!match) return res.status(400).json({ error: 'Invalid station id.' });
  try {
    const station = await service.findById(match[1], match[2]);
    if (!station) return res.status(404).json({ error: 'Station not found.' });
    res.json({ station });
  } catch (err) { fail(res, err); }
};
