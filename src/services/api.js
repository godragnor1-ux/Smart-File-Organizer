import axios from 'axios';

// Create Axios Instance with base configuration
const apiClient = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Axios Response Interceptor for unified error handling
apiClient.interceptors.response.use(
  (response) => {
    if (response.data && response.data.success !== undefined) {
      if (!response.data.success) {
        return Promise.reject(new Error(response.data.message || 'API request failed'));
      }
      return response.data.data;
    }
    return response.data;
  },
  (error) => {
    const errorMsg = error.response?.data?.message || error.message || 'Network communication error';
    console.error(`[Axios API Error]: ${error.config?.url}`, errorMsg);
    return Promise.reject(new Error(errorMsg));
  }
);

// Unified API Client for all modules
export const api = {
  // Module 1: File Analytics Dashboard
  getAnalytics: () => apiClient.get('/analytics'),

  // Module 2: Local Directory Scanner
  triggerScan: (targetPath, computeHashes = true) => 
    apiClient.post('/scan', { targetPath, computeHashes, maxDepth: 10 }),
  getScanHistory: () => apiClient.get('/scan/history'),

  // Module 3: File Explorer & Regex Search Engine
  getAllFiles: () => apiClient.get('/files'),
  searchFiles: (query) => apiClient.post('/search', query),

  // Module 4: Cryptographic Duplicate File Cleaner
  getDuplicates: () => apiClient.get('/duplicates'),
  deleteDuplicates: (filePaths) => apiClient.delete('/duplicates', { data: filePaths }),

  // Module 5: Batch Renamer & Folder Auto-Sorter
  previewRename: (ruleData) => apiClient.post('/rename/preview', ruleData),
  applyRename: (ruleData) => apiClient.post('/rename', ruleData),
  undoRename: (batchId = '') => apiClient.post(`/rename/undo${batchId ? `?batchId=${batchId}` : ''}`),
  autoSort: (organizeData) => apiClient.post('/organize/auto-sort', organizeData),

  // Advanced Features: AI Suggestions, Smart Recommendations & Junk Cleaner
  getAISuggestions: () => apiClient.get('/ai/suggestions'),
  getRecommendations: () => apiClient.get('/recommendations'),
  scanJunkFiles: () => apiClient.get('/junk/scan'),
  cleanJunkFiles: () => apiClient.delete('/junk/clean'),
};
