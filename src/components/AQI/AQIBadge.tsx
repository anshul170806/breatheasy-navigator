import React from 'react';
import type { AQICategory } from '../../types';
import { AQI_COLORS } from '../../utils/constants';

interface AQIBadgeProps {
  aqi: number;
  category: AQICategory;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

const sizeClasses = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-sm px-3 py-1',
  lg: 'text-base px-4 py-1.5',
};

export const AQIBadge: React.FC<AQIBadgeProps> = ({ aqi, category, size = 'md', showLabel = true }) => {
  const color = AQI_COLORS[category];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold text-white ${sizeClasses[size]}`}
      style={{ backgroundColor: color }}
    >
      <span>{aqi}</span>
      {showLabel && <span className="opacity-90">· {category}</span>}
    </span>
  );
};
