export type AQICategory = 'Good' | 'Moderate' | 'Poor' | 'Very Poor' | 'Severe';
export type RouteType = 'healthiest' | 'fastest' | 'balanced';
export type TravelMode = 'walking' | 'cycling' | 'driving';

export interface AQIPoint {
  latitude: number;
  longitude: number;
  aqi: number;
  pm25: number;
  pm10: number;
  timestamp: Date;
  source: 'CPCB' | 'SAFAR' | 'IQAir' | 'OpenAQ';
  category: AQICategory;
  name?: string;
}

export interface RouteSegment {
  start: [number, number];
  end: [number, number];
  distance: number;
  aqi: number;
  duration: number;
  streetName?: string;
}

export interface Route {
  id: string;
  type: RouteType;
  coordinates: [number, number][];
  distance: number;
  duration: number;
  avgAQI: number;
  healthScore: number;
  segments: RouteSegment[];
  totalPM25Exposure: number;
  healthCost: number;
}

export interface Location {
  name: string;
  lat: number;
  lng: number;
}

export interface UserProfile {
  ageGroup: 'child' | 'adult' | 'senior';
  hasAsthma: boolean;
  hasCOPD: boolean;
  hasCardiovascular: boolean;
  sensitivityLevel: 'low' | 'medium' | 'high';
  preferredRouteType: RouteType;
  aqiThreshold: number;
}

export interface HotspotData {
  name: string;
  lat: number;
  lng: number;
  aqi: number;
  pm25: number;
  pm10: number;
  category: AQICategory;
}

export interface AQIPrediction {
  hour: number;
  aqi: number;
  category: AQICategory;
}
