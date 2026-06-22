import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

export const WeightTrendsChart = ({ data = [] }) => {
  // Expected data: Array of { date: 'YYYY-MM-DD', weight: 62.5 }
  return (
    <div className="w-full h-80 bg-white dark:bg-surface-darkSecondary rounded-3xl p-6 border border-gray-100 dark:border-surface-darkTertiary shadow-sm">
      <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-4">Weight Tracker</h3>
      {data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-xs text-gray-400">
          No weight logs found. Add weight entries to log trends!
        </div>
      ) : (
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" className="hidden dark:block" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 10 }} 
                stroke="#9ca3af"
              />
              <YAxis 
                tick={{ fontSize: 10 }} 
                domain={['dataMin - 2', 'dataMax + 2']} 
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
                labelClassName="font-bold text-gray-800"
              />
              <Area 
                type="monotone" 
                dataKey="weight" 
                name="Weight (kg)" 
                stroke="#8b5cf6" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#weightGrad)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default WeightTrendsChart;
