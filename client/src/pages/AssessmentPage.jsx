import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, ArrowRight, ShieldAlert, Sparkles } from 'lucide-react';
import { useAssessment } from '../hooks/useAssessment.js';
import AssessmentStepper from '../components/assessment/AssessmentStepper.jsx';
import GlassCard from '../components/common/GlassCard.jsx';
import GradientButton from '../components/common/GradientButton.jsx';
import Loader from '../components/common/Loader.jsx';
import Toast from '../components/common/Toast.jsx';

export const AssessmentPage = () => {
  const [selectedCondition, setSelectedCondition] = useState(null);
  const [questions, setQuestions] = useState([]);
  const { loadQuestions, submitAnswers, loading } = useAssessment();
  const navigate = useNavigate();
  
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  const conditions = [
    { 
      type: 'PCOS', 
      name: 'Polycystic Ovary Syndrome (PCOS)', 
      desc: 'Endocrine disorder causing enlarged ovaries with fluid sacs, cycle anomalies, and insulin resistance.',
      iconColor: 'text-primary bg-primary/10'
    },
    { 
      type: 'PCOD', 
      name: 'Polycystic Ovarian Disease (PCOD)', 
      desc: 'Ovarian response driven by nutritional patterns, stress levels, and temporary lifestyle factors.',
      iconColor: 'text-secondary bg-secondary/10'
    },
    { 
      type: 'HYPOTHYROIDISM', 
      name: 'Hypothyroidism (Underactive)', 
      desc: 'Sluggish thyroid production leading to slower basal metabolism, constant fatigue, and cold sensitivity.',
      iconColor: 'text-accent-dark bg-accent/15'
    },
    { 
      type: 'HYPERTHYROIDISM', 
      name: 'Hyperthyroidism (Overactive)', 
      desc: 'Over-production of thyroid hormones causing rapid heart rates, hand tremors, and heat sensitivity.',
      iconColor: 'text-primary bg-primary/10'
    },
    { 
      type: 'UTERINE_FIBROIDS', 
      name: 'Uterine Fibroids', 
      desc: 'Benign muscle wall tumors in the uterus trigger heavy bleeding, clots, and pelvic strain.',
      iconColor: 'text-secondary bg-secondary/10'
    },
    { 
      type: 'ENDOMETRIOSIS', 
      name: 'Endometriosis', 
      desc: 'Endometrial-like cell growths outside the uterine walls lead to chronic, severe period pains.',
      iconColor: 'text-accent-dark bg-accent/15'
    },
    { 
      type: 'CERVICAL', 
      name: 'Cervical Cancer Risk', 
      desc: 'Clinical screening for warning indicators of cervical cell anomalies and HPV exposure risk.',
      iconColor: 'text-secondary bg-secondary/10'
    },
    { 
      type: 'ENDOMETRIAL', 
      name: 'Endometrial Cancer Risk', 
      desc: 'Preventive screening focusing on uterine lining risk factors such as abnormal bleeding and metabolic co-morbidities.',
      iconColor: 'text-primary bg-primary/10'
    }
  ];

  const handleSelectCondition = async (cond) => {
    if (cond.type === 'CERVICAL') {
      navigate('/assessment/cervical');
      return;
    }
    if (cond.type === 'ENDOMETRIAL') {
      navigate('/assessment/endometrial');
      return;
    }
    setSelectedCondition(cond);
    try {
      const qSets = await loadQuestions(cond.type);
      setQuestions(qSets);
    } catch (err) {
      setToastMessage(err.message || 'Failed to load questionnaire.');
      setToastType('danger');
      setSelectedCondition(null);
      setQuestions([]);
    }
  };

  const handleSubmitAssessment = async (answersArray) => {
    try {
      const result = await submitAnswers(selectedCondition.type, answersArray);
      navigate(`/assessment/result/${result._id}`);
    } catch (err) {
      setToastMessage(err.message || 'Failed to process assessment.');
      setToastType('danger');
    }
  };

  return (
    <div className="flex flex-col gap-8 text-left select-none">
      {toastMessage && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setToastMessage('')}
        />
      )}

      {/* Header */}
      <div className="bg-white dark:bg-surfaceDark-secondary p-8 rounded-3xl border border-primary/10 shadow-glass">
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Preventative Screening</span>
        <h2 className="text-2xl font-bold font-display text-text dark:text-white mt-1">
          Clinical Multi-Disease Screenings
        </h2>
        <p className="text-xs text-text-muted dark:text-gray-400 mt-1 leading-relaxed max-w-2xl font-medium">
          Select a clinical focus area below to run our risk-matrix evaluation questionnaire. Results yield feature explanations and personalized wellness tips.
        </p>
      </div>

      {!selectedCondition ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {conditions.map((c) => (
            <GlassCard
              key={c.type}
              className="p-6 flex flex-col justify-between cursor-pointer group border-primary/10 hover:border-primary/35 shadow-glass"
              hoverable={true}
              onClick={() => handleSelectCondition(c)}
            >
              <div className="flex flex-col gap-4">
                <div className={`p-3 rounded-2xl w-fit shrink-0 transition-colors duration-300 group-hover:bg-primary group-hover:text-white ${c.iconColor}`}>
                  <Activity className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-text dark:text-white leading-snug font-display">
                  {c.name}
                </h3>
                <p className="text-xs text-text-muted dark:text-gray-400 leading-relaxed font-medium">
                  {c.desc}
                </p>
              </div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-primary dark:text-primary-light uppercase tracking-wider mt-6 group-hover:translate-x-1.5 transition-transform duration-300">
                Start Screening
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Active Banner */}
          <div className="flex justify-between items-center bg-white dark:bg-surfaceDark-secondary p-5 rounded-2xl border border-primary/15 shadow-glass">
            <div className="flex items-center gap-3">
              <span className="p-2.5 bg-gradient-hero text-white rounded-xl font-bold text-[10px] uppercase tracking-wider shadow-sm">
                {selectedCondition.type}
              </span>
              <span className="text-xs font-bold text-text dark:text-white font-display">
                {selectedCondition.name}
              </span>
            </div>
            
            <button
              onClick={() => {
                setSelectedCondition(null);
                setQuestions([]);
              }}
              disabled={loading}
              className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-text-muted hover:text-primary border border-primary/15 hover:border-primary/30 rounded-full bg-white dark:bg-surfaceDark-tertiary transition"
            >
              Cancel
            </button>
          </div>

          {loading && questions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3">
              <Loader size="lg" />
              <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Constructing Screening Questionnaire...</span>
            </div>
          ) : (
            <AssessmentStepper
              questions={questions}
              onSubmit={handleSubmitAssessment}
              isSubmitting={loading}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default AssessmentPage;
