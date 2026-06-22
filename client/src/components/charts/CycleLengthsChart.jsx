import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

export const CycleLengthsChart = ({ data = [] }) => {
  // Expected data: Array of { month: 'Jan', length: 28 }
  return (
    <div className="w-full h-80 bg-white dark:bg-surface-darkSecondary rounded-3xl p-6 border border-gray-100 dark:border-surface-darkTertiary shadow-sm">
      <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-4">Cycle History (Days)</h3>
      {data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-xs text-gray-400">
          No cycle logs found. Log your menstrual cycles to monitor regularity.
        </div>
      ) : (
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" className="hidden dark:block" />
              <XAxis 
                dataKey="month" 
                tick={{ fontSize: 10 }} 
                stroke="#9ca3af"
              />
              <YAxis 
                tick={{ fontSize: 10 }} 
                domain={[0, 45]} 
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
              <Bar 
                dataKey="length" 
                name="Duration (Days)" 
                fill="#ec4899" 
                radius={[8, 8, 0, 0]} 
                maxBarSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default CycleLengthsChart;
