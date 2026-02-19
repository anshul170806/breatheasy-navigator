import React from 'react';
import { ChevronDown, ChevronUp, Route } from 'lucide-react';
import type { Route as RouteType } from '../../types';
import { RouteCard } from './RouteCard';

interface RouteComparisonProps {
  routes: RouteType[];
  selectedRoute: string;
  onSelectRoute: (id: string) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

export const RouteComparison: React.FC<RouteComparisonProps> = ({
  routes,
  selectedRoute,
  onSelectRoute,
  isExpanded,
  onToggle,
}) => {
  const fastestRoute = routes.find(r => r.type === 'fastest');

  return (
    <div className="bg-white rounded-t-2xl shadow-2xl border-t border-gray-200">
      {/* Toggle Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-5 py-3.5 border-b border-gray-100 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Route className="w-5 h-5 text-teal-500" />
          <span className="font-semibold text-gray-800">Route Comparison</span>
          <span className="text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full font-medium">
            {routes.length} options
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500 hidden sm:block">
            {isExpanded ? 'Collapse' : 'Expand'}
          </span>
          {isExpanded ? (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronUp className="w-5 h-5 text-gray-400" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {routes.map((route) => (
              <RouteCard
                key={route.id}
                route={route}
                isSelected={selectedRoute === route.id}
                onSelect={() => onSelectRoute(route.id)}
                comparisonRoute={fastestRoute}
              />
            ))}
          </div>

          <p className="text-xs text-gray-400 mt-3 text-center">
            * Differences shown relative to Fastest Route
          </p>
        </div>
      )}
    </div>
  );
};
