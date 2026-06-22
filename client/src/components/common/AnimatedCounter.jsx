import React, { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, useInView } from 'framer-motion';

export const AnimatedCounter = ({
  end,
  duration = 2000,
  prefix = '',
  suffix = '',
  className = ''
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const count = useMotionValue(0);
  
  // Custom spring setup for smooth count animation
  const springValue = useSpring(count, {
    damping: 30,
    stiffness: 75,
    mass: 1
  });

  const displayRef = useRef(null);

  useEffect(() => {
    if (isInView) {
      count.set(end);
    }
  }, [isInView, end, count]);

  useEffect(() => {
    return springValue.on('change', (latest) => {
      if (displayRef.current) {
        // Format value: integer parsing
        displayRef.current.textContent = `${prefix}${Math.round(latest).toLocaleString()}${suffix}`;
      }
    });
  }, [springValue, prefix, suffix]);

  return (
    <span
      ref={ref}
      className={`font-mono text-4xl md:text-5xl font-extrabold tracking-tight ${className}`}
    >
      <span ref={displayRef}>{prefix}0{suffix}</span>
    </span>
  );
};

export default AnimatedCounter;
