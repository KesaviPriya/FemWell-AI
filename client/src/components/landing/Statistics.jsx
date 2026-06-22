import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Activity, Shield, Users } from 'lucide-react';
import AnimatedCounter from '../common/AnimatedCounter.jsx';

export const Statistics = () => {
  const stats = [
    {
      end: 500000,
      prefix: '',
      suffix: '+',
      label: 'Women Assessed',
      icon: <Users className="w-6 h-6 text-primary-light" />,
      color: 'bg-primary/10 shadow-glow-primary'
    },
    {
      end: 94,
      prefix: '',
      suffix: '%',
      label: 'Accuracy Rate',
      icon: <Activity className="w-6 h-6 text-accent-light" />,
      color: 'bg-accent/10'
    },
    {
      end: 5,
      prefix: '',
      suffix: '',
      label: 'Disease Modules',
      icon: <Heart className="w-6 h-6 text-secondary-light" />,
      color: 'bg-secondary/10 shadow-glow-secondary'
    },
    {
      end: 24,
      prefix: '',
      suffix: '/7',
      label: 'AI Diagnostic Support',
      icon: <Shield className="w-6 h-6 text-primary-light" />,
      color: 'bg-primary/10 shadow-glow-primary'
    }
  ];

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] }
    }
  };

  return (
    <section className="relative bg-[#1A0A1E] text-white py-16 md:py-24 overflow-hidden select-none">
      
      {/* Subtle Grid Pattern Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `
            linear-gradient(to right, white 1px, transparent 1px),
            linear-gradient(to bottom, white 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }}
      />

      {/* Decorative Glowing Orbs */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-80 h-80 bg-primary/10 rounded-full blur-[90px]" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-[100px]" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="flex flex-col items-center text-center gap-4"
            >
              {/* Glowing Icon Container */}
              <div className={`p-4 rounded-2xl flex items-center justify-center border border-white/10 ${stat.color}`}>
                {stat.icon}
              </div>

              {/* Counter Numbers */}
              <div className="text-white">
                <AnimatedCounter
                  end={stat.end}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                  className="text-white"
                />
              </div>

              {/* Stat Description Label */}
              <span className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-widest leading-none">
                {stat.label}
              </span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Statistics;
