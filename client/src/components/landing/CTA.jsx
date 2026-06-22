import React, { useState } from 'react';
import { Sparkles, Mail, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export const CTA = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <section className="relative py-24 px-6 md:px-12 text-center text-white overflow-hidden select-none">
      
      {/* Animated Gradient Background */}
      <div 
        className="absolute inset-0 z-0 bg-[length:400%_400%] animate-gradient-shift"
        style={{
          backgroundImage: 'linear-gradient(135deg, #FF6B9A 0%, #9B87F5 40%, #7ED6A7 80%, #FF6B9A 100%)'
        }}
      />

      {/* CSS Floating Orbs */}
      <div 
        className="absolute -top-10 -left-10 w-48 h-48 rounded-full bg-white/20 blur-2xl animate-float"
        style={{ animationDuration: '6s' }}
      />
      <div 
        className="absolute -bottom-10 -right-10 w-64 h-64 rounded-full bg-white/10 blur-3xl animate-float"
        style={{ animationDuration: '8s' }}
      />

      {/* Main Container */}
      <div className="max-w-4xl mx-auto relative z-10 flex flex-col items-center gap-6">
        
        {/* Sparkles Icon */}
        <div className="p-3 bg-white/10 backdrop-blur-md border border-white/25 rounded-2xl w-fit">
          <Sparkles className="w-5 h-5 text-white" />
        </div>

        {/* Heading */}
        <h2 className="text-3xl md:text-5xl font-display font-semibold tracking-tight text-white leading-tight max-w-2xl">
          Take Your First Step Toward Hormonal Harmony
        </h2>

        {/* Subtext */}
        <p className="text-xs md:text-sm text-white/80 max-w-md leading-relaxed font-medium">
          Join thousands of women managing their reproductive health with secure diagnostics, customized meal plans, and verification options.
        </p>

        {/* Subscription Input form */}
        <div className="w-full max-w-md mt-6">
          {subscribed ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-5 py-3 text-xs font-bold uppercase tracking-wider text-white"
            >
              <CheckCircle className="w-4 h-4 text-white fill-current shrink-0" />
              <span>Thank you! We've saved your spot.</span>
            </motion.div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 w-full">
              <div className="relative flex-1">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-xs font-semibold pl-12 pr-6 py-4 rounded-full border border-white/20 bg-white/10 backdrop-blur-md text-white placeholder-white/60 focus:outline-none focus:bg-white/20 focus:border-white transition"
                />
                <Mail className="w-4.5 h-4.5 text-white/60 absolute left-4.5 top-1/2 -translate-y-1/2" />
              </div>
              
              <button
                type="submit"
                className="px-8 py-4 bg-white text-primary dark:text-surfaceDark-primary font-bold text-xs uppercase tracking-wider rounded-full shadow-lg hover:bg-white/90 active:scale-95 transition-all duration-300"
              >
                Get Early Access
              </button>
            </form>
          )}
        </div>

      </div>
    </section>
  );
};

export default CTA;
