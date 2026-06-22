import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export const RiskMeter = ({ score = 0, animated = true }) => {
  // Normalize score between 0 and 100
  const normalizedScore = Math.min(Math.max(score, 0), 100);

  // Determine color and level based on score
  const getRiskDetails = (val) => {
    if (val <= 25) return { color: '#22C55E', label: 'LOW RISK', bg: 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400' };
    if (val <= 55) return { color: '#F59E0B', label: 'MODERATE RISK', bg: 'bg-yellow-50 dark:bg-yellow-950/20 text-yellow-600 dark:text-yellow-400' };
    if (val <= 75) return { color: '#F97316', label: 'HIGH RISK', bg: 'bg-orange-50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400' };
    return { color: '#EF4444', label: 'CRITICAL RISK', bg: 'bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400' };
  };

  const { color, label, bg } = getRiskDetails(normalizedScore);

  // Spring animation for score count and gauge needle
  const count = useMotionValue(0);
  const springCount = useSpring(count, { damping: 20, stiffness: 60 });
  const [displayVal, setDisplayVal] = useState(0);

  useEffect(() => {
    if (animated) {
      count.set(normalizedScore);
    } else {
      setDisplayVal(normalizedScore);
    }
  }, [normalizedScore, animated, count]);

  useEffect(() => {
    return springCount.on('change', (latest) => {
      setDisplayVal(Math.round(latest));
    });
  }, [springCount]);

  // SVG Semicircle metrics
  const radius = 80;
  const strokeWidth = 14;
  const circ = Math.PI * radius; // 251.32 px length
  const dashoffset = circ - (circ * (animated ? displayVal : normalizedScore)) / 100;

  // Calculate needle angle (-90deg to +90deg)
  const needleAngle = -90 + (180 * (animated ? displayVal : normalizedScore)) / 100;

  return (
    <div className="flex flex-col items-center justify-center p-4 w-full max-w-[280px] mx-auto select-none">
      <div className="relative w-full aspect-[2/1] overflow-hidden flex items-end justify-center">
        {/* Semicircle SVG Gauge */}
        <svg className="w-full h-full" viewBox="0 0 200 110">
          {/* Background Track */}
          <path
            d="M 20, 100 A 80,80 0 0,1 180,100"
            fill="none"
            stroke="#F1EFF5"
            className="dark:stroke-surfaceDark-tertiary"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          {/* Active Color Fill */}
          <path
            d="M 20, 100 A 80,80 0 0,1 180,100"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={dashoffset}
            style={{ transition: 'stroke 0.5s ease' }}
          />
          {/* Needle Indicator */}
          <g transform="translate(100, 100)">
            <motion.line
              x1="0"
              y1="0"
              x2="0"
              y2="-74"
              stroke="#2D2D2D"
              className="dark:stroke-gray-300"
              strokeWidth="3.5"
              strokeLinecap="round"
              animate={{ rotate: needleAngle }}
              transition={{ type: 'spring', damping: 20, stiffness: 60 }}
            />
            <circle cx="0" cy="0" r="7" fill="#2D2D2D" className="dark:fill-gray-300" />
            <circle cx="0" cy="0" r="3.5" fill="#FFF" className="dark:fill-surfaceDark-primary" />
          </g>
        </svg>

        {/* Floating Readouts */}
        <div className="absolute bottom-1 flex flex-col items-center justify-end">
          <span className="font-mono text-4xl md:text-5xl font-extrabold tracking-tight text-text dark:text-white leading-none">
            {displayVal}
          </span>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
            Score / 100
          </span>
        </div>
      </div>

      {/* Under-gauge Risk Tag */}
      <div className={`mt-6 px-4 py-1.5 rounded-full text-xs font-extrabold tracking-wider ${bg}`}>
        {label}
      </div>
    </div>
  );
};

export default RiskMeter;
