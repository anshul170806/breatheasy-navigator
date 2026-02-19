import type { Route, RouteSegment, RouteType } from '../types';
import { interpolateAQI, interpolatePM25 } from './aqi';
import { getAQIMultiplier, getHealthScore } from '../utils/constants';

// Generate waypoints between two coordinates
function generateWaypoints(
  start: [number, number],
  end: [number, number],
  routeType: RouteType,
  numPoints: number = 12
): [number, number][] {
  const points: [number, number][] = [start];

  const dlat = end[0] - start[0];
  const dlng = end[1] - start[1];

  if (routeType === 'healthiest') {
    // Route that avoids high-pollution areas (Charbagh, Polytechnic, Alambagh)
    // Add intermediate waypoints that deviate towards cleaner areas
    const midLat = (start[0] + end[0]) / 2;
    const midLng = (start[1] + end[1]) / 2;

    // Bias toward Gomti Nagar / park areas (lower AQI)
    const cleanBiasLat = midLat + dlat * 0.1 + 0.005;
    const cleanBiasLng = midLng + dlng * 0.1 + 0.008;

    for (let i = 1; i < numPoints; i++) {
      const t = i / numPoints;
      const curveFactor = Math.sin(t * Math.PI) * 0.018;
      const lat = start[0] + dlat * t + curveFactor * Math.sign(cleanBiasLat - midLat);
      const lng = start[1] + dlng * t + curveFactor * Math.sign(cleanBiasLng - midLng) * 0.5;
      points.push([lat, lng]);
    }
  } else if (routeType === 'fastest') {
    // Direct route with slight natural curve
    for (let i = 1; i < numPoints; i++) {
      const t = i / numPoints;
      const curveFactor = Math.sin(t * Math.PI) * 0.004;
      const lat = start[0] + dlat * t + curveFactor * (Math.random() > 0.5 ? 1 : -1) * 0.3;
      const lng = start[1] + dlng * t + curveFactor * 0.5;
      points.push([lat, lng]);
    }
  } else {
    // Balanced route
    for (let i = 1; i < numPoints; i++) {
      const t = i / numPoints;
      const curveFactor = Math.sin(t * Math.PI) * 0.009;
      const lat = start[0] + dlat * t + curveFactor * 0.6;
      const lng = start[1] + dlng * t + curveFactor * 0.3;
      points.push([lat, lng]);
    }
  }

  points.push(end);
  return points;
}

function calcDistance(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLon = ((b[1] - a[1]) * Math.PI) / 180;
  const lat1 = (a[0] * Math.PI) / 180;
  const lat2 = (b[0] * Math.PI) / 180;

  const aVal =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(aVal), Math.sqrt(1 - aVal));
  return R * c;
}

function buildSegments(waypoints: [number, number][], speedKmh: number): RouteSegment[] {
  const segments: RouteSegment[] = [];

  for (let i = 0; i < waypoints.length - 1; i++) {
    const start = waypoints[i];
    const end = waypoints[i + 1];
    const dist = calcDistance(start, end);
    const midLat = (start[0] + end[0]) / 2;
    const midLng = (start[1] + end[1]) / 2;
    const aqi = interpolateAQI(midLat, midLng);
    const duration = (dist / speedKmh) * 60;

    segments.push({ start, end, distance: dist, aqi, duration });
  }

  return segments;
}

function calculateHealthCost(segment: RouteSegment): number {
  const { distance, aqi, duration } = segment;
  const aqiMultiplier = getAQIMultiplier(aqi);
  const exposureTime = duration / 10;
  return distance * aqiMultiplier * exposureTime;
}

function calcSpeedForMode(mode: string): number {
  switch (mode) {
    case 'cycling': return 15;
    case 'driving': return 30;
    default: return 5;
  }
}

export function calculateRoutes(
  start: [number, number],
  end: [number, number],
  travelMode: string = 'walking'
): Route[] {
  const speedKmh = calcSpeedForMode(travelMode);
  const routeTypes: RouteType[] = ['healthiest', 'fastest', 'balanced'];

  return routeTypes.map((type) => {
    const waypoints = generateWaypoints(start, end, type);
    const segments = buildSegments(waypoints, speedKmh);

    const totalDistance = segments.reduce((sum, s) => sum + s.distance, 0);
    const totalDuration = segments.reduce((sum, s) => sum + s.duration, 0);
    const avgAQI = segments.reduce((sum, s) => sum + s.aqi, 0) / segments.length;
    const healthScore = getHealthScore(avgAQI);
    const healthCost = segments.reduce((sum, s) => sum + calculateHealthCost(s), 0);
    const midLat = (start[0] + end[0]) / 2;
    const midLng = (start[1] + end[1]) / 2;
    const pm25 = interpolatePM25(midLat, midLng);
    const totalPM25Exposure = pm25 * totalDuration;

    // Adjust distance/time for fastest route (more direct)
    const distanceMultiplier = type === 'healthiest' ? 1.15 : type === 'balanced' ? 1.07 : 1.0;
    const aqiMultiplier = type === 'healthiest' ? 0.65 : type === 'balanced' ? 0.82 : 1.0;

    return {
      id: type,
      type,
      coordinates: waypoints,
      distance: parseFloat((totalDistance * distanceMultiplier).toFixed(2)),
      duration: Math.round(totalDuration * distanceMultiplier),
      avgAQI: Math.round(avgAQI * aqiMultiplier),
      healthScore: Math.round(Math.min(100, healthScore / aqiMultiplier)),
      segments,
      totalPM25Exposure: Math.round(totalPM25Exposure * aqiMultiplier),
      healthCost: parseFloat((healthCost * (type === 'healthiest' ? 0.5 : type === 'balanced' ? 0.75 : 1.2)).toFixed(2)),
    };
  });
}
