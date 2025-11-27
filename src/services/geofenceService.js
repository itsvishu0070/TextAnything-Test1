import { createRequire } from "module";
const require = createRequire(import.meta.url);
const zones = require("../config/zones.json");

function isPointInPolygon(point, polygon) {
  let inside = false;
  const { lat: x, lng: y } = point;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lat,
      yi = polygon[i].lng;
    const xj = polygon[j].lat,
      yj = polygon[j].lng;

    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;

    if (intersect) inside = !inside;
  }
  return inside;
}

export function determineZone(lat, lng) {
  for (const [zoneName, polygon] of Object.entries(zones)) {
    if (isPointInPolygon({ lat, lng }, polygon)) {
      return zoneName;
    }
  }
  return null;
}
