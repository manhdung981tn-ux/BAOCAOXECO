import React from 'react';

interface DriverSelectProps {
  value: string;
  onChange: (value: string) => void;
  drivers: string[];
  exclude?: string[];
  placeholder?: string;
  className?: string;
}

export const DriverSelect: React.FC<DriverSelectProps> = ({ 
  value, 
  onChange, 
  drivers,
  exclude = [], 
  placeholder = "-",
  className = ""
}) => {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`border border-gray-300 rounded px-2 py-1 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none ${className}`}
    >
      <option value="">{placeholder}</option>
      {drivers.map((driver) => (
        <option 
          key={driver} 
          value={driver}
          disabled={exclude.includes(driver)}
          className={exclude.includes(driver) ? 'text-gray-300' : ''}
        >
          {driver}
        </option>
      ))}
    </select>
  );
};