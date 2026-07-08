import API_BASE_URL from './config';

export const fetchWithAuth = async (endpoint, options = {}) => {
  const token = localStorage.getItem('adminToken');
  const headers = {
    ...options.headers,
    'Authorization': `Bearer ${token}`
  };
  
  // Ensure Content-Type is set if body exists and it's not FormData
  if (options.body && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers
    });
    
    if (response.status === 401) {
      localStorage.removeItem('adminToken');
      window.location.href = '/login';
    }
    
    return response;
  } catch (err) {
    console.error("API Connection Error:", err);
    throw err;
  }
};
