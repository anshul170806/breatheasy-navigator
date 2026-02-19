import { useState, useEffect, useCallback } from 'react';
import { Wind, BarChart2, User, Info, X, AlertTriangle, ChevronRight, MapPin } from 'lucide-react';
import { MapContainerComponent } from './components/Map/MapContainer';
import { RouteForm } from './components/Search/RouteForm';
import { AQIMonitor } from './components/AQI/AQIMonitor';
import { RouteComparison } from './components/RoutePanel/RouteComparison';
import { AQIChart } from './components/Dashboard/AQIChart';
import { ProfileSettings } from './components/UserProfile/ProfileSettings';
import { calculateRoutes } from './services/routing';
import { getCurrentAQI } from './services/aqi';
import { LUCKNOW_CENTER, HEALTH_RECOMMENDATIONS, getAQICategory } from './utils/constants';
import type { Route, AQIPoint, Location, TravelMode, UserProfile } from './types';

const DEFAULT_PROFILE: UserProfile = {
  ageGroup: 'adult',
  hasAsthma: false,
  hasCOPD: false,
  hasCardiovascular: false,
  sensitivityLevel: 'medium',
  preferredRouteType: 'healthiest',
  aqiThreshold: 150,
};

type SidePanel = 'dashboard' | 'profile' | null;

export function App() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<string>('healthiest');
  const [aqiData, setAqiData] = useState<AQIPoint | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [sidePanel, setSidePanel] = useState<SidePanel>(null);
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [routeComparisonExpanded, setRouteComparisonExpanded] = useState(true);
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [travelMode, setTravelMode] = useState<TravelMode>('walking');

  // Load AQI for Lucknow center
  const fetchAQI = useCallback(() => {
    const data = getCurrentAQI(LUCKNOW_CENTER[0], LUCKNOW_CENTER[1]);
    setAqiData(data);
  }, []);

  useEffect(() => {
    fetchAQI();
    const interval = setInterval(fetchAQI, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchAQI]);

  // Load profile from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('breatheasy-profile');
    if (saved) {
      try { setUserProfile(JSON.parse(saved)); } catch (_e) {}
    }
  }, []);

  const handleCalculateRoutes = useCallback(
    (start: Location, end: Location, mode: TravelMode) => {
      setIsCalculating(true);
      setTravelMode(mode);
      setTimeout(() => {
        const calculated = calculateRoutes(
          [start.lat, start.lng],
          [end.lat, end.lng],
          mode
        );
        setRoutes(calculated);
        setSelectedRoute(userProfile.preferredRouteType);
        setRouteComparisonExpanded(true);
        setIsCalculating(false);
      }, 800);
    },
    [userProfile.preferredRouteType]
  );

  const handleSaveProfile = (profile: UserProfile) => {
    setUserProfile(profile);
    localStorage.setItem('breatheasy-profile', JSON.stringify(profile));
  };

  const toggleSidePanel = (panel: SidePanel) => {
    setSidePanel(prev => prev === panel ? null : panel);
  };

  const aqiCategory = aqiData ? getAQICategory(aqiData.aqi) : null;
  const showAlert = aqiData && aqiData.aqi > userProfile.aqiThreshold && !alertDismissed;

  return (
    <div className="flex flex-col h-screen bg-[#F7F9FB] font-sans overflow-hidden">
      {/* ── Header ── */}
      <header className="flex-shrink-0 bg-white border-b border-gray-200 shadow-sm z-40">
        <div className="flex items-center justify-between px-4 py-2.5">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-md">
              <Wind className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-800 text-base leading-tight">BreathEasy</h1>
              <p className="text-[10px] text-teal-600 font-medium leading-tight uppercase tracking-wide">Navigator · Lucknow</p>
            </div>
          </div>

          {/* Center Info */}
          {aqiData && (
            <div className="hidden md:flex items-center gap-2 px-4 py-1.5 rounded-xl bg-gray-50 border border-gray-200">
              <MapPin className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-xs text-gray-500">Lucknow, UP</span>
              <span className="text-gray-300">·</span>
              <span
                className="text-xs font-bold"
                style={{ color: aqiData ? (
                  aqiCategory === 'Good' ? '#4CAF50' :
                  aqiCategory === 'Moderate' ? '#FF9800' :
                  aqiCategory === 'Poor' ? '#FF9800' : '#F44336'
                ) : '#666' }}
              >
                AQI {aqiData.aqi} · {aqiCategory}
              </span>
            </div>
          )}

          {/* Nav Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleSidePanel('dashboard')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                sidePanel === 'dashboard'
                  ? 'bg-teal-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <BarChart2 className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
            <button
              onClick={() => toggleSidePanel('profile')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                sidePanel === 'profile'
                  ? 'bg-teal-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Profile</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── Alert Banner ── */}
      {showAlert && (
        <div className="flex-shrink-0 flex items-center justify-between px-4 py-2.5 bg-red-50 border-b border-red-200 z-30">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <span className="text-sm text-red-700 font-medium">
              AQI Alert: {aqiData?.aqi} exceeds your threshold of {userProfile.aqiThreshold} —{' '}
              {aqiCategory && HEALTH_RECOMMENDATIONS[aqiCategory]}
            </span>
          </div>
          <button onClick={() => setAlertDismissed(true)} className="text-red-400 hover:text-red-600 ml-3">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── Main Content ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* ── Left Control Panel ── */}
        <div className="flex-shrink-0 w-80 bg-white border-r border-gray-200 flex flex-col overflow-y-auto z-20 shadow-sm">
          <div className="p-4 space-y-4">
            <RouteForm onCalculate={handleCalculateRoutes} isLoading={isCalculating} />

            {/* Info Tips */}
            {routes.length === 0 && (
              <div className="rounded-xl bg-teal-50 border border-teal-100 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Info className="w-4 h-4 text-teal-600" />
                  <span className="text-sm font-semibold text-teal-700">How it works</span>
                </div>
                <ul className="space-y-1.5">
                  {[
                    '🌿 Healthiest: Min. pollution exposure',
                    '⚡ Fastest: Shortest travel time',
                    '⚖️ Balanced: Best of both worlds',
                  ].map(tip => (
                    <li key={tip} className="flex items-center gap-2 text-xs text-teal-700">
                      <ChevronRight className="w-3 h-3 flex-shrink-0" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Route Summary for selected */}
            {routes.length > 0 && (() => {
              const sel = routes.find(r => r.id === selectedRoute);
              if (!sel) return null;
              const tMode = travelMode;
              const speedLabel = tMode === 'cycling' ? 'cycling' : tMode === 'driving' ? 'driving' : 'walking';
              return (
                <div className="rounded-xl bg-gradient-to-br from-teal-50 to-cyan-50 border border-teal-100 p-4">
                  <p className="text-xs font-semibold text-teal-600 uppercase tracking-wide mb-3">
                    Selected Route Summary
                  </p>
                  <div className="space-y-2">
                    {[
                      { label: 'Route Type', value: sel.type.charAt(0).toUpperCase() + sel.type.slice(1) },
                      { label: 'Distance', value: `${sel.distance} km` },
                      { label: 'Est. Time', value: `${sel.duration} min (${speedLabel})` },
                      { label: 'Health Score', value: `${sel.healthScore}/100` },
                      { label: 'Avg AQI', value: `${sel.avgAQI}` },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex justify-between items-center">
                        <span className="text-xs text-gray-500">{label}</span>
                        <span className="text-xs font-semibold text-gray-700">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* ── Map Area ── */}
        <div className="relative flex-1 flex flex-col overflow-hidden">
          <div className="relative flex-1 overflow-hidden">
            {/* Map */}
            <MapContainerComponent
              routes={routes}
              selectedRoute={selectedRoute}
              startAQI={aqiData}
            />

            {/* AQI Widget - top right */}
            <div className="absolute top-4 right-4 z-[1000]">
              <AQIMonitor aqiData={aqiData} onRefresh={fetchAQI} />
            </div>
          </div>

          {/* ── Route Comparison Panel (bottom) ── */}
          {routes.length > 0 && (
            <div className="flex-shrink-0 z-20">
              <RouteComparison
                routes={routes}
                selectedRoute={selectedRoute}
                onSelectRoute={setSelectedRoute}
                isExpanded={routeComparisonExpanded}
                onToggle={() => setRouteComparisonExpanded(p => !p)}
              />
            </div>
          )}
        </div>

        {/* ── Right Side Panel ── */}
        {sidePanel && (
          <div className="flex-shrink-0 w-96 bg-white border-l border-gray-200 overflow-y-auto z-20 shadow-lg">
            <div className="p-4">
              {sidePanel === 'dashboard' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <BarChart2 className="w-5 h-5 text-teal-500" />
                      <h2 className="font-bold text-gray-800">AQI Dashboard</h2>
                    </div>
                    <button
                      onClick={() => setSidePanel(null)}
                      className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <X className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                  <AQIChart />
                </div>
              )}

              {sidePanel === 'profile' && (
                <ProfileSettings
                  profile={userProfile}
                  onSave={handleSaveProfile}
                  onClose={() => setSidePanel(null)}
                />
              )}
            </div>
          </div>
        )}
      </div>

      {/* Overlay for modal panels on mobile */}
      {sidePanel && (
        <div
          className="fixed inset-0 bg-black/20 z-10 lg:hidden"
          onClick={() => setSidePanel(null)}
        />
      )}
    </div>
  );
}
