import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Session API calls
export const sessionAPI = {
  uploadSession: (audioFile, patientName) => {
    const formData = new FormData();
    formData.append('audio', audioFile);
    formData.append('patientName', patientName);
    
    return api.post('/session/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getSessions: () => api.get('/session'),

  getSession: (sessionId) => api.get(`/session/${sessionId}`),

  getTranscript: (sessionId) => api.get(`/session/${sessionId}/transcript`),

  transcribeSession: (sessionId) => api.post(`/session/${sessionId}/transcribe`),

  injectTranscript: (sessionId, transcript) =>
    api.post(`/session/${sessionId}/inject-transcript`, { transcript }),

  chunkSession: (sessionId, chunkSize = 500, overlap = 100) =>
    api.post(`/session/${sessionId}/chunk`, { chunkSize, overlap }),

  embedSession: (sessionId) => api.post(`/session/${sessionId}/embed`),

  deleteSession: (sessionId) => api.delete(`/session/${sessionId}`),
};

// AI API calls
export const aiAPI = {
  askQuestion: (sessionId, question) =>
    api.post('/ai/ask', { sessionId, question }),

  getEmbeddings: (sessionId) => api.get(`/ai/embeddings/${sessionId}`),
};

export default api;
