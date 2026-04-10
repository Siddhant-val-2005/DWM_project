import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 30000,
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============================================================
// AUTH
// ============================================================
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  me: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
};

// ============================================================
// COURSES
// ============================================================
export const coursesAPI = {
  getAll: (params?: any) => api.get('/courses', { params }),
  getMy: () => api.get('/courses/my'),
  getById: (id: string) => api.get(`/courses/${id}`),
  create: (data: any) => api.post('/courses', data),
  update: (id: string, data: any) => api.put(`/courses/${id}`, data),
  enroll: (id: string) => api.post(`/courses/${id}/enroll`),
  addLesson: (courseId: string, data: any) => api.post(`/courses/${courseId}/lessons`, data),
  completeLesson: (courseId: string, lessonId: string, timeSpent: number) =>
    api.post(`/courses/${courseId}/lessons/${lessonId}/complete`, { timeSpent }),
};

// ============================================================
// QUIZZES
// ============================================================
export const quizzesAPI = {
  getByCourse: (courseId: string) => api.get(`/quizzes/course/${courseId}`),
  getById: (id: string) => api.get(`/quizzes/${id}`),
  create: (data: any) => api.post('/quizzes', data),
  addQuestion: (quizId: string, data: any) => api.post(`/quizzes/${quizId}/questions`, data),
  submit: (quizId: string, answers: any, timeTaken: number) =>
    api.post(`/quizzes/${quizId}/submit`, { answers, timeTakenSeconds: timeTaken }),
  getResults: (quizId: string) => api.get(`/quizzes/${quizId}/results`),
};

// ============================================================
// ASSIGNMENTS
// ============================================================
export const assignmentsAPI = {
  getByCourse: (courseId: string) => api.get(`/assignments/course/${courseId}`),
  create: (data: any) => api.post('/assignments', data),
  submit: (id: string, data: any) => api.post(`/assignments/${id}/submit`, data),
  grade: (submissionId: string, score: number, feedback: string) =>
    api.put(`/assignments/submissions/${submissionId}/grade`, { score, feedback }),
  getSubmissions: (assignmentId: string) => api.get(`/assignments/${assignmentId}/submissions`),
};

// ============================================================
// ANALYTICS
// ============================================================
export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getCourseAnalytics: (courseId: string) => api.get(`/analytics/course/${courseId}`),
  getStudentGrades: (studentId: string) => api.get(`/analytics/student/${studentId}/grades`),
};

// ============================================================
// IMAGES
// ============================================================
export const imagesAPI = {
  upload: (formData: FormData) => api.post('/images/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getMy: () => api.get('/images/my'),
};

// ============================================================
// INTEGRATIONS
// ============================================================
export const integrationsAPI = {
  getCanvaAuthUrl: () => api.get('/integrations/canva/auth-url'),
  getCanvaDesigns: () => api.get('/integrations/canva/designs'),
  embedCanva: (data: any) => api.post('/integrations/canva/embed', data),
  embedKahoot: (data: any) => api.post('/integrations/kahoot/embed', data),
  embedPadlet: (data: any) => api.post('/integrations/padlet/embed', data),
  getCourseEmbeds: (courseId: string) => api.get(`/integrations/course/${courseId}`),
};

export default api;
