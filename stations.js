// DEMO DATA: every station, price and status here is fictional. Coordinates are approximate.
// Columns: name, area, latitude, longitude, connectors, kW, ₹ per kWh, status
let stations = [
  ["Demo GreenVolt Hub", "Chengalpattu", 12.6934, 79.9756, ["CCS2", "Type 2"], 60, 21, "available"],
  ["Demo Highway Charge", "Paranur", 12.7236, 79.9897, ["CCS2", "CHAdeMO"], 120, 24, "occupied"],
  ["Demo EcoPlug", "Mahindra City", 12.7379, 80.0060, ["Type 2"], 22, 17, "available"],
  ["Demo ChargePoint South", "Singaperumal Koil", 12.7597, 80.0035, ["CCS2"], 50, 20, "offline"],
  ["Demo Volt Stop", "Maraimalai Nagar", 12.7930, 80.0250, ["CCS2", "Type 2"], 30, 19, "available"],
  ["Demo PowerBay", "Guduvanchery", 12.8450, 80.0600, ["Type 2"], 7.4, 15, "occupied"],
  ["Demo Metro Charge", "Tambaram, Chennai", 12.9249, 80.1000, ["CCS2", "CHAdeMO"], 60, 22, "available"],
  ["Demo City Supercharge", "Guindy, Chennai", 13.0067, 80.2206, ["CCS2", "Type 2"], 150, 25, "available"],
  ["Demo OMR EV Point", "Sholinganallur, Chennai", 12.9010, 80.2279, ["CHAdeMO", "Type 2"], 50, 23, "occupied"],
  ["Demo Coast Charger", "Mamallapuram", 12.6208, 80.1945, ["Type 2"], 22, 18, "offline"]
].map(([name, area, lat, lng, connectors, power, price, status], i) =>
  ({ id: i + 1, name, address: area + " (demo address)", lat, lng, connectors, power, price, status }));

/* FUTURE USE (not called yet): get an API key from openchargemap.org, then
   stations = await loadFromOpenChargeMap(12.692, 79.975, "YOUR_KEY"); refresh(); */
async function loadFromOpenChargeMap(lat, lng, key) {
  const url = `https://api.openchargemap.io/v3/poi/?latitude=${lat}&longitude=${lng}&distance=50&distanceunit=KM&maxresults=50&key=${encodeURIComponent(key)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("OpenChargeMap request failed");
  return (await response.json()).map(p => {
    const plugs = p.Connections || [];
    const titles = plugs.map(c => c.ConnectionType?.Title || "").join(" ");
    return {
      id: p.ID,
      name: p.AddressInfo.Title,
      address: p.AddressInfo.AddressLine1 || "",
      lat: p.AddressInfo.Latitude,
      lng: p.AddressInfo.Longitude,
      connectors: [["CCS", "CCS2"], ["Type 2", "Type 2"], ["CHAdeMO", "CHAdeMO"]]
        .filter(([word]) => titles.includes(word)).map(([, label]) => label),
      power: Math.max(0, ...plugs.map(c => c.PowerKW || 0)),
      price: null,           // price is free text in this API
      status: p.StatusType?.IsOperational === false ? "offline" : "unknown"
    };
  });
}
