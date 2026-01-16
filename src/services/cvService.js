import api from './api';

const cvService = {
  // Lấy danh sách CV của người dùng
  getUserCVs: async () => {
    try {
      const response = await api.get('/cvs');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Lấy chi tiết một CV
  getCV: async (id) => {
    try {
      const response = await api.get(`/cvs/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Tạo CV mới
  createCV: async (cvData) => {
    try {
      const response = await api.post('/cvs', cvData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Cập nhật CV
  updateCV: async (id, cvData) => {
    try {
      const response = await api.put(`/cvs/${id}`, cvData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Xóa CV
  deleteCV: async (id) => {
    try {
      const response = await api.delete(`/cvs/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

export default cvService; 