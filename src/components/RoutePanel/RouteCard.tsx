import React from 'react';
import { Clock, MapPin, Heart, Activity, Wind, CheckCircle } from 'lucide-react';
import type { Route } from '../../types';
import { ROUTE_COLORS, AQI_COLORS, getAQICategory } from '../../utils/constants';
import { AQIBadge } from '../AQI/AQIBadge';

interface RouteCardProps {
  route: Route;
  isSelected: boolean;
  onSelect: () => void;
  comparisonRoute?: Route;
}

const routeLabels: Record<string, string> = {
  healthiest: '🌿 Healthiest Route',
  fastest: '⚡ Fastest Route',
  balanced: '⚖️ Balanced Route',
};

const routeDescriptions: Record<string, string> = {
  healthiest: 'Minimizes pollution exposure',
  fastest: 'Shortest travel time',
  balanced: 'Optimal time & health trade-off',
};

export const RouteCard: React.FC<RouteCardProps> = ({
  route,
  isSelected,
  onSelect,
  comparisonRoute,
}) => {
  const color = ROUTE_COLORS[route.type];
  const aqiCategory = getAQICategory(route.avgAQI);

  const getHealthScoreColor = (score: number) => {
    if (score >= 70) return 'text-green-600';
    if (score >= 50) return 'text-yellow-600';
    if (score >= 30) return 'text-orange-600';
    return 'text-red-600';
  };

  const getDiff = (val: number, compareVal: number | undefined, lower = true) => {
    if (!compareVal || val === compareVal) return null;
    const diff = ((val - compareVal) / compareVal) * 100;
    const isGood = lower ? diff < 0 : diff > 0;
    return (
      <span className={`text-xs font-medium ${isGood ? 'text-green-600' : 'text-red-500'}`}>
        {diff > 0 ? '+' : ''}{diff.toFixed(0)}%
      </span>
    );
  };

  return (
    <div
      onClick={onSelect}
      className={`relative cursor-pointer rounded-xl border-2 transition-all duration-200 overflow-hidden ${
        isSelected
          ? 'shadow-lg scale-[1.02]'
          : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
      }`}
      style={{ borderColor: isSelected ? color : undefined }}
    >
      {/* Header */}
      <div
        className="px-4 py-3 flex items-center justify-between"
        style={{ backgroundColor: `${color}20` }}
      >
        <div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
            <span className="font-semibold text-gray-800 text-sm">{routeLabels[route.type]}</span>
            {isSelected && <CheckCircle className="w-4 h-4" style={{ color }} />}
          </div>
          <p className="text-xs text-gray-500 mt-0.5 ml-5">{routeDescriptions[route.type]}</p>
        </div>
        <AQIBadge aqi={route.avgAQI} category={aqiCategory} size="sm" showLabel={false} />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-px bg-gray-100 border-t border-gray-100">
        <div className="bg-white px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-gray-500 mb-1">
            <MapPin className="w-3.5 h-3.5" />
            <span className="text-xs">Distance</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-800">{route.distance} km</span>
            {comparisonRoute && getDiff(route.distance, comparisonRoute.distance)}
          </div>
        </div>

        <div className="bg-white px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-gray-500 mb-1">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-xs">Time</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-800">{route.duration} min</span>
            {comparisonRoute && getDiff(route.duration, comparisonRoute.duration)}
          </div>
        </div>

        <div className="bg-white px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-gray-500 mb-1">
            <Heart className="w-3.5 h-3.5" />
            <span className="text-xs">Health Score</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`font-bold ${getHealthScoreColor(route.healthScore)}`}>
              {route.healthScore}/100
            </span>
            {comparisonRoute && getDiff(route.healthScore, comparisonRoute.healthScore, false)}
          </div>
        </div>

        <div className="bg-white px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-gray-500 mb-1">
            <Wind className="w-3.5 h-3.5" />
            <span className="text-xs">Avg AQI</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="font-bold"
              style={{ color: AQI_COLORS[aqiCategory] }}
            >
              {route.avgAQI}
            </span>
            {comparisonRoute && getDiff(route.avgAQI, comparisonRoute.avgAQI)}
          </div>
        </div>
      </div>

      {/* PM2.5 Exposure */}
      <div className="bg-white px-4 py-2.5 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-gray-500">
            <Activity className="w-3.5 h-3.5" />
            <span className="text-xs">PM2.5 Exposure</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-700">
              {route.totalPM25Exposure.toLocaleString()} μg·min/m³
            </span>
            {comparisonRoute && getDiff(route.totalPM25Exposure, comparisonRoute.totalPM25Exposure)}
          </div>
        </div>

        {/* Health Score Bar */}
        <div className="mt-2">
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${route.healthScore}%`,
                backgroundColor: color,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
