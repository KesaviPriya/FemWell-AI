import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

export const SymptomTrendsChart = ({ data = [] }) => {
  // Expected data format: Array of { date: 'YYYY-MM-DD', symptom1: severity1, symptom2: severity2, ... }
  // We extract unique symptom keys from the data excluding 'date' and 'name'
  const symptomKeys = data.reduce((keys, item) => {
    Object.keys(item).forEach((key) => {
      if (key !== 'date' && key !== 'name' && !keys.includes(key)) {
        keys.push(key);
      }
    });
    return keys;
  }, []);

  const colors = [
    '#ec4899', // Pink
    '#8b5cf6', // Violet
    '#f59e0b', // Amber
    '#10b981', // Emerald
    '#3b82f6', // Blue
  ];

  return (
    <div className="w-full h-80 bg-white dark:bg-surface-darkSecondary rounded-3xl p-6 border border-gray-100 dark:border-surface-darkTertiary shadow-sm">
      <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-4">Symptom Severity Trends</h3>
      {data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-xs text-gray-400">
          No symptom log data available. Keep logging to see trends!
        </div>
      ) : (
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" className="hidden dark:block" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 10 }} 
                stroke="#9ca3af"
              />
              <YAxis 
                tick={{ fontSize: 10 }} 
                domain={[0, 10]} 
                stroke="#9ca3af"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e2e8f0',
                  borderRadius: '1rem',
                  fontSize: '11px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
                itemStyle={{ color: '#1e293b' }}
                labelClassName="font-bold text-gray-800"
              />
              <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
              {symptomKeys.map((key, idx) => (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  name={key.charAt(0).toUpperCase() + key.slice(1)}
                  stroke={colors[idx % colors.length]}
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default SymptomTrendsChart;
