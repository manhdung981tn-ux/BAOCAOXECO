import React, { useState, useEffect } from 'react';
import { DailySchedule, DriverId } from '../types';
import { Clock, Save, X } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { vi } from 'date-fns/locale';

interface ScheduleModalProps {
  day: DailySchedule;
  onClose: () => void;
  onSave: (date: string, shiftInfo: Record<string, string>) => void;
}

export const ScheduleModal: React.FC<ScheduleModalProps> = ({ day, onClose, onSave }) => {
  const [shiftInfo, setShiftInfo] = useState<Record<string, string>>({});

  useEffect(() => {
    setShiftInfo(day.shiftInfo || {});
  }, [day]);

  const handleChange = (driverId: string, value: string) => {
    setShiftInfo(prev => ({
      ...prev,
      [driverId]: value
    }));
  };

  const dateObj = parseISO(day.date);

  // Group drivers for better UI
  const hnDrivers = [
    { role: 'HN 1', name: day.hn1 },
    { role: 'HN 2', name: day.hn2 },
    { role: 'HN 3 (Ngủ hôm qua)', name: day.hn3 },
  ].filter(d => d.name && d.name !== 'Thiếu xe' && d.name !== 'Dự bị HN') as { role: string, name: string }[];

  const tnDrivers = day.tnDrivers;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 flex justify-between items-center text-white shrink-0">
          <div>
            <h3 className="font-bold text-lg flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Xếp Giờ & Lốt
            </h3>
            <p className="text-blue-100 text-sm">
              {format(dateObj, 'EEEE, dd/MM/yyyy', { locale: vi })}
            </p>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white hover:bg-white/20 p-1 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* Hanoi Section */}
          <div>
            <h4 className="font-bold text-gray-800 mb-3 border-b pb-1">Nhóm Hà Nội</h4>
            <div className="space-y-3">
              {hnDrivers.map((item) => (
                <div key={item.name} className="flex items-center gap-3">
                  <div className="w-1/3">
                    <div className="text-sm font-medium text-gray-900">{item.name}</div>
                    <div className="text-xs text-blue-600 font-semibold">{item.role}</div>
                  </div>
                  <input
                    type="text"
                    value={shiftInfo[item.name] || ''}
                    onChange={(e) => handleChange(item.name, e.target.value)}
                    placeholder="Giờ chạy / Ghi chú..."
                    className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    autoFocus={item.role === 'HN 1'}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Thai Nguyen Section */}
          <div>
            <h4 className="font-bold text-gray-800 mb-3 border-b pb-1">Nhóm Thái Nguyên</h4>
            <div className="space-y-3">
              {tnDrivers.length === 0 ? (
                 <p className="text-gray-500 text-sm italic">Không có xe Thái Nguyên hôm nay.</p>
              ) : (
                tnDrivers.map((driver, index) => (
                  <div key={driver} className="flex items-center gap-3">
                    <div className="w-1/3 flex items-center gap-2">
                      <span className="w-5 h-5 flex items-center justify-center bg-gray-200 rounded-full text-[10px] font-bold text-gray-600 shrink-0">
                        {index + 1}
                      </span>
                      <div className="text-sm font-medium text-gray-900 truncate">{driver}</div>
                    </div>
                    <input
                      type="text"
                      value={shiftInfo[driver] || ''}
                      onChange={(e) => handleChange(driver, e.target.value)}
                      placeholder={`Lốt ${index + 1} / Giờ chạy...`}
                      className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 outline-none"
                    />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-2 shrink-0">
          <button 
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-200 font-medium transition-colors"
          >
            Hủy
          </button>
          <button 
            onClick={() => onSave(day.date, shiftInfo)}
            className="px-6 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-bold shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Lưu
          </button>
        </div>
      </div>
    </div>
  );
};