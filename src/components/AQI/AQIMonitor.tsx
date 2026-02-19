import React, { useState, useEffect } from 'react';
import { Wind, RefreshCw, TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp } from 'lucide-react';
import type { AQIPoint, AQIPrediction } from '../../types';
import { AQI_COLORS, HEALTH_RECOMMENDATIONS } from '../../utils/constants';
import { getAQIPredictions } from '../../services/aqi';

interface AQIMonitorProps {
  aqiData: AQIPoint | null;
  onRefresh: () => void;
}

export const AQIMonitor: React.FC<AQIMonitorProps> = ({ aqiData, onRefresh }) => {
  const [predictions, setPredictions] = useState<AQIPrediction[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    if (aqiData) {
      setPredictions(getAQIPredictions(aqiData.aqi));
      setLastUpdated(new Date());
    }
  }, [aqiData]);

  if (!aqiData) {
    return (
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl p-4 w-72">
        <div className="flex items-center gap-2 text-gray-500">
          <RefreshCw className="w-4 h-4 animate-spin" />
          <span className="text-sm">Loading AQI data...</span>
        </div>
      </div>
    );
  }

  const color = AQI_COLORS[aqiData.category];
  const formatTime = (hour: number) => {
    const h = hour % 12 || 12;
    return `${h}${hour < 12 ? 'AM' : 'PM'}`;
  };

  const getTrendIcon = (pred: AQIPrediction) => {
    const diff = pred.aqi - aqiData.aqi;
    if (diff > 10) return <TrendingUp className="w-3 h-3 text-red-500" />;
    if (diff < -10) return <TrendingDown className="w-3 h-3 text-green-500" />;
    return <Minus className="w-3 h-3 text-gray-400" />;
  };

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden w-72">
      {/* Header */}
      <div
        className="p-4 text-white"
        style={{ background: `linear-gradient(135deg, ${color}dd, ${color}99)` }}
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Wind className="w-4 h-4" />
              <span className="text-xs font-medium uppercase tracking-wider opacity-90">Live AQI</span>
            </div>
            <div className="text-4xl font-bold">{aqiData.aqi}</div>
            <div className="text-sm font-semibold opacity-95 mt-0.5">{aqiData.category}</div>
          </div>
          <button
            onClick={onRefresh}
            className="p-2 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* PM values */}
        <div className="flex gap-4 mt-3">
          <div>
            <span className="text-xs opacity-75">PM2.5</span>
            <div className="text-sm font-bold">{aqiData.pm25} μg/m³</div>
          </div>
          <div>
            <span className="text-xs opacity-75">PM10</span>
            <div className="text-sm font-bold">{aqiData.pm10} μg/m³</div>
          </div>
          <div>
            <span className="text-xs opacity-75">Source</span>
            <div className="text-sm font-bold">{aqiData.source}</div>
          </div>
        </div>
      </div>

      {/* Recommendation */}
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
        <p className="text-xs text-gray-600">{HEALTH_RECOMMENDATIONS[aqiData.category]}</p>
      </div>

      {/* Predictions toggle */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
      >
        <span>6-Hour Forecast</span>
        {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {expanded && (
        <div className="px-4 pb-3">
          <div className="grid grid-cols-3 gap-2">
            {predictions.map((pred) => (
              <div
                key={pred.hour}
                className="text-center p-2 rounded-lg bg-gray-50"
              >
                <div className="text-xs text-gray-500 mb-1">{formatTime(pred.hour)}</div>
                <div
                  className="text-sm font-bold"
                  style={{ color: AQI_COLORS[pred.category] }}
                >
                  {pred.aqi}
                </div>
                <div className="flex items-center justify-center mt-0.5">
                  {getTrendIcon(pred)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
        <p className="text-xs text-gray-400">
          Updated {lastUpdated.toLocaleTimeString()}
        </p>
      </div>
    </div>
  );
};
