import React, { useState, useRef, useEffect } from 'react';
import { MapPin, Navigation, Search, X, Footprints, Bike, Car, ArrowRightLeft } from 'lucide-react';
import { LUCKNOW_LOCATIONS } from '../../utils/constants';
import type { Location, TravelMode } from '../../types';

interface RouteFormProps {
  onCalculate: (start: Location, end: Location, mode: TravelMode) => void;
  isLoading: boolean;
}

const modeIcons = {
  walking: Footprints,
  cycling: Bike,
  driving: Car,
};

const modeLabels = {
  walking: 'Walk',
  cycling: 'Cycle',
  driving: 'Drive',
};

export const RouteForm: React.FC<RouteFormProps> = ({ onCalculate, isLoading }) => {
  const [startQuery, setStartQuery] = useState('');
  const [endQuery, setEndQuery] = useState('');
  const [startLocation, setStartLocation] = useState<Location | null>(null);
  const [endLocation, setEndLocation] = useState<Location | null>(null);
  const [travelMode, setTravelMode] = useState<TravelMode>('walking');
  const [showStartSuggestions, setShowStartSuggestions] = useState(false);
  const [showEndSuggestions, setShowEndSuggestions] = useState(false);
  const startRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (startRef.current && !startRef.current.contains(e.target as Node)) {
        setShowStartSuggestions(false);
      }
      if (endRef.current && !endRef.current.contains(e.target as Node)) {
        setShowEndSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const filterLocations = (query: string) => {
    if (!query || query.length < 2) return LUCKNOW_LOCATIONS.slice(0, 6);
    return LUCKNOW_LOCATIONS.filter(l =>
      l.name.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 6);
  };

  const handleSwap = () => {
    setStartQuery(endQuery);
    setEndQuery(startQuery);
    const tmp = startLocation;
    setStartLocation(endLocation);
    setEndLocation(tmp);
  };

  const handleCalculate = () => {
    if (startLocation && endLocation) {
      onCalculate(startLocation, endLocation, travelMode);
    }
  };

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl p-4 space-y-3">
      <div className="flex items-center gap-2 mb-2">
        <Navigation className="w-5 h-5 text-teal-500" />
        <h2 className="font-bold text-gray-800">Plan Your Route</h2>
      </div>

      {/* Start Location */}
      <div className="relative" ref={startRef}>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
          <input
            type="text"
            value={startQuery}
            onChange={(e) => {
              setStartQuery(e.target.value);
              setShowStartSuggestions(true);
              if (!e.target.value) setStartLocation(null);
            }}
            onFocus={() => setShowStartSuggestions(true)}
            placeholder="Start location..."
            className="w-full pl-9 pr-8 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100"
          />
          {startQuery && (
            <button
              onClick={() => { setStartQuery(''); setStartLocation(null); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        {showStartSuggestions && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
            {filterLocations(startQuery).map((loc) => (
              <button
                key={loc.name}
                onClick={() => {
                  setStartLocation(loc);
                  setStartQuery(loc.name);
                  setShowStartSuggestions(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-left hover:bg-teal-50 transition-colors"
              >
                <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                <span className="text-gray-700">{loc.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Swap Button */}
      <div className="flex items-center">
        <div className="flex-1 h-px bg-gray-100" />
        <button
          onClick={handleSwap}
          className="mx-2 p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
        >
          <ArrowRightLeft className="w-3.5 h-3.5 text-gray-500" />
        </button>
        <div className="flex-1 h-px bg-gray-100" />
      </div>

      {/* End Location */}
      <div className="relative" ref={endRef}>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-500" />
          <input
            type="text"
            value={endQuery}
            onChange={(e) => {
              setEndQuery(e.target.value);
              setShowEndSuggestions(true);
              if (!e.target.value) setEndLocation(null);
            }}
            onFocus={() => setShowEndSuggestions(true)}
            placeholder="Destination..."
            className="w-full pl-9 pr-8 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100"
          />
          {endQuery && (
            <button
              onClick={() => { setEndQuery(''); setEndLocation(null); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        {showEndSuggestions && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
            {filterLocations(endQuery).map((loc) => (
              <button
                key={loc.name}
                onClick={() => {
                  setEndLocation(loc);
                  setEndQuery(loc.name);
                  setShowEndSuggestions(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-left hover:bg-teal-50 transition-colors"
              >
                <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                <span className="text-gray-700">{loc.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Travel Mode */}
      <div className="flex gap-2">
        {(Object.keys(modeIcons) as TravelMode[]).map((mode) => {
          const Icon = modeIcons[mode];
          return (
            <button
              key={mode}
              onClick={() => setTravelMode(mode)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium transition-all ${
                travelMode === mode
                  ? 'bg-teal-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {modeLabels[mode]}
            </button>
          );
        })}
      </div>

      {/* Calculate Button */}
      <button
        onClick={handleCalculate}
        disabled={!startLocation || !endLocation || isLoading}
        className="w-full py-3 rounded-xl font-semibold text-sm text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        style={{
          background: startLocation && endLocation
            ? 'linear-gradient(135deg, #4ECDC4, #44a08d)'
            : '#9CA3AF',
        }}
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Calculating Routes...
          </span>
        ) : (
          '🗺️ Find Healthiest Route'
        )}
      </button>
    </div>
  );
};
