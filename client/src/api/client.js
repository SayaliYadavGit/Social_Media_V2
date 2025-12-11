import axios from 'axios';
import APP_CONFIG from '../config.js';

const api = axios.create({
  baseURL: APP_CONFIG.apiUrl,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 30000 // 30 seconds
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`🌐 ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`✅ Response from ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('Response error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

/**
 * Send a query to the AI
 */
export async function sendQuery(query) {
  try {
    const response = await api.post('/api/chat/query', { query });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to send query');
  }
}

/**
 * Upload files
 */
export async function uploadFiles(files) {
  try {
    const formData = new FormData();
    Array.from(files).forEach(file => {
      formData.append('files', file);
    });
    
    const response = await api.post('/api/chat/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to upload files');
  }
}

/**
 * Get uploaded files info
 */
export async function getFilesInfo() {
  try {
    const response = await api.get('/api/chat/files');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to get files info');
  }
}

/**
 * Clear all uploaded files
 */
export async function clearFiles() {
  try {
    const response = await api.delete('/api/chat/files');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to clear files');
  }
}

/**
 * Health check
 */
export async function healthCheck() {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    return { status: 'error', message: error.message };
  }
}

export default api;
