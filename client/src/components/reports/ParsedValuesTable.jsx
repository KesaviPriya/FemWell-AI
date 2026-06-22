import React from 'react';
import Badge from '../common/Badge.jsx';
import Card from '../common/Card.jsx';
import { AlertTriangle, Info, ArrowUp, ArrowDown, Check } from 'lucide-react';

export const ParsedValuesTable = ({ parsedValues = [], flaggedParameters = [] }) => {
  const getStatusBadge = (status) => {
    switch (status) {
      case 'NORMAL':
        return (
          <Badge variant="success" className="flex items-center gap-1">
            <Check className="w-3 h-3" />
            Normal
          </Badge>
        );
      case 'LOW':
        return (
          <Badge variant="info" className="flex items-center gap-1">
            <ArrowDown className="w-3 h-3" />
            Low
          </Badge>
        );
      case 'HIGH':
        return (
          <Badge variant="warning" className="flex items-center gap-1">
            <ArrowUp className="w-3 h-3" />
            High
          </Badge>
        );
      case 'CRITICAL':
        return (
          <Badge variant="danger" className="flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 animate-pulse" />
            Critical
          </Badge>
        );
      default:
        return <Badge variant="neutral">{status}</Badge>;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Parameters Table */}
      <Card className="overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-surface-darkTertiary flex items-center justify-between">
          <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
            Extracted Biomarker Analysis
          </h3>
          <span className="text-[10px] text-gray-400 font-bold bg-gray-50 dark:bg-surface-darkTertiary px-2.5 py-1 rounded-lg">
            {parsedValues.length} indicators found
          </span>
        </div>

        {parsedValues.length === 0 ? (
          <div className="p-8 text-center text-xs text-gray-400">
            No biomarkers parsed from this report.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50 dark:bg-surface-darkTertiary text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 dark:border-gray-800/10">
                  <th className="p-4 pl-6">Biomarker</th>
                  <th className="p-4">Observed Value</th>
                  <th className="p-4">Reference Range</th>
                  <th className="p-4 pr-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-surface-darkTertiary">
                {parsedValues.map((v) => (
                  <tr key={v._id || v.parameter} className="hover:bg-gray-50/50 dark:hover:bg-surface-darkTertiary/20 transition-all duration-150">
                    <td className="p-4 pl-6 font-bold text-gray-800 dark:text-white">
                      {v.parameter}
                    </td>
                    <td className="p-4 font-mono font-bold text-gray-700 dark:text-gray-300">
                      {v.value} <span className="text-[10px] text-gray-400 font-normal">{v.unit}</span>
                    </td>
                    <td className="p-4 font-mono text-gray-500 dark:text-gray-400">
                      {v.referenceRange || 'N/A'}
                    </td>
                    <td className="p-4 pr-6">
                      {getStatusBadge(v.status)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Flagged and Abnormal Concerns Section */}
      {flaggedParameters.length > 0 && (
        <Card className="p-6 border-l-4 border-red-500">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <h4 className="text-sm font-bold text-red-800 dark:text-red-400 uppercase tracking-wide">
              Clinical Anomalies & Focus Points
            </h4>
          </div>

          <div className="flex flex-col gap-4">
            {flaggedParameters.map((flag, index) => (
              <div key={index} className="p-4 bg-red-50/50 dark:bg-red-950/10 rounded-2xl flex flex-col gap-1.5 border border-red-100/10">
                <div className="flex items-center justify-between text-xs font-bold text-red-950 dark:text-red-300">
                  <span>{flag.parameter}</span>
                  <span className="font-mono bg-red-100 dark:bg-red-950/40 px-2 py-0.5 rounded-lg text-[10px]">
                    Value: {flag.value}
                  </span>
                </div>
                <p className="text-xs text-red-700 dark:text-red-400 leading-relaxed mt-1">
                  <span className="font-bold">Concern:</span> {flag.concern}
                </p>
                {flag.recommendation && (
                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed mt-0.5">
                    <span className="font-bold text-gray-800 dark:text-gray-300">Action:</span> {flag.recommendation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default ParsedValuesTable;
