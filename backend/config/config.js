module.exports = {
  port: process.env.PORT || 3000,
  overpassUrl: process.env.OVERPASS_URL || 'https://overpass-api.de/api/interpreter',
  userAgent: 'ChargeFinder-college-project/1.0',
  timeoutMs: 30000,
  maxRadiusKm: 50
};
