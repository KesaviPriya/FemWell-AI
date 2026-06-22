import React, { useState } from 'react';
import { HelpCircle, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import GradientButton from '../common/GradientButton.jsx';
import GlassCard from '../common/GlassCard.jsx';
import { motion, AnimatePresence } from 'framer-motion';

export const AssessmentStepper = ({ questions = [], onSubmit, isSubmitting = false }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});

  if (questions.length === 0) return null;

  const currentQuestion = questions[currentStep];
  const progressPercent = Math.round(((currentStep + 1) / questions.length) * 100);

  const handleSelectOption = (option) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestion.id]: option,
    });
  };

  const handleSliderChange = (val) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestion.id]: parseInt(val, 10),
    });
  };

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const isCurrentQuestionAnswered = () => {
    const ans = selectedAnswers[currentQuestion.id];
    if (currentQuestion.type === 'slider') {
      return ans !== undefined;
    }
    return !!ans;
  };

  const handleComplete = () => {
    const answersArray = questions.map((q) => {
      let ansVal = selectedAnswers[q.id];
      if (ansVal === undefined && q.type === 'slider') {
        ansVal = 5; // Default slider fallback
      }
      return {
        questionId: q.id,
        questionText: q.questionText,
        answer: ansVal,
        weight: q.weight || 1,
      };
    });
    onSubmit(answersArray);
  };

  const currentValue = selectedAnswers[currentQuestion.id];

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-6 text-left select-none">
      {/* Header Info */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
          <span>Questionnaire Progress</span>
          <span>Question {currentStep + 1} of {questions.length}</span>
        </div>
        <div className="w-full bg-gray-150 dark:bg-surfaceDark-tertiary h-2 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Main Question Card with fade transition */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <GlassCard className="p-8 border-primary/10 shadow-glass flex flex-col gap-6" hoverable={false}>
            <div className="flex items-start gap-4">
              <span className="flex items-center justify-center bg-primary/10 text-primary font-bold w-9 h-9 rounded-xl shrink-0 text-sm">
                Q
              </span>
              <div className="flex flex-col gap-1.5 flex-1">
                <h2 className="text-base font-bold text-text dark:text-white leading-snug font-display">
                  {currentQuestion.questionText}
                </h2>
                {currentQuestion.tooltip && (
                  <div className="flex gap-2 items-start text-xs text-text-muted dark:text-gray-400 mt-2 bg-primary/5 p-3.5 rounded-2xl border border-primary/10">
                    <HelpCircle className="w-4.5 h-4.5 text-primary shrink-0 mt-0.5" />
                    <p className="leading-relaxed font-medium">{currentQuestion.tooltip}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Input Selection Options */}
            <div className="mt-4">
              {currentQuestion.type === 'slider' ? (
                <div className="flex flex-col gap-4">
                  <div className="flex justify-between items-center text-xs font-bold text-text-muted dark:text-gray-400">
                    <span>Mild / Low</span>
                    <span className="text-lg font-extrabold text-primary dark:text-primary-light">
                      {currentValue !== undefined ? currentValue : 5}
                    </span>
                    <span>Severe / High</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={currentValue !== undefined ? currentValue : 5}
                    onChange={(e) => handleSliderChange(e.target.value)}
                    className="w-full accent-primary bg-gray-150 dark:bg-surfaceDark-tertiary h-2 rounded-lg cursor-pointer"
                  />
                  <span className="text-[9px] text-gray-400 text-center uppercase tracking-widest font-bold">
                    Drag selector to rate severity from 1 to 10
                  </span>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {currentQuestion.options.map((opt) => {
                    const isSelected = currentValue === opt;
                    return (
                      <button
                        key={opt}
                        onClick={() => handleSelectOption(opt)}
                        className={`flex items-center justify-between w-full p-4 rounded-2xl border text-left text-xs font-bold transition-all duration-200 ${
                          isSelected
                            ? 'border-primary bg-primary/10 text-primary shadow-sm'
                            : 'border-primary/10 dark:border-surfaceDark-tertiary hover:bg-primary/5 text-text-muted dark:text-gray-300'
                        }`}
                      >
                        <span>{opt}</span>
                        {isSelected && (
                          <span className="p-0.5 bg-primary text-white rounded-full">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </GlassCard>
        </motion.div>
      </AnimatePresence>

      {/* Control Buttons */}
      <div className="flex items-center justify-between mt-2">
        <button
          onClick={handleBack}
          disabled={currentStep === 0 || isSubmitting}
          className="flex items-center gap-2 px-5 py-3 border border-primary/15 hover:border-primary/30 text-[10px] font-bold uppercase tracking-wider rounded-full bg-white dark:bg-surfaceDark-tertiary text-text-muted transition disabled:opacity-40 disabled:pointer-events-none"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        {currentStep === questions.length - 1 ? (
          <GradientButton
            variant="primary"
            onClick={handleComplete}
            disabled={!isCurrentQuestionAnswered() || isSubmitting}
            loading={isSubmitting}
            className="flex items-center gap-2 px-6 py-3 text-[10px] font-extrabold"
          >
            Complete Screening
          </GradientButton>
        ) : (
          <GradientButton
            variant="primary"
            onClick={handleNext}
            disabled={!isCurrentQuestionAnswered() || isSubmitting}
            icon={<ChevronRight className="w-4 h-4" />}
            iconPosition="right"
            className="flex items-center gap-2 px-6 py-3 text-[10px] font-extrabold"
          >
            Next
          </GradientButton>
        )}
      </div>
    </div>
  );
};

export default AssessmentStepper;
