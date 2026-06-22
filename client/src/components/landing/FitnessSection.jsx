import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Calendar, Heart } from 'lucide-react';
import GlassCard from '../common/GlassCard.jsx';
import SectionHeader from '../common/SectionHeader.jsx';
import GradientButton from '../common/GradientButton.jsx';

// Local Assets
import butterflyPose from '../../assets/images/fitness/butterfly_pose.png';
import bridgePose from '../../assets/images/fitness/bridge_pose.png';
import childPose from '../../assets/images/fitness/child_pose.png';
import legsUpWall from '../../assets/images/fitness/legs_up_wall.png';
import catCowPose from '../../assets/images/fitness/cat_cow_pose.png';

export const FitnessSection = () => {
  const navigate = useNavigate();

  const exercises = [
    {
      name: 'Butterfly Pose (Baddha Konasana)',
      benefit: 'PCOS / Pelvic Blood Flow',
      duration: '5-10 min',
      img: butterflyPose
    },
    {
      name: 'Pelvic Tilts & Bridge Pose',
      benefit: 'Cramp Relief / Spine Flex',
      duration: '8-12 min',
      img: bridgePose
    },
    {
      name: 'Gentle Aerobic Walk',
      benefit: 'Insulin / Cortisol Check',
      duration: '20-30 min',
      img: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=400&q=80&fit=crop'
    },
    {
      name: 'Child\'s Pose (Balasana)',
      benefit: 'Adrenal Rest / Anti-Stress',
      duration: '5-8 min',
      img: childPose
    },
    {
      name: 'Legs Up the Wall (Viparita Karani)',
      benefit: 'Lymph Drainage / Relaxation',
      duration: '10-15 min',
      img: legsUpWall
    },
    {
      name: 'Cat-Cow Flow (Marjaryasana)',
      benefit: 'Thyroid Stim / Flexibility',
      duration: '5-7 min',
      img: catCowPose
    }
  ];

  return (
    <section id="fitness" className="bg-[#1A0A1E] text-white py-20 overflow-hidden select-none relative">
      
      {/* Subtle grid pattern overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(to right, white 1px, transparent 1px),
            linear-gradient(to bottom, white 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }}
      />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <SectionHeader
          eyebrow="Therapeutic Movement"
          title="Move with Intention. {Heal with Purpose.}"
          subtitle="Support your endocrine health with low-impact yoga sequences and aerobic activities designed to lower insulin resistance and stress levels."
          className="mb-16 text-white"
        />

        {/* Full-width Photography Banner with overlay */}
        <div className="relative w-full h-[280px] md:h-[380px] rounded-3xl overflow-hidden border border-white/10 mb-16 shadow-glass">
          <img
            src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=1200&q=85&fit=crop"
            alt="Woman doing yoga outdoors"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1A0A1E]/80 via-[#1A0A1E]/40 to-transparent flex flex-col justify-center items-start p-8 md:p-12 text-left">
            <span className="text-[10px] font-bold text-accent-light uppercase tracking-widest block mb-2">Restorative Yoga Flow</span>
            <h3 className="text-2xl md:text-3xl font-display font-semibold max-w-md leading-snug">
              Unwind your nervous system and release muscle tension.
            </h3>
            <p className="text-[11px] text-gray-300 mt-2 max-w-sm font-medium">
              Daily deep breathing combined with static poses calms adrenal activity to lower cortisol levels.
            </p>
          </div>
        </div>

        {/* Exercises Cards Scroller */}
        <div className="flex overflow-x-auto gap-6 pb-10 -mx-6 px-6 lg:mx-0 lg:px-0 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          {exercises.map((item, idx) => (
            <GlassCard
              key={idx}
              className="min-w-[240px] md:min-w-[260px] flex-1 flex flex-col items-center text-center p-5 border-white/10 bg-white/5 hover:border-accent/30 shadow-glass"
              hoverable={true}
              onClick={() => navigate('/fitness')}
            >
              {/* Circular Pose Thumbnail */}
              <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-accent/20 mb-4 shrink-0 shadow-md">
                <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
              </div>

              {/* Title */}
              <h4 className="text-xs font-bold text-white line-clamp-1">
                {item.name}
              </h4>

              {/* Details Tag */}
              <span className="text-[9px] font-bold text-accent-light uppercase tracking-wider mt-1.5 flex items-center gap-1">
                <Heart className="w-3 h-3 text-accent fill-current shrink-0" />
                {item.benefit}
              </span>

              {/* Duration Tag */}
              <span className="mt-4 inline-flex items-center gap-1 px-3 py-1 bg-white/10 rounded-full text-[9px] font-bold text-gray-300 uppercase tracking-widest">
                <Calendar className="w-3 h-3 text-accent shrink-0" />
                {item.duration}
              </span>
            </GlassCard>
          ))}
        </div>

        {/* CTA Button */}
        <div className="flex justify-center mt-6">
          <GradientButton
            variant="accent"
            onClick={() => navigate('/fitness')}
            icon={<Sparkles className="w-4 h-4" />}
            className="px-8 py-4 text-xs font-extrabold"
          >
            Build My Fitness Plan
          </GradientButton>
        </div>

      </div>
    </section>
  );
};

export default FitnessSection;
