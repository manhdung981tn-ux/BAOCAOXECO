import React, { useMemo } from 'react';
import { DailySchedule, DriverId } from '../types';

interface StatsProps {
  schedules: DailySchedule[];
  drivers: DriverId[];
}

export const Stats: React.FC<StatsProps> = ({ schedules, drivers }) => {
  const stats = useMemo(() => {
    const counts: Record<string, number> = {};
    drivers.forEach(d => counts[d] = 0);

    schedules.forEach(day => {
      // We count the 'nextSleeper' field as the person taking the "Sleeper Slot" (Head of TN)
      if (day.nextSleeper && day.nextSleeper !== 'N/A') {
        counts[day.nextSleeper] = (counts[day.nextSleeper] || 0) + 1;
      }
    });

    return Object.entries(counts)
      .sort(([, a], [, b]) => b - a) // Sort by count descending
      .map(([name, count]) => ({ name, count }));
  }, [schedules, drivers]);

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mt-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
        📊 Thống kê Lốt Ngủ (Đầu Thái Nguyên)
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map(({ name, count }) => (
          <div 
            key={name} 
            className={`flex items-center justify-between p-3 rounded-md border ${
              count > 0 ? 'bg-purple-50 border-purple-100' : 'bg-gray-50 border-gray-100'
            }`}
          >
            <span className="text-sm font-medium text-gray-700 truncate mr-2" title={name}>
              {name}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
               count > 0 ? 'bg-purple-200 text-purple-800' : 'bg-gray-200 text-gray-500'
            }`}>
              {count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};