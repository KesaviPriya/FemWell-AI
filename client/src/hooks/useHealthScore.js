import { useState } from 'react';
import api from '../services/api.js';

/**
 * Hook to retrieve user Health Score metrics.
 */
export const useHealthScore = () => {
  const [scoreData, setScoreData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchScore = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/user/health-score');
      setScoreData(res.data.data);
      return res.data.data;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch health score metrics.';
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return {
    scoreData,
    loading,
    error,
    fetchScore
  };
};

export default useHealthScore;
