import axios from 'axios';

// Cấu hình API URL dựa trên môi trường
const API_URL = 'http://localhost:5001/api';
const SOCKET_URL = 'http://localhost:5001';

// Helper function for development logging
const isDevelopment = process.env.NODE_ENV === 'development';
const devLog = (...args) => {
  if (isDevelopment) {
    console.log(...args);
  }
};

const devError = (...args) => {
  if (isDevelopment) {
    console.error(...args);
  }
};

// Helper function to handle API errors
const handleError = (error) => {
  devError('API Error:', error);

  if (error.response) {
    const message = error.response.data?.message || 'Có lỗi xảy ra';
    throw new Error(message);
  } else if (error.request) {
    throw new Error('Không thể kết nối đến server');
  } else {
    throw new Error('Lỗi khi gửi yêu cầu');
  }
};

// Cấu hình axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Thêm interceptor để tự động thêm token vào header
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    devLog('Request:', {
      url: config.url,
      method: config.method,
      data: config.data,
      headers: config.headers,
    });
    return config;
  },
  (error) => {
    devError('Request Error:', error);
    return Promise.reject(error);
  }
);

// Thêm interceptor để xử lý lỗi
api.interceptors.response.use(
  (response) => {
    devLog('Response:', {
      url: response.config.url,
      status: response.status,
      data: response.data,
    });
    return response;
  },
  async (error) => {
    devError('Response Error:', {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });

    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Authentication
export const login = async (credentials) => {
  try {
    devLog('Attempting login with:', { email: credentials.email });
    const response = await api.post('/auth/login', credentials);
    devLog('Login response:', response.data);

    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response;
  } catch (error) {
    throw handleError(error);
  }
};

export const register = async (userData) => {
  try {
    devLog('Attempting registration with:', { email: userData.email, role: userData.role });
    const response = await api.post('/auth/register', userData);
    devLog('Registration response:', response.data);

    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response;
  } catch (error) {
    throw handleError(error);
  }
};

export const verifyToken = async () => {
  try {
    devLog('Verifying token...');
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('No token found');
    }
    const response = await api.get('/auth/me');
    devLog('Token verification response:', response.data);
    return response;
  } catch (error) {
    throw handleError(error);
  }
};

// Jobs
export const fetchJobs = (params) => api.get('/jobs', { params });
export const fetchJobById = (id) => api.get(`/jobs/${id}`);
export const createJob = async (jobData) => {
  try {
    const response = await api.post('/jobs', jobData);
    return response.data;
  } catch (error) {
    throw handleError(error);
  }
};

export const updateJob = async (id, jobData) => {
  try {
    devLog('Updating job:', { id, data: jobData });
    const response = await api.put(`/jobs/${id}`, jobData);
    devLog('Job updated:', response.data);
    return response;
  } catch (error) {
    throw handleError(error);
  }
};

export const deleteJob = (id) => api.delete(`/jobs/${id}`);
export const fetchJobsHighlighted = () => api.get('/jobs/highlighted');
export const fetchRecruiterJobs = () => api.get('/jobs/recruiter/myjobs');

// Companies
export const fetchCompanies = (params) => api.get('/companies', { params });
export const fetchCompanyById = (id) => api.get(`/companies/${id}`);
export const fetchCompanyDetail = (id) => api.get(`/companies/${id}`);
export const fetchCompanyJobs = (companyId) => api.get(`/jobs/company/${companyId}`);
export const fetchTopCompanies = () => api.get('/companies/top');
export const createCompany = (companyData) => api.post('/companies', companyData);
export const updateCompany = (id, companyData) => api.put(`/companies/${id}`, companyData);

// CVs
export const fetchCVs = () => api.get('/cvs');
export const fetchUserCVs = () => api.get('/cvs');
export const fetchCVById = (id) => api.get(`/cvs/${id}`);
export const createCV = (cvData) => api.post('/cvs', cvData);
export const updateCV = (id, cvData) => api.put(`/cvs/${id}`, cvData);
export const deleteCV = (id) => api.delete(`/cvs/${id}`);

// Applications
export const fetchApplications = async () => {
  try {
    devLog('Fetching applications...');
    const response = await api.get('/applications');
    devLog('Applications response:', response);

    if (!response || !response.data) {
      throw new Error('Invalid response format');
    }

    if (response.data.success === false) {
      throw new Error(response.data.message || 'API error');
    }

    if (!Array.isArray(response.data.data)) {
      throw new Error('Invalid data format');
    }

    devLog('Applications loaded successfully:', {
      total: response.data.data.length,
      metadata: response.data.metadata,
    });

    return response.data;
  } catch (error) {
    throw handleError(error);
  }
};

export const fetchRecruiterApplications = () => api.get('/applications/recruiter');
export const fetchApplicationStatus = (jobId) => api.get(`/applications/status/${jobId}`);
export const updateApplicationStatus = async (applicationId, status) => {
  try {
    const response = await api.put(`/applications/${applicationId}/status`, { status });
    return response.data;
  } catch (error) {
    throw handleError(error);
  }
};
export const applyForJob = (jobId, data) => api.post(`/applications`, { jobId, ...data });

// Profile
export const updateProfile = async (profileData) => {
  try {
    devLog('Updating profile:', profileData);
    const response = await api.put('/users/profile', profileData);
    devLog('Profile updated:', response.data);
    return response;
  } catch (error) {
    throw handleError(error);
  }
};

export const uploadAvatar = async (formData) => {
  try {
    devLog('Uploading avatar...');
    const response = await api.post('/users/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    devLog('Avatar uploaded:', response.data);
    return response;
  } catch (error) {
    throw handleError(error);
  }
};

// Metadata
export const fetchIndustries = () => api.get('/metadata/industries');
export const fetchLocations = () => api.get('/metadata/locations');

// Messages
export const fetchMessages = (jobId) => api.get(`/messages/${jobId}`);
export const sendMessage = (data) => api.post('/messages', data);
export const markMessagesAsRead = (messageIds) => api.put('/messages/read', { messageIds });

// Notifications
export const fetchNotifications = () => api.get('/notifications');
export const markNotificationsAsRead = (notificationIds) => api.put('/notifications/read', { notificationIds });
export const deleteNotifications = (notificationIds) => api.delete('/notifications', { data: { notificationIds } });

// Job Recommendations
export const getRecommendedJobs = () => api.get('/jobs/recommended');
export const getRecommendedJobsFromCV = (cvId) => api.get(`/jobs/recommended/cv/${cvId}`);
export const getRecommendedJobsFromHistory = () => api.get('/jobs/recommended/history');

export default api;