import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../../hooks/useAssessment.js';
import AssessmentStepper from '../../components/assessment/AssessmentStepper.jsx';
import Loader from '../../components/common/Loader.jsx';
import Toast from '../../components/common/Toast.jsx';
import { ArrowLeft } from 'lucide-react';

export const EndometrialAssessment = () => {
  const { loadQuestions, submitAnswers, loading } = useAssessment();
  const [questions, setQuestions] = useState([]);
  const navigate = useNavigate();
  
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const qList = await loadQuestions('ENDOMETRIAL');
        setQuestions(qList);
      } catch (err) {
        setToastMessage(err.message || 'Failed to load Endometrial Cancer screening questions.');
        setToastType('danger');
      }
    };
    fetchQuestions();
  }, []);

  const handleSubmit = async (answersArray) => {
    try {
      const result = await submitAnswers('ENDOMETRIAL', answersArray);
      navigate(`/assessment/result/${result._id}`);
    } catch (err) {
      setToastMessage(err.message || 'Failed to process screening.');
      setToastType('danger');
    }
  };

  return (
    <div className="flex flex-col gap-6 text-left select-none">
      {toastMessage && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setToastMessage('')}
        />
      )}

      {/* Header and Go Back */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/assessment')}
          className="p-2.5 rounded-2xl border border-gray-100 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary text-gray-500 hover:text-primary transition shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Preventative Screening</span>
          <h2 className="text-lg font-bold text-gray-800 dark:text-white mt-0.5">
            Endometrial Cancer Screening
          </h2>
        </div>
      </div>

      {loading && questions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3">
          <Loader size="lg" />
          <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Constructing Screening Questionnaire...</span>
        </div>
      ) : (
        <AssessmentStepper
          questions={questions}
          onSubmit={handleSubmit}
          isSubmitting={loading}
        />
      )}
    </div>
  );
};

export default EndometrialAssessment;
