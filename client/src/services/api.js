import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true // Required to send HTTP-only refresh cookies automatically
});

// Request Interceptor: Attach access token from local state/storage
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('accessToken') || localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Capture expired access tokens, silently refresh, and retry
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Trigger refresh cycle only on 401 Unauthorized responses where we haven't already retried
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        console.log('[API] Access token expired. Attempting silent token refresh...');
        const res = await axios.post('/api/v1/auth/refresh-token', {}, { withCredentials: true });
        
        const { accessToken } = res.data.data;
        
        // Save new token
        sessionStorage.setItem('accessToken', accessToken);
        
        // Retry the original failed request with the new token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        console.error('[API] Session expired. Redirecting to login.');
        sessionStorage.removeItem('accessToken');
        localStorage.removeItem('accessToken');
        
        // Only redirect in actual browser environment if we are not on login/register already
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
          window.location.href = '/login?expired=true';
        }
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
