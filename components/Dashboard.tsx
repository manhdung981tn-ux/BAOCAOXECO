import React from 'react';
import { DailySchedule, DriverId } from '../types';
import { PLACEHOLDER_RESERVE } from '../constants';
import { DriverSelect } from './DriverSelect';
import { format, parseISO } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Clock, Star } from 'lucide-react';

interface DashboardProps {
  schedules: DailySchedule[];
  drivers: DriverId[];
  onUpdateDay: (index: number, field: keyof DailySchedule, value: DriverId) => void;
  onOpenSchedule: (index: number) => void;
  fixedConfig: { hn1: string; hn2: string };
}

const THeader: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <th className={`px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200 bg-gray-50 ${className || ''}`}>
    {children}
  </th>
);

const TCell: React.FC<{ children: React.ReactNode; className?: string; isWarning?: boolean }> = ({ children, className, isWarning }) => (
  <td className={`px-4 py-2 whitespace-nowrap text-sm border-b border-gray-200 ${isWarning ? 'bg-red-50 text-red-700 font-semibold' : 'text-gray-700'} ${className || ''}`}>
    {children}
  </td>
);

// Helper to render driver with optional note/time
const DriverWithNote: React.FC<{ name: string; note?: string }> = ({ name, note }) => {
  if (name === 'Dự bị HN' || name === 'Thiếu xe') return <span>{name}</span>;
  return (
    <div className="flex flex-col">
      <span className="font-medium">{name}</span>
      {note && <span className="text-[11px] text-indigo-600 font-medium italic">{note}</span>}
    </div>
  );
};

export const Dashboard: React.FC<DashboardProps> = ({ schedules, drivers, onUpdateDay, onOpenSchedule, fixedConfig }) => {
  return (
    <div className="overflow-x-auto shadow-md sm:rounded-lg border border-gray-200 bg-white">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50 sticky top-0 z-10">
          <tr>
            <THeader className="sticky left-0 bg-gray-50 z-20 shadow-r">Ngày</THeader>
            <THeader className="text-center bg-orange-50 text-orange-800 border-l border-orange-100">Nghỉ 1</THeader>
            <THeader className="text-center bg-orange-50 text-orange-800">Nghỉ 2</THeader>
            <THeader className="text-center bg-orange-50 text-orange-800">Nghỉ 3</THeader>
            <THeader className="text-center bg-orange-50 text-orange-800 border-r border-orange-100">Nghỉ 4</THeader>
            <THeader className="bg-blue-50 text-blue-800">HN 1</THeader>
            <THeader className="bg-blue-50 text-blue-800">HN 2</THeader>
            <THeader className="bg-blue-50 text-blue-800 border-r border-blue-100">HN 3 (Ngủ hôm trước)</THeader>
            <THeader className="bg-green-50 text-green-800 text-center" >Thái Nguyên</THeader>
            <THeader className="bg-purple-50 text-purple-800 border-l border-purple-100">Ngủ tiếp theo (Chỉnh sửa được)</THeader>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {schedules.map((day, index) => {
            const dateObj = parseISO(day.date);
            const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;
            
            // Check availability of fixed drivers
            const offList = [day.offDriver1, day.offDriver2, day.offDriver3, day.offDriver4];
            
            const isFixedHn1Off = offList.includes(fixedConfig.hn1) || fixedConfig.hn1 === day.hn3;
            const isFixedHn2Off = offList.includes(fixedConfig.hn2) || fixedConfig.hn2 === day.hn3;

            return (
              <tr key={day.date} className={`hover:bg-gray-50 transition-colors ${isWeekend ? 'bg-slate-50' : ''}`}>
                <TCell className={`sticky left-0 z-10 font-medium ${isWeekend ? 'bg-slate-50 text-slate-900' : 'bg-white text-gray-900'} shadow-r group`}>
                   <div className="flex items-center justify-between gap-2">
                     <div>
                       {format(dateObj, 'dd/MM/yyyy', { locale: vi })}
                       <span className="block text-xs text-gray-400 font-normal">
                        {format(dateObj, 'EEEE', { locale: vi })}
                       </span>
                     </div>
                     <button 
                      onClick={() => onOpenSchedule(index)}
                      className="text-gray-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-all p-1"
                      title="Xếp giờ xe chạy / Xếp lốt"
                     >
                       <Clock className="w-4 h-4" />
                     </button>
                   </div>
                </TCell>
                
                {/* Inputs for OFF drivers */}
                <TCell className="text-center border-l border-gray-100">
                  <DriverSelect 
                    value={day.offDriver1} 
                    onChange={(v) => onUpdateDay(index, 'offDriver1', v)} 
                    drivers={drivers}
                    exclude={[day.offDriver2, day.offDriver3, day.offDriver4]}
                    className="w-24 text-center"
                  />
                </TCell>
                <TCell className="text-center">
                  <DriverSelect 
                    value={day.offDriver2} 
                    onChange={(v) => onUpdateDay(index, 'offDriver2', v)} 
                    drivers={drivers}
                    exclude={[day.offDriver1, day.offDriver3, day.offDriver4]}
                    className="w-24 text-center"
                  />
                </TCell>
                <TCell className="text-center">
                  <DriverSelect 
                    value={day.offDriver3} 
                    onChange={(v) => onUpdateDay(index, 'offDriver3', v)} 
                    drivers={drivers}
                    exclude={[day.offDriver1, day.offDriver2, day.offDriver4]}
                    className="w-24 text-center"
                  />
                </TCell>
                <TCell className="text-center border-r border-gray-100">
                  <DriverSelect 
                    value={day.offDriver4} 
                    onChange={(v) => onUpdateDay(index, 'offDriver4', v)} 
                    drivers={drivers}
                    exclude={[day.offDriver1, day.offDriver2, day.offDriver3]}
                    className="w-24 text-center"
                  />
                </TCell>

                {/* Hanoi Allocations */}
                <TCell className="border-r border-gray-100">
                  {isFixedHn1Off ? (
                    <div className="flex flex-col">
                      <DriverSelect 
                        value={day.hn1} 
                        onChange={(v) => onUpdateDay(index, 'overrideHn1', v)} 
                        drivers={drivers}
                        exclude={[...offList.filter(Boolean) as string[], day.hn3, day.hn2]}
                        className={`w-32 ${day.overrideHn1 ? 'border-orange-300 bg-orange-50 text-orange-900' : 'text-gray-700'}`}
                      />
                      <span className="text-[10px] text-gray-400 text-center mt-1">
                        {day.overrideHn1 ? '(Thay thế)' : '(Tự động)'}
                      </span>
                      {day.shiftInfo?.[day.hn1] && <div className="text-[11px] text-indigo-600 font-medium italic mt-1 text-center">{day.shiftInfo[day.hn1]}</div>}
                    </div>
                  ) : (
                    <div className="text-blue-800">
                      <DriverWithNote name={day.hn1} note={day.shiftInfo?.[day.hn1]} />
                    </div>
                  )}
                </TCell>

                <TCell className="border-r border-gray-100">
                  {isFixedHn2Off ? (
                    <div className="flex flex-col">
                      <DriverSelect 
                        value={day.hn2} 
                        onChange={(v) => onUpdateDay(index, 'overrideHn2', v)} 
                        drivers={drivers}
                        exclude={[...offList.filter(Boolean) as string[], day.hn3, day.hn1]}
                         className={`w-32 ${day.overrideHn2 ? 'border-orange-300 bg-orange-50 text-orange-900' : 'text-gray-700'}`}
                      />
                      <span className="text-[10px] text-gray-400 text-center mt-1">
                        {day.overrideHn2 ? '(Thay thế)' : '(Tự động)'}
                      </span>
                      {day.shiftInfo?.[day.hn2] && <div className="text-[11px] text-indigo-600 font-medium italic mt-1 text-center">{day.shiftInfo[day.hn2]}</div>}
                    </div>
                  ) : (
                    <div className="text-blue-800">
                      <DriverWithNote name={day.hn2} note={day.shiftInfo?.[day.hn2]} />
                    </div>
                  )}
                </TCell>
                
                <TCell className="border-r border-gray-100 text-blue-700">
                  <DriverWithNote name={day.hn3} note={day.shiftInfo?.[day.hn3]} />
                </TCell>

                {/* Thai Nguyen Array */}
                <TCell>
                  <div className="flex flex-wrap gap-2 max-w-sm">
                    {day.tnDrivers.map((d, i) => (
                      <div 
                        key={d} 
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border transition-colors ${
                          i === 0 
                            ? 'bg-purple-100 text-purple-900 border-purple-200 ring-1 ring-purple-300' 
                            : 'bg-green-100 text-green-800 border-green-200'
                        }`}
                        title={i === 0 ? "Người ngủ tiếp theo" : undefined}
                      >
                         {i === 0 && <Star className="w-3 h-3 fill-purple-400 text-purple-500" />}
                         <span>{d}</span>
                         {day.shiftInfo?.[d] && (
                           <span className={`flex items-center gap-1 ml-1 px-1.5 py-0.5 rounded text-[10px] font-bold shadow-sm ${
                             i === 0 
                               ? 'bg-purple-600 text-white' 
                               : 'bg-green-600 text-white'
                           }`}>
                             {day.shiftInfo[d]}
                           </span>
                         )}
                      </div>
                    ))}
                    {day.tnDrivers.length === 0 && (
                      <span className="text-xs text-red-500">Thiếu lái xe!</span>
                    )}
                  </div>
                </TCell>

                {/* Next Sleeper - Now Editable */}
                <TCell className="border-l border-gray-100 font-bold text-purple-700">
                   <DriverSelect 
                    value={day.nextSleeper} 
                    onChange={(v) => onUpdateDay(index, 'overrideNextSleeper', v)} 
                    drivers={drivers}
                    // Allow selecting anyone not Off, but highlight recommendation
                    className={`w-32 font-bold ${day.overrideNextSleeper ? 'text-purple-900 bg-purple-100 border-purple-300' : 'text-purple-700'}`}
                  />
                  {day.overrideNextSleeper && (
                    <div className="text-[10px] text-purple-500 font-normal mt-1 text-center">(Thủ công)</div>
                  )}
                  {day.shiftInfo?.[day.nextSleeper] && (
                    <div className="text-[11px] text-purple-600 font-bold italic mt-1 text-center bg-purple-50 border border-purple-100 rounded px-1 py-0.5">
                      {day.shiftInfo[day.nextSleeper]}
                    </div>
                  )}
                </TCell>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};