import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell, ReferenceLine
} from 'recharts';
import { HOTSPOTS, AQI_COLORS, getAQICategory } from '../../utils/constants';

const hourlyData = Array.from({ length: 24 }, (_, i) => {
  const patterns = [
    75, 70, 68, 65, 68, 72, 85, 110, 125, 115, 105, 95,
    90, 88, 92, 98, 110, 120, 130, 125, 115, 105, 95, 80,
  ];
  const baseAQI = 190;
  return {
    hour: `${i}:00`,
    aqi: Math.round(baseAQI * patterns[i] / 100),
    display: i % 3 === 0 ? `${i}:00` : '',
  };
});

const hotspotData = HOTSPOTS.map(h => ({
  name: h.name.split(' ')[0],
  aqi: h.aqi,
  pm25: h.pm25,
  category: h.category,
})).sort((a, b) => b.aqi - a.aqi);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const aqi = payload[0].value;
    const category = getAQICategory(aqi);
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-3 shadow-lg">
        <p className="text-xs text-gray-500 mb-1">{label}</p>
        <p className="font-bold text-gray-800">AQI: {aqi}</p>
        <p className="text-xs" style={{ color: AQI_COLORS[category] }}>{category}</p>
      </div>
    );
  }
  return null;
};

interface AQIChartProps {
  onClose?: () => void;
}

export const AQIChart: React.FC<AQIChartProps> = () => {
  return (
    <div className="space-y-6">
      {/* Hourly trend */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-800 mb-1">24-Hour AQI Trend</h3>
        <p className="text-xs text-gray-500 mb-4">Typical daily pattern for Lucknow</p>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={hourlyData}>
            <defs>
              <linearGradient id="aqiGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4ECDC4" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#4ECDC4" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="display" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} domain={[0, 200]} />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={50} stroke="#4CAF50" strokeDasharray="3 3" label={{ value: 'Good', position: 'right', fontSize: 10, fill: '#4CAF50' }} />
            <ReferenceLine y={100} stroke="#FF9800" strokeDasharray="3 3" label={{ value: 'Moderate', position: 'right', fontSize: 10, fill: '#FF9800' }} />
            <Area
              type="monotone"
              dataKey="aqi"
              stroke="#4ECDC4"
              strokeWidth={2}
              fill="url(#aqiGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Hotspot Rankings */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-800 mb-1">Pollution Hotspot Rankings</h3>
        <p className="text-xs text-gray-500 mb-4">Current AQI levels across Lucknow</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={hotspotData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis type="number" domain={[0, 300]} tick={{ fontSize: 11 }} />
            <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={75} />
            <Tooltip
              formatter={(v: number | undefined) => [v ?? 0, 'AQI']}
              contentStyle={{ borderRadius: 8, fontSize: 12 }}
            />
            <Bar dataKey="aqi" radius={[0, 6, 6, 0]}>
              {hotspotData.map((entry, i) => (
                <Cell key={i} fill={AQI_COLORS[entry.category]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Monthly comparison */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-800 mb-1">Monthly AQI Comparison</h3>
        <p className="text-xs text-gray-500 mb-4">Average AQI per month (2024-25)</p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={[
            { month: 'Oct', aqi: 148 },
            { month: 'Nov', aqi: 215 },
            { month: 'Dec', aqi: 268 },
            { month: 'Jan', aqi: 245 },
            { month: 'Feb', aqi: 195 },
            { month: 'Mar', aqi: 162 },
            { month: 'Apr', aqi: 138 },
            { month: 'May', aqi: 125 },
          ]}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              formatter={(v: number | undefined) => [v ?? 0, 'Avg AQI']}
              contentStyle={{ borderRadius: 8, fontSize: 12 }}
            />
            <Bar dataKey="aqi" radius={[6, 6, 0, 0]}>
              {[148, 215, 268, 245, 195, 162, 138, 125].map((aqi, i) => (
                <Cell key={i} fill={AQI_COLORS[getAQICategory(aqi)]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
