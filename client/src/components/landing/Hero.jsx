import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Shield, Sparkles, Heart, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import GradientButton from '../common/GradientButton.jsx';
import GlassCard from '../common/GlassCard.jsx';
import RiskMeter from '../common/RiskMeter.jsx';

export const Hero = () => {
  // Animation variants
  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1
      }
    }
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.4, 0, 0.2, 1] }
    }
  };

  const scaleIn = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }
    }
  };

  const springCard = {
    hidden: { opacity: 0, scale: 0.8, y: 40 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { type: 'spring', damping: 15, stiffness: 100, delay: 0.6 }
    }
  };

  const floatingAnimation = {
    animate: {
      y: [0, -12, 0],
      transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' }
    }
  };

  return (
    <section className="relative min-h-[calc(100vh-80px)] flex items-center bg-gradient-to-br from-background via-white to-primary/5 py-12 md:py-20 overflow-hidden select-none">
      
      {/* Decorative Blob Shapes */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-10 right-10 w-72 h-72 bg-secondary/10 rounded-full blur-[80px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center relative z-10">
        
        {/* Left Column: Headlines & Call to Actions (60%) */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="lg:col-span-7 flex flex-col items-start text-left"
        >
          {/* Trust Badge Eyebrow */}
          <motion.div
            variants={fadeInUp}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary dark:text-primary-light text-[10px] font-extrabold uppercase tracking-wider rounded-full mb-6"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Empowered Women's Health Inception
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={fadeInUp}
            className="text-4xl md:text-6xl font-display font-semibold tracking-tight text-text leading-[1.15]"
          >
            Your AI-Powered <br />
            <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
              Women's Health Guardian
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            variants={fadeInUp}
            className="text-sm md:text-base text-text-muted mt-6 max-w-xl leading-relaxed"
          >
            Early risk assessment for PCOS, thyroid disorders, fibroids & more — personalized by clinical AI, backed by medical science, and built to protect your future.
          </motion.p>

          {/* Call-to-actions */}
          <motion.div
            variants={fadeInUp}
            className="flex flex-wrap gap-4 items-center mt-8 w-full sm:w-auto"
          >
            <Link to="/register" className="w-full sm:w-auto">
              <GradientButton variant="primary" className="w-full px-8 py-4 text-xs font-extrabold">
                Start Free Assessment
              </GradientButton>
            </Link>
            <button
              onClick={() => {
                const el = document.getElementById('features');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 border border-primary/20 hover:border-primary/40 rounded-full text-xs font-bold uppercase tracking-wider text-primary dark:text-primary-light hover:bg-primary/5 transition duration-300"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Watch How It Works
            </button>
          </motion.div>

          {/* Trust Badges */}
          <motion.div
            variants={fadeInUp}
            className="grid grid-cols-3 gap-2 md:gap-4 mt-12 w-full border-t border-primary/10 pt-8"
          >
            <div className="flex flex-col items-start gap-1">
              <span className="text-lg">🔒</span>
              <span className="text-[10px] font-bold text-text uppercase tracking-wider">HIPAA Inspired</span>
              <span className="text-[8px] font-bold text-gray-400">Strict Data Privacy</span>
            </div>
            <div className="flex flex-col items-start gap-1">
              <span className="text-lg">🤖</span>
              <span className="text-[10px] font-bold text-text uppercase tracking-wider">Gemini Powered</span>
              <span className="text-[8px] font-bold text-gray-400">Advanced LLM Diagnostics</span>
            </div>
            <div className="flex flex-col items-start gap-1">
              <span className="text-lg">🩺</span>
              <span className="text-[10px] font-bold text-text uppercase tracking-wider">Clinical Model</span>
              <span className="text-[8px] font-bold text-gray-400">Evidence-Based Scoring</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Column: Doctor Collage & Gauge Widget (40%) */}
        <div className="lg:col-span-5 relative w-full h-[400px] md:h-[500px] flex items-center justify-center">
          
          {/* Decorative Glowing Orbs behind the collage */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-secondary/15 rounded-full blur-[60px]" />
          
          {/* Main Doctor Image Collage */}
          <motion.div
            variants={scaleIn}
            initial="hidden"
            animate="visible"
            className="relative w-72 md:w-80 aspect-[4/5] rounded-[32px] overflow-hidden border border-primary/15 shadow-glass"
          >
            <img
              src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=800&q=80&fit=crop"
              alt="FemWell Clinical Specialist"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surfaceDark-primary/40 to-transparent" />
          </motion.div>

          {/* Floating Widget 1: Animated Live Health Score Gauge */}
          <motion.div
            variants={springCard}
            initial="hidden"
            animate="visible"
            className="absolute top-8 -left-4 md:-left-8"
          >
            <motion.div animate="animate" variants={floatingAnimation}>
              <GlassCard className="p-4 w-48 border-primary/20 shadow-glass-hover bg-white/75" hoverable={false}>
                <h4 className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest text-center mb-3">
                  Live Health Gauge
                </h4>
                <RiskMeter score={84} animated={true} />
              </GlassCard>
            </motion.div>
          </motion.div>

          {/* Floating Widget 2: Cycle Prediction Card */}
          <motion.div
            variants={springCard}
            initial="hidden"
            animate="visible"
            className="absolute bottom-8 -right-4 md:-right-8"
          >
            <motion.div animate="animate" variants={floatingAnimation}>
              <GlassCard className="p-4 w-44 border-secondary/20 shadow-glass-hover bg-white/75 flex flex-col gap-2" hoverable={false}>
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Next Cycle</span>
                  <Heart className="w-3.5 h-3.5 text-primary fill-current" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-bold font-display text-text">In 12 Days</span>
                  <span className="text-[9px] font-bold text-accent uppercase tracking-wider flex items-center gap-1 mt-0.5">
                    <CheckCircle className="w-3 h-3" />
                    Regular / Stable
                  </span>
                </div>
                <div className="h-1.5 w-full bg-gray-150 rounded-full overflow-hidden mt-1">
                  <div className="h-full bg-gradient-to-r from-primary to-secondary w-[65%]" />
                </div>
              </GlassCard>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
