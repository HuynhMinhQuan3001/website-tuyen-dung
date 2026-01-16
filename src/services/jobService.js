import api from './api';

const jobService = {
  async getRecruiterJobs() {
    const response = await api.get('/jobs/recruiter/myjobs');
    return response;
  },

  async getJob(id) {
    const response = await api.get(`/jobs/${id}`);
    return response;
  },

  async getJobStats(id) {
    const response = await api.get(`/jobs/${id}/stats`);
    return response;
  },

  async createJob(jobData) {
    const response = await api.post('/jobs', jobData);
    return response;
  },

  async updateJob(id, jobData) {
    const response = await api.put(`/jobs/${id}`, jobData);
    return response;
  },

  async deleteJob(id) {
    const response = await api.delete(`/jobs/${id}`);
    return response;
  },

  async searchJobs(params) {
    const response = await api.get('/jobs', { params });
    return response;
  },

  async createCompany(companyData) {
    const response = await api.post('/companies', companyData);
    return response;
  },

  async getCompanies() {
    const response = await api.get('/companies');
    return response;
  }
};

export default jobService; 