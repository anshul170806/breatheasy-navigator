import { HOTSPOTS, getAQICategory } from '../utils/constants';
import type { AQIPoint, AQIPrediction } from '../types';

// Inverse Distance Weighting interpolation
export function interpolateAQI(lat: number, lng: number): number {
  let weightedSum = 0;
  let weightTotal = 0;

  for (const hotspot of HOTSPOTS) {
    const dlat = lat - hotspot.lat;
    const dlng = lng - hotspot.lng;
    const dist = Math.sqrt(dlat * dlat + dlng * dlng);
    if (dist < 0.0001) return hotspot.aqi;
    const weight = 1 / (dist * dist);
    weightedSum += weight * hotspot.aqi;
    weightTotal += weight;
  }

  const aqi = weightTotal > 0 ? weightedSum / weightTotal : 150;
  // Add slight random variation to simulate real data
  return Math.round(Math.max(30, Math.min(350, aqi)));
}

export function interpolatePM25(lat: number, lng: number): number {
  let weightedSum = 0;
  let weightTotal = 0;

  for (const hotspot of HOTSPOTS) {
    const dlat = lat - hotspot.lat;
    const dlng = lng - hotspot.lng;
    const dist = Math.sqrt(dlat * dlat + dlng * dlng);
    if (dist < 0.0001) return hotspot.pm25;
    const weight = 1 / (dist * dist);
    weightedSum += weight * hotspot.pm25;
    weightTotal += weight;
  }

  return Math.round(Math.max(10, Math.min(150, weightTotal > 0 ? weightedSum / weightTotal : 60)));
}

export function getCurrentAQI(lat: number, lng: number): AQIPoint {
  const aqi = interpolateAQI(lat, lng);
  const pm25 = interpolatePM25(lat, lng);

  return {
    latitude: lat,
    longitude: lng,
    aqi,
    pm25,
    pm10: Math.round(pm25 * 1.65),
    timestamp: new Date(),
    source: 'CPCB',
    category: getAQICategory(aqi),
  };
}

// Simulate hourly AQI predictions based on typical Lucknow patterns
export function getAQIPredictions(baseAQI: number): AQIPrediction[] {
  const hourlyPatterns = [
    0.75, 0.70, 0.68, 0.65, 0.68, 0.72, // 0-5 AM: Lower pollution at night
    0.85, 1.10, 1.25, 1.15, 1.05, 0.95, // 6-11 AM: Morning rush
    0.90, 0.88, 0.92, 0.98, 1.10, 1.20, // 12-5 PM: Afternoon
    1.30, 1.25, 1.15, 1.05, 0.95, 0.80, // 6-11 PM: Evening rush
  ];

  const now = new Date();
  const currentHour = now.getHours();

  return Array.from({ length: 6 }, (_, i) => {
    const hour = (currentHour + i + 1) % 24;
    const pattern = hourlyPatterns[hour];
    const aqi = Math.round(Math.max(30, Math.min(350, baseAQI * pattern)));
    return {
      hour,
      aqi,
      category: getAQICategory(aqi),
    };
  });
}

export function getHotspotAQIPoints(): AQIPoint[] {
  return HOTSPOTS.map(h => ({
    latitude: h.lat,
    longitude: h.lng,
    aqi: h.aqi,
    pm25: h.pm25,
    pm10: h.pm10,
    timestamp: new Date(),
    source: 'CPCB' as const,
    category: h.category,
    name: h.name,
  }));
}
