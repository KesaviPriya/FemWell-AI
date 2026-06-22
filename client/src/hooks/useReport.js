import { useDispatch, useSelector } from 'react-redux';
import {
  reportOperationStart,
  fetchReportsSuccess,
  uploadReportSuccess,
  deleteReportSuccess,
  reportOperationFailure
} from '../store/slices/reportSlice.js';
import api from '../services/api.js';

/**
 * Hook providing medical report upload, fetch, and deletion actions.
 */
export const useReport = () => {
  const dispatch = useDispatch();
  const { reports, currentReport, loading, error } = useSelector((state) => state.report);

  /**
   * Upload lab report PDF or image with form-data.
   */
  const uploadMedicalReport = async (formData) => {
    dispatch(reportOperationStart());
    try {
      const res = await api.post('/report/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      const reportData = res.data.data;
      dispatch(uploadReportSuccess(reportData));
      return reportData;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to upload report file.';
      dispatch(reportOperationFailure(errMsg));
      throw new Error(errMsg);
    }
  };

  /**
   * Load all reports owned by the logged-in user.
   */
  const loadReports = async () => {
    dispatch(reportOperationStart());
    try {
      const res = await api.get('/report');
      dispatch(fetchReportsSuccess(res.data.data));
      return res.data.data;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to load report list.';
      dispatch(reportOperationFailure(errMsg));
      throw new Error(errMsg);
    }
  };

  /**
   * Delete report from platform logs.
   */
  const deleteReportRecord = async (id) => {
    dispatch(reportOperationStart());
    try {
      await api.delete(`/report/${id}`);
      dispatch(deleteReportSuccess(id));
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to delete report log.';
      dispatch(reportOperationFailure(errMsg));
      throw new Error(errMsg);
    }
  };

  return {
    reports,
    currentReport,
    loading,
    error,
    uploadMedicalReport,
    loadReports,
    deleteReportRecord
  };
};

export default useReport;
