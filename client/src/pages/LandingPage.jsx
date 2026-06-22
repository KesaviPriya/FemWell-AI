import React from 'react';
import { motion } from 'framer-motion';

// Sections
import Navbar from '../components/landing/Navbar.jsx';
import Hero from '../components/landing/Hero.jsx';
import Statistics from '../components/landing/Statistics.jsx';
import DiseaseCards from '../components/landing/DiseaseCards.jsx';
import DoctorShowcase from '../components/landing/DoctorShowcase.jsx';
import NutritionSection from '../components/landing/NutritionSection.jsx';
import FitnessSection from '../components/landing/FitnessSection.jsx';
import Features from '../components/landing/Features.jsx';
import Testimonials from '../components/landing/Testimonials.jsx';
import FAQ from '../components/landing/FAQ.jsx';
import CTA from '../components/landing/CTA.jsx';
import Footer from '../components/landing/Footer.jsx';

export const LandingPage = () => {
  const pageVariants = {
    initial: { opacity: 0, y: 15 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.4, 0, 0.2, 1] }
    }
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      className="min-h-screen bg-background dark:bg-surfaceDark-primary flex flex-col justify-between transition-colors duration-200"
    >
      {/* 1. Header Navigation */}
      <Navbar />

      {/* 2. Hero Section */}
      <Hero />

      {/* 3. Stats Section */}
      <Statistics />

      {/* 4. Disease Cards */}
      <DiseaseCards />

      {/* 5. Doctor Showcase */}
      <DoctorShowcase />

      {/* 6. Nutrition Section */}
      <NutritionSection />

      {/* 7. Fitness Section */}
      <FitnessSection />

      {/* 8. Bento Features */}
      <Features />

      {/* 9. Testimonials Carousel */}
      <Testimonials />

      {/* 10. FAQ Accordions */}
      <FAQ />

      {/* 11. CTA Subscription */}
      <CTA />

      {/* 12. Footer Disclaimer */}
      <Footer />
    </motion.div>
  );
};

export default LandingPage;
