import { useDispatch, useSelector } from 'react-redux';
import {
  fetchStart,
  fetchHistorySuccess,
  fetchQuestionsSuccess,
  submitSuccess,
  operationFailure
} from '../store/slices/assessmentSlice.js';
import api from '../services/api.js';

/**
 * Hook providing risk assessment and questionnaires loading actions.
 */
export const useAssessment = () => {
  const dispatch = useDispatch();
  const { history, questions, currentAssessment, loading, error } = useSelector(
    (state) => state.assessment
  );

  /**
   * Load standard questions bank for a specific condition.
   */
  const loadQuestions = async (conditionType) => {
    dispatch(fetchStart());
    try {
      const res = await api.get(`/assessment/questions/${conditionType}`);
      dispatch(fetchQuestionsSuccess(res.data.data));
      return res.data.data;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch question sets.';
      dispatch(operationFailure(errMsg));
      throw new Error(errMsg);
    }
  };

  /**
   * Submit questionnaire screening answers.
   */
  const submitAnswers = async (conditionType, answers) => {
    dispatch(fetchStart());
    try {
      const res = await api.post('/assessment/submit', { conditionType, answers });
      const { assessment } = res.data.data;
      dispatch(submitSuccess(assessment));
      return assessment;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to submit screening answers.';
      dispatch(operationFailure(errMsg));
      throw new Error(errMsg);
    }
  };

  /**
   * Fetch previous risk assessment history logs.
   */
  const loadHistory = async () => {
    dispatch(fetchStart());
    try {
      const res = await api.get('/assessment/history');
      dispatch(fetchHistorySuccess(res.data.data));
      return res.data.data;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to load assessment history logs.';
      dispatch(operationFailure(errMsg));
      throw new Error(errMsg);
    }
  };

  return {
    history,
    questions,
    currentAssessment,
    loading,
    error,
    loadQuestions,
    submitAnswers,
    loadHistory
  };
};

export default useAssessment;
