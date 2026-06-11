import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  register: (username: string, email: string, password: string) =>
    api.post('/auth/register', { username, email, password }),
  
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  
  getCurrentUser: () => api.get('/auth/me'),
};

export const messageService = {
  sendMessage: (receiverId: string, content: string) =>
    api.post('/messages', { receiverId, content }),
  
  getMessages: (receiverId: string, page?: number, limit?: number) =>
    api.get(`/messages/${receiverId}`, { params: { page, limit } }),
  
  getConversations: () =>
    api.get('/messages/conversations'),
  
  markAsRead: (messageId: string) =>
    api.put(`/messages/${messageId}/read`),
  
  deleteMessage: (messageId: string) =>
    api.delete(`/messages/${messageId}`),
};

export const voiceNoteService = {
  sendVoiceNote: (receiverId: string, formData: FormData) =>
    api.post('/voice-notes', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),
  
  downloadVoiceNote: (filename: string) =>
    api.get(`/voice-notes/${filename}`, { responseType: 'blob' }),
  
  deleteVoiceNote: (messageId: string) =>
    api.delete(`/voice-notes/${messageId}`),
};

export default api;
