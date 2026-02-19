import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import type { Route, AQIPoint } from '../../types';
import { LUCKNOW_CENTER, HOTSPOTS, AQI_COLORS, ROUTE_COLORS, getAQICategory } from '../../utils/constants';
import { interpolateAQI } from '../../services/aqi';

// Fix Leaflet default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface MapContainerProps {
  routes: Route[];
  selectedRoute: string;
  startAQI: AQIPoint | null;
  onMapClick?: (lat: number, lng: number) => void;
}

const createHotspotIcon = (aqi: number) => {
  const category = getAQICategory(aqi);
  const color = AQI_COLORS[category];
  return L.divIcon({
    className: '',
    html: `
      <div style="
        width:36px;height:36px;border-radius:50%;
        background:${color};
        border:3px solid white;
        box-shadow:0 2px 8px rgba(0,0,0,0.3);
        display:flex;align-items:center;justify-content:center;
        color:white;font-weight:bold;font-size:10px;
        font-family:sans-serif;
      ">${aqi}</div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
};

const createStartIcon = () =>
  L.divIcon({
    className: '',
    html: `
      <div style="
        width:32px;height:32px;border-radius:50%;
        background:#4ECDC4;
        border:3px solid white;
        box-shadow:0 2px 8px rgba(0,0,0,0.4);
        display:flex;align-items:center;justify-content:center;
        font-size:14px;
      ">🟢</div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });

const createEndIcon = () =>
  L.divIcon({
    className: '',
    html: `
      <div style="
        width:32px;height:32px;border-radius:50%;
        background:#FF6B6B;
        border:3px solid white;
        box-shadow:0 2px 8px rgba(0,0,0,0.4);
        display:flex;align-items:center;justify-content:center;
        font-size:14px;
      ">🔴</div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });

export const MapContainerComponent: React.FC<MapContainerProps> = ({
  routes,
  selectedRoute,
  startAQI: _startAQI,
  onMapClick,
}) => {
  const mapRef = useRef<L.Map | null>(null);
  const mapDivRef = useRef<HTMLDivElement>(null);
  const routeLayersRef = useRef<L.Polyline[]>([]);
  const markerLayersRef = useRef<L.CircleMarker[]>([]);
  const hotspotLayersRef = useRef<L.Marker[]>([]);
  const heatmapLayersRef = useRef<L.CircleMarker[]>([]);
  const [mapReady, setMapReady] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!mapDivRef.current || mapRef.current) return;

    const map = L.map(mapDivRef.current, {
      center: LUCKNOW_CENTER,
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '©OpenStreetMap, ©CARTO',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    if (onMapClick) {
      map.on('click', (e) => onMapClick(e.latlng.lat, e.latlng.lng));
    }

    mapRef.current = map;
    setMapReady(true);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Draw AQI heatmap
  useEffect(() => {
    if (!mapReady || !mapRef.current) return;
    const map = mapRef.current;

    // Clear old heatmap
    heatmapLayersRef.current.forEach(l => l.remove());
    heatmapLayersRef.current = [];

    // Generate grid
    const bounds = { minLat: 26.75, maxLat: 26.93, minLng: 80.86, maxLng: 81.07 };
    const step = 0.012;

    for (let lat = bounds.minLat; lat <= bounds.maxLat; lat += step) {
      for (let lng = bounds.minLng; lng <= bounds.maxLng; lng += step) {
        const aqi = interpolateAQI(lat, lng);
        const category = getAQICategory(aqi);
        const color = AQI_COLORS[category];

        const circle = L.circleMarker([lat, lng], {
          radius: 18,
          fillColor: color,
          fillOpacity: 0.22,
          color: color,
          weight: 0,
          opacity: 0,
        }).addTo(map);

        heatmapLayersRef.current.push(circle);
      }
    }
  }, [mapReady]);

  // Draw hotspot markers
  useEffect(() => {
    if (!mapReady || !mapRef.current) return;
    const map = mapRef.current;

    hotspotLayersRef.current.forEach(l => l.remove());
    hotspotLayersRef.current = [];

    HOTSPOTS.forEach((hotspot) => {
      const marker = L.marker([hotspot.lat, hotspot.lng], {
        icon: createHotspotIcon(hotspot.aqi),
      }).addTo(map);

      marker.bindPopup(`
        <div style="font-family:sans-serif;min-width:160px;">
          <div style="font-weight:bold;font-size:14px;margin-bottom:6px;">${hotspot.name}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:12px;">
            <span style="color:#666;">AQI</span>
            <span style="font-weight:bold;color:${AQI_COLORS[hotspot.category]};">${hotspot.aqi} · ${hotspot.category}</span>
            <span style="color:#666;">PM2.5</span>
            <span style="font-weight:bold;">${hotspot.pm25} μg/m³</span>
            <span style="color:#666;">PM10</span>
            <span style="font-weight:bold;">${hotspot.pm10} μg/m³</span>
          </div>
        </div>
      `, { maxWidth: 220 });

      hotspotLayersRef.current.push(marker);
    });
  }, [mapReady]);

  // Draw routes
  useEffect(() => {
    if (!mapReady || !mapRef.current) return;
    const map = mapRef.current;

    routeLayersRef.current.forEach(l => l.remove());
    markerLayersRef.current.forEach(l => l.remove());
    routeLayersRef.current = [];
    markerLayersRef.current = [];

    if (routes.length === 0) return;

    // Draw all routes, selected on top
    const sortedRoutes = [...routes].sort((a, b) =>
      a.id === selectedRoute ? 1 : b.id === selectedRoute ? -1 : 0
    );

    sortedRoutes.forEach((route) => {
      const isSelected = route.id === selectedRoute;
      const color = ROUTE_COLORS[route.type];

      const polyline = L.polyline(route.coordinates, {
        color,
        weight: isSelected ? 7 : 4,
        opacity: isSelected ? 1 : 0.45,
        dashArray: route.type === 'balanced' ? '8, 6' : undefined,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map);

      if (isSelected) {
        polyline.bindPopup(`
          <div style="font-family:sans-serif;min-width:160px;">
            <div style="font-weight:bold;font-size:13px;color:${color};margin-bottom:6px;">
              ${route.type === 'healthiest' ? '🌿 Healthiest' : route.type === 'fastest' ? '⚡ Fastest' : '⚖️ Balanced'} Route
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:3px;font-size:12px;">
              <span style="color:#666;">Distance</span><span style="font-weight:bold;">${route.distance} km</span>
              <span style="color:#666;">Time</span><span style="font-weight:bold;">${route.duration} min</span>
              <span style="color:#666;">Avg AQI</span><span style="font-weight:bold;">${route.avgAQI}</span>
              <span style="color:#666;">Health</span><span style="font-weight:bold;">${route.healthScore}/100</span>
            </div>
          </div>
        `);
      }

      routeLayersRef.current.push(polyline);
    });

    // Add start/end markers for selected route
    const sel = routes.find(r => r.id === selectedRoute) || routes[0];
    if (sel && sel.coordinates.length > 0) {
      const startPt = sel.coordinates[0];
      const endPt = sel.coordinates[sel.coordinates.length - 1];

      const sm = L.marker(startPt, { icon: createStartIcon(), zIndexOffset: 1000 }).addTo(map);
      const em = L.marker(endPt, { icon: createEndIcon(), zIndexOffset: 1000 }).addTo(map);

      markerLayersRef.current.push(sm as unknown as L.CircleMarker, em as unknown as L.CircleMarker);

      // Fit bounds
      const allCoords = sel.coordinates;
      if (allCoords.length > 0) {
        map.fitBounds(L.latLngBounds(allCoords), { padding: [60, 60] });
      }
    }
  }, [routes, selectedRoute, mapReady]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapDivRef} className="w-full h-full" />

      {/* AQI Legend */}
      <div className="absolute bottom-6 left-4 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg p-3 z-[1000]">
        <p className="text-xs font-semibold text-gray-700 mb-2">AQI Scale</p>
        {[
          { label: 'Good (0-50)', color: AQI_COLORS.Good },
          { label: 'Moderate (51-100)', color: AQI_COLORS.Moderate },
          { label: 'Poor (101-200)', color: AQI_COLORS.Poor },
          { label: 'Very Poor (201-300)', color: AQI_COLORS['Very Poor'] },
          { label: 'Severe (300+)', color: AQI_COLORS.Severe },
        ].map(({ label, color }) => (
          <div key={label} className="flex items-center gap-2 mb-1 last:mb-0">
            <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
            <span className="text-xs text-gray-600">{label}</span>
          </div>
        ))}
      </div>

      {/* Route legend */}
      {routes.length > 0 && (
        <div className="absolute bottom-6 left-44 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg p-3 z-[1000]">
          <p className="text-xs font-semibold text-gray-700 mb-2">Routes</p>
          {[
            { label: 'Healthiest', color: ROUTE_COLORS.healthiest },
            { label: 'Fastest', color: ROUTE_COLORS.fastest },
            { label: 'Balanced', color: ROUTE_COLORS.balanced },
          ].map(({ label, color }) => (
            <div key={label} className="flex items-center gap-2 mb-1 last:mb-0">
              <div className="w-6 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
              <span className="text-xs text-gray-600">{label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
