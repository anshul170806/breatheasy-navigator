import type { HotspotData, Location, AQICategory } from '../types';

export const LUCKNOW_CENTER: [number, number] = [26.8467, 80.9462];

export const HOTSPOTS: HotspotData[] = [
  { name: 'Charbagh', lat: 26.8404, lng: 80.9167, aqi: 280, pm25: 120, pm10: 195, category: 'Very Poor' },
  { name: 'Polytechnic Chauraha', lat: 26.8743, lng: 80.9285, aqi: 260, pm25: 110, pm10: 180, category: 'Very Poor' },
  { name: 'Alambagh', lat: 26.7971, lng: 80.9018, aqi: 240, pm25: 95, pm10: 165, category: 'Poor' },
  { name: 'Gomti Nagar', lat: 26.8434, lng: 81.0008, aqi: 180, pm25: 70, pm10: 120, category: 'Poor' },
  { name: 'Janeshwar Mishra Park', lat: 26.8626, lng: 80.9980, aqi: 120, pm25: 45, pm10: 80, category: 'Poor' },
  { name: 'Hazratganj', lat: 26.8540, lng: 80.9454, aqi: 165, pm25: 62, pm10: 110, category: 'Poor' },
  { name: 'Aminabad', lat: 26.8469, lng: 80.9340, aqi: 220, pm25: 88, pm10: 150, category: 'Poor' },
  { name: 'Chinhat', lat: 26.8701, lng: 81.0546, aqi: 145, pm25: 55, pm10: 95, category: 'Poor' },
  { name: 'Indira Nagar', lat: 26.8767, lng: 80.9960, aqi: 160, pm25: 60, pm10: 105, category: 'Poor' },
  { name: 'Amausi', lat: 26.7640, lng: 80.8857, aqi: 195, pm25: 78, pm10: 135, category: 'Poor' },
];

export const LUCKNOW_LOCATIONS: Location[] = [
  { name: 'Charbagh Railway Station', lat: 26.8404, lng: 80.9167 },
  { name: 'Hazratganj', lat: 26.8540, lng: 80.9454 },
  { name: 'Gomti Nagar', lat: 26.8434, lng: 81.0008 },
  { name: 'Alambagh', lat: 26.7971, lng: 80.9018 },
  { name: 'Aminabad', lat: 26.8469, lng: 80.9340 },
  { name: 'Indira Nagar', lat: 26.8767, lng: 80.9960 },
  { name: 'Janeshwar Mishra Park', lat: 26.8626, lng: 80.9980 },
  { name: 'Polytechnic Chauraha', lat: 26.8743, lng: 80.9285 },
  { name: 'Lucknow University', lat: 26.8613, lng: 80.9303 },
  { name: 'Bal Vidya Mandir', lat: 26.8520, lng: 80.9395 },
  { name: 'Husainabad', lat: 26.8726, lng: 80.9126 },
  { name: 'Amausi Airport', lat: 26.7640, lng: 80.8857 },
  { name: 'Chinhat', lat: 26.8701, lng: 81.0546 },
  { name: 'Telibagh', lat: 26.7883, lng: 80.9460 },
  { name: 'Mahanagar', lat: 26.8700, lng: 80.9640 },
  { name: 'Vikas Nagar', lat: 26.8900, lng: 80.9800 },
  { name: 'Rajajipuram', lat: 26.8370, lng: 80.8980 },
  { name: 'Kalyanpur', lat: 26.8820, lng: 80.9100 },
  { name: 'Sitapur Road', lat: 26.9050, lng: 80.9350 },
  { name: 'Faizabad Road', lat: 26.8800, lng: 81.0300 },
];

export const AQI_COLORS: Record<string, string> = {
  Good: '#4CAF50',
  Moderate: '#FFEB3B',
  Poor: '#FF9800',
  'Very Poor': '#F44336',
  Severe: '#7B1FA2',
};

export const AQI_BG_COLORS: Record<string, string> = {
  Good: 'bg-green-500',
  Moderate: 'bg-yellow-400',
  Poor: 'bg-orange-500',
  'Very Poor': 'bg-red-500',
  Severe: 'bg-purple-800',
};

export const AQI_TEXT_COLORS: Record<string, string> = {
  Good: 'text-green-700',
  Moderate: 'text-yellow-700',
  Poor: 'text-orange-700',
  'Very Poor': 'text-red-700',
  Severe: 'text-purple-900',
};

export const AQI_BORDER_COLORS: Record<string, string> = {
  Good: 'border-green-500',
  Moderate: 'border-yellow-400',
  Poor: 'border-orange-500',
  'Very Poor': 'border-red-500',
  Severe: 'border-purple-800',
};

export const ROUTE_COLORS: Record<string, string> = {
  healthiest: '#4ECDC4',
  fastest: '#FF6B6B',
  balanced: '#FFE66D',
};

export const HEALTH_RECOMMENDATIONS: Record<AQICategory, string> = {
  Good: 'Perfect for outdoor activities! Air quality is excellent.',
  Moderate: 'Sensitive individuals should limit prolonged outdoor exertion.',
  Poor: 'Reduce outdoor activities. Consider wearing a mask.',
  'Very Poor': 'Avoid outdoor activities. Use N95 mask if necessary.',
  Severe: 'Stay indoors. Use air purifiers. Hazardous conditions.',
};

export const getAQICategory = (aqi: number): AQICategory => {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 200) return 'Poor';
  if (aqi <= 300) return 'Very Poor';
  return 'Severe';
};

export const getAQIMultiplier = (aqi: number): number => {
  if (aqi < 50) return 1.0;
  if (aqi < 100) return 1.5;
  if (aqi < 200) return 3.0;
  if (aqi < 300) return 5.0;
  return 10.0;
};

export const getHealthScore = (avgAQI: number): number => {
  return Math.max(0, Math.min(100, 100 - avgAQI / 5));
};
