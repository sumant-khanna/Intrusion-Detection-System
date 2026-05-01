import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  timeout: 10000,
});

export const cameraAPI = {
  list:   ()         => API.get('/api/cameras/'),
  add:    (data)     => API.post('/api/cameras/', data),
  remove: (id)       => API.delete(`/api/cameras/${id}`),
  start:  (id)       => API.post(`/api/cameras/${id}/start`),
  stop:   (id)       => API.post(`/api/cameras/${id}/stop`),
  status: (id)       => API.get(`/api/cameras/${id}/status`),
};

export const eventsAPI = {
  list:   (params)   => API.get('/api/events/', { params }),
  stats:  ()         => API.get('/api/events/stats'),
  update: (id, data) => API.patch(`/api/events/${id}`, data),
  delete: (id)       => API.delete(`/api/events/${id}`),
};

export const alertsAPI = {
  list:        (params) => API.get('/api/alerts/', { params }),
  unreadCount: ()       => API.get('/api/alerts/unread-count'),
  markRead:    (id)     => API.post(`/api/alerts/${id}/read`),
  markAllRead: ()       => API.post('/api/alerts/read-all'),
  delete:      (id)     => API.delete(`/api/alerts/${id}`),
};

export const detectionAPI = {
  status:       ()   => API.get('/api/detection/status'),
  analyse:      (id) => API.get(`/api/detection/analyse/${id}`),
  streamUrl:    (id) => `${API.defaults.baseURL}/api/detection/stream/${id}`,
};

export const healthAPI = {
  check: () => API.get('/api/health'),
};

export default API;
