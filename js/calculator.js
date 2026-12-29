// Range (km) = usable energy (kWh) x efficiency (km per kWh)
function calculateRange(capacity, percent, efficiency) {
  return capacity * (percent / 100) * efficiency;
}

// Energy needed and its price. Charging losses are not included.
function calculateCost(capacity, current, target, price) {
  if (target <= current) return null;
  const energy = capacity * (target - current) / 100;
  return { energy, cost: energy * price };
}
