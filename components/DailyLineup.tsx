import React, { useRef, useEffect } from 'react';
import { DailySchedule, DriverId } from '../types';
import { format, parseISO } from 'date-fns';
import { vi } from 'date-fns/locale';
import { ArrowUp, ArrowDown, Star, MapPin, Bus } from 'lucide-react';

interface DailyLineupProps {
  schedules: DailySchedule[];
  onUpdateOrder: (dayIndex: number, newOrder: DriverId[]) => void;
}

export const DailyLineup: React.FC<DailyLineupProps> = ({ schedules, onUpdateOrder }) => {
  const todayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to today on mount
    if (todayRef.current) {
      todayRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  const moveDriver = (dayIndex: number, driverIndex: number, direction: 'up' | 'down') => {
    const day = schedules[dayIndex];
    const newOrder = [...day.tnDrivers];
    
    if (direction === 'up' && driverIndex > 0) {
      [newOrder[driverIndex], newOrder[driverIndex - 1]] = [newOrder[driverIndex - 1], newOrder[driverIndex]];
    } else if (direction === 'down' && driverIndex < newOrder.length - 1) {
      [newOrder[driverIndex], newOrder[driverIndex + 1]] = [newOrder[driverIndex + 1], newOrder[driverIndex]];
    }
    
    onUpdateOrder(dayIndex, newOrder);
  };

  const getTodayString = () => format(new Date(), 'yyyy-MM-dd');

  return (
    <div className="space-y-6">
      {schedules.map((day, dayIndex) => {
        const dateObj = parseISO(day.date);
        const isToday = day.date === getTodayString();
        const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;

        return (
          <div 
            key={day.date} 
            ref={isToday ? todayRef : null}
            className={`bg-white rounded-lg shadow-sm border ${isToday ? 'border-blue-400 ring-2 ring-blue-100' : 'border-gray-200'} overflow-hidden`}
          >
            {/* Header */}
            <div className={`px-4 py-3 border-b flex justify-between items-center ${isWeekend ? 'bg-orange-50' : 'bg-gray-50'}`}>
              <div className="flex items-center gap-3">
                <div className={`text-2xl font-bold ${isWeekend ? 'text-orange-600' : 'text-gray-700'}`}>
                  {format(dateObj, 'dd/MM')}
                </div>
                <div>
                  <div className={`text-sm font-medium uppercase ${isWeekend ? 'text-orange-800' : 'text-gray-500'}`}>
                    {format(dateObj, 'EEEE', { locale: vi })}
                  </div>
                  {isToday && <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-bold">Hôm nay</span>}
                </div>
              </div>
              <div className="text-xs text-gray-400">
                {day.tnDrivers.length} xe Thái Nguyên
              </div>
            </div>

            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Hanoi & Off */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Bus className="w-3 h-3" /> Hà Nội
                  </h4>
                  <div className="bg-blue-50 rounded-md p-3 space-y-2 border border-blue-100">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">HN 1</span>
                      <span className="font-semibold text-blue-900">{day.hn1}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">HN 2</span>
                      <span className="font-semibold text-blue-900">{day.hn2}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm border-t border-blue-200 pt-2 mt-2">
                      <span className="text-gray-600">HN 3 (Ngủ qua)</span>
                      <span className="font-semibold text-blue-900">{day.hn3}</span>
                    </div>
                  </div>
                </div>

                {(day.offDriver1 || day.offDriver2 || day.offDriver3 || day.offDriver4) && (
                  <div>
                     <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Nghỉ</h4>
                     <div className="flex flex-wrap gap-2">
                        {[day.offDriver1, day.offDriver2, day.offDriver3, day.offDriver4].filter(Boolean).map((d, i) => (
                          <span key={i} className="text-sm bg-gray-100 text-gray-600 px-2 py-1 rounded border border-gray-200">
                            {d}
                          </span>
                        ))}
                     </div>
                  </div>
                )}
              </div>

              {/* Right Column: Thai Nguyen Lineup (Sortable) */}
              <div>
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> Thái Nguyên (Sắp xếp Lốt)
                </h4>
                <div className="bg-white border border-gray-200 rounded-md divide-y divide-gray-100">
                  {day.tnDrivers.map((driver, index) => (
                    <div key={driver} className={`flex items-center p-2 group ${index === 0 ? 'bg-purple-50' : 'hover:bg-gray-50'}`}>
                      {/* Lốt Number */}
                      <div className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold mr-3 ${
                        index === 0 
                          ? 'bg-purple-100 text-purple-700 border border-purple-200' 
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                        {index + 1}
                      </div>

                      {/* Content */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${index === 0 ? 'text-purple-900' : 'text-gray-800'}`}>
                            {driver}
                          </span>
                          {index === 0 && <Star className="w-3 h-3 fill-purple-400 text-purple-500" />}
                        </div>
                        {day.shiftInfo?.[driver] && (
                          <div className="text-xs text-indigo-600 font-medium">{day.shiftInfo[driver]}</div>
                        )}
                      </div>

                      {/* Controls */}
                      <div className="flex flex-col gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => moveDriver(dayIndex, index, 'up')}
                          disabled={index === 0}
                          className="p-1 hover:bg-gray-200 rounded disabled:opacity-30 text-gray-500"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => moveDriver(dayIndex, index, 'down')}
                          disabled={index === day.tnDrivers.length - 1}
                          className="p-1 hover:bg-gray-200 rounded disabled:opacity-30 text-gray-500"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {day.tnDrivers.length === 0 && (
                    <div className="p-4 text-center text-sm text-red-500 italic">Thiếu xe chạy tuyến này</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};