import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useUserStore } from '../store';
import Toast from '../components/Toast';
import jobService from '../services/jobService';
import { fetchCompanies } from '../services/api';

const JobPostForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user, isAuthenticated } = useUserStore();
  const [isLoading, setIsLoading] = useState(false);
  const [industries, setIndustries] = useState([]);
  const [locations, setLocations] = useState([]);
  const [companies, setCompanies] = useState([]);
  const initialFormData = {
    title: '',
    company: '',
    companyName: '',
    location: '',
    type: 'full-time',
    industry: '',
    salary: {
      min: '',
      max: '',
      currency: 'VND',
      isNegotiable: false
    },
    description: '',
    requirements: '',
    benefits: '',
    skills: [''],
    experience: 'fresher',
    education: 'bachelor',
    deadline: '',
    contactInfo: {
      name: user?.profile?.name || '',
      email: user?.email || '',
      phone: user?.profile?.phone || ''
    }
  };
  const [formData, setFormData] = useState(initialFormData);
  const [jobStats, setJobStats] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      console.log('Checking auth...', { isAuthenticated, user });
      if (!isAuthenticated || !user) {
        console.log('Not authenticated or no user');
        Toast.error('Vui lòng đăng nhập để truy cập trang này');
        navigate('/login', { state: { returnUrl: window.location.pathname } });
        return;
      }

      if (user.role !== 'recruiter') {
        console.log('Not a recruiter');
        Toast.error('Bạn không có quyền truy cập trang này');
        navigate('/');
        return;
      }
      
      console.log('Auth check passed');
    };

    checkAuth();
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('Loading data...', { isAuthenticated, user });
        // Load companies
        const companiesResponse = await fetchCompanies();
        setCompanies(companiesResponse.data);

        // Load job if editing
        if (id) {
          setIsLoading(true);
          const [jobResponse, statsResponse] = await Promise.all([
            jobService.getJob(id),
            jobService.getJobStats(id)
          ]);

          // Ensure all required fields exist with proper structure
          const jobData = {
            ...initialFormData, // Start with initial data structure
            ...jobResponse.data,   // Override with API data
            salary: {
              min: jobResponse.data.salary?.min || '',
              max: jobResponse.data.salary?.max || '',
              currency: jobResponse.data.salary?.currency || 'VND',
              isNegotiable: jobResponse.data.salary?.isNegotiable || false
            },
            skills: jobResponse.data.skills || [''], // Ensure skills is an array with at least one empty string
            contactInfo: {
              name: jobResponse.data.contactInfo?.name || user?.profile?.name || '',
              email: jobResponse.data.contactInfo?.email || user?.email || '',
              phone: jobResponse.data.contactInfo?.phone || user?.profile?.phone || ''
            }
          };
          setFormData(jobData);
          setJobStats(statsResponse.data);
          setIsLoading(false);
        }
      } catch (error) {
        console.error('Error loading data:', error);
        Toast.error('Không thể tải dữ liệu. Vui lòng thử lại sau.');
      }
    };

    if (isAuthenticated && user) {
      loadData();
    }
  }, [id, isAuthenticated, user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleSkillChange = (index, value) => {
    const newSkills = [...formData.skills];
    newSkills[index] = value;
    setFormData(prev => ({ ...prev, skills: newSkills }));
  };

  const addSkill = () => {
    setFormData(prev => ({
      ...prev,
      skills: [...prev.skills, '']
    }));
  };

  const removeSkill = (index) => {
    const newSkills = formData.skills.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, skills: newSkills }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Form submitted');
    console.log('Current auth state:', { isAuthenticated, user });
    console.log('User object details:', {
      id: user?._id,
      userId: user?.id,
      role: user?.role,
      fullUser: user
    });
    
    if (!validateForm()) {
      console.log('Form validation failed');
      return;
    }

    if (!isAuthenticated || !user?._id) {
      console.log('No user ID found', { isAuthenticated, user });
      Toast.error('Vui lòng đăng nhập lại để thực hiện chức năng này');
      navigate('/login', { state: { returnUrl: window.location.pathname } });
      return;
    }

    try {
      setIsLoading(true);
      console.log('Current form data:', formData);

      // Ensure contactInfo is properly set
      const contactInfo = {
        name: formData.contactInfo.name || user.profile?.name || '',
        email: formData.contactInfo.email || user.email || '',
        phone: formData.contactInfo.phone || user.profile?.phone || ''
      };

      // Validate contact info before submitting
      if (!contactInfo.name || !contactInfo.email || !contactInfo.phone) {
        console.log('Contact info validation failed:', contactInfo);
        Toast.error('Vui lòng điền đầy đủ thông tin liên hệ');
        setIsLoading(false);
        return;
      }

      // First, create or get company
      let companyId = formData.company;
      if (!companyId) {
        try {
          const companyData = {
            name: formData.companyName || 'Unknown Company',
            description: 'Company description will be updated later.',
            industry: formData.industry,
            location: formData.location
          };
          const companyResponse = await jobService.createCompany(companyData);
          companyId = companyResponse.data._id;
        } catch (error) {
          console.error('Error creating company:', error);
          Toast.error('Không thể tạo công ty. Vui lòng thử lại sau.');
          setIsLoading(false);
          return;
        }
      }

      const jobData = {
        ...formData,
        company: companyId,
        skills: formData.skills.filter(skill => skill.trim() !== ''),
        salary: {
          ...formData.salary,
          min: formData.salary.min ? Number(formData.salary.min) : undefined,
          max: formData.salary.max ? Number(formData.salary.max) : undefined
        },
        contactInfo,
        recruiterId: user._id,
        status: 'active'
      };

      console.log('Submitting job data:', jobData);

      if (id) {
        console.log('Updating existing job...');
        const response = await jobService.updateJob(id, jobData);
        console.log('Job updated response:', response);
        Toast.success('Cập nhật tin tuyển dụng thành công');
        navigate('/jobs/manage');
      } else {
        console.log('Creating new job...');
        try {
          const response = await jobService.createJob(jobData);
          console.log('Job created response:', response);
          Toast.success('Đăng tin tuyển dụng thành công');
          if (response?.data?._id) {
            navigate(`/jobs/${response.data._id}`);
          } else {
            console.error('Missing job ID in response:', response);
            navigate('/jobs/manage');
          }
        } catch (error) {
          console.error('Error in createJob:', error);
          console.error('Error details:', {
            message: error.message,
            response: error.response,
            data: error.response?.data
          });
          throw error;
        }
      }
    } catch (error) {
      console.error('Error saving job:', error);
      const errorMessage = error.response?.data?.message || 
                         'Không thể lưu tin tuyển dụng. Vui lòng thử lại sau.';
      Toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = () => {
    console.log('Validating form...');
    console.log('Current form data:', formData);
    
    const requiredFields = ['title', 'location', 'description', 'requirements', 'benefits', 'deadline', 'education'];
    const missingFields = requiredFields.filter(field => !formData[field]);
    
    if (missingFields.length > 0) {
      console.log('Missing fields:', missingFields);
      Toast.error(`Vui lòng điền đầy đủ thông tin: ${missingFields.join(', ')}`);
      return false;
    }

    // Validate company
    if (!formData.company && !formData.companyName) {
      console.log('Missing company information');
      Toast.error('Vui lòng chọn công ty hoặc nhập tên công ty mới');
      return false;
    }

    // Validate industry
    if (!formData.industry) {
      console.log('Missing industry');
      Toast.error('Vui lòng chọn ngành nghề');
      return false;
    }

    // Validate education value
    const validEducation = ['high-school', 'bachelor', 'master', 'phd', 'other'];
    if (!validEducation.includes(formData.education)) {
      console.log('Invalid education value:', formData.education);
      Toast.error('Vui lòng chọn yêu cầu học vấn hợp lệ');
      return false;
    }

    // Validate contact info
    const { name, email, phone } = formData.contactInfo;
    if (!name || !email || !phone) {
      console.log('Missing contact info:', { name, email, phone });
      Toast.error('Vui lòng điền đầy đủ thông tin liên hệ (tên, email, số điện thoại)');
      return false;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log('Invalid email format:', email);
      Toast.error('Email không hợp lệ');
      return false;
    }

    // Validate phone format (allow international format)
    const phoneRegex = /^\+?[\d\s-]{10,}$/;
    if (!phoneRegex.test(phone.replace(/\s+/g, ''))) {
      console.log('Invalid phone format:', phone);
      Toast.error('Số điện thoại không hợp lệ');
      return false;
    }

    if (formData.salary.min && formData.salary.max) {
      if (Number(formData.salary.min) > Number(formData.salary.max)) {
        console.log('Invalid salary range:', formData.salary);
        Toast.error('Lương tối thiểu không thể lớn hơn lương tối đa');
        return false;
      }
    }

    const deadline = new Date(formData.deadline);
    const today = new Date();
    if (deadline < today) {
      console.log('Invalid deadline:', deadline);
      Toast.error('Hạn nộp hồ sơ không thể là ngày trong quá khứ');
      return false;
    }

    const filteredSkills = formData.skills.filter(skill => skill.trim() !== '');
    if (filteredSkills.length === 0) {
      console.log('No skills provided');
      Toast.error('Vui lòng nhập ít nhất một kỹ năng');
      return false;
    }

    console.log('Form validation passed');
    return true;
  };

  // Add job statistics section to the form
  const renderJobStats = () => {
    if (!id || !jobStats) return null;

    return (
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Thống kê tin tuyển dụng</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 p-4 rounded-md">
            <div className="text-sm text-blue-600">Tổng số ứng viên</div>
            <div className="text-2xl font-semibold text-blue-800">{jobStats.totalApplications}</div>
          </div>
          <div className="bg-green-50 p-4 rounded-md">
            <div className="text-sm text-green-600">Đã phỏng vấn</div>
            <div className="text-2xl font-semibold text-green-800">{jobStats.interviewedCount}</div>
          </div>
          <div className="bg-yellow-50 p-4 rounded-md">
            <div className="text-sm text-yellow-600">Chờ xử lý</div>
            <div className="text-2xl font-semibold text-yellow-800">{jobStats.pendingCount}</div>
          </div>
        </div>
        <div className="mt-4">
          <div className="text-sm text-gray-600 mb-2">Trạng thái tin tuyển dụng</div>
          <select
            value={formData.status}
            onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
            className="input-field"
          >
            <option value="active">Đang hiển thị</option>
            <option value="draft">Bản nháp</option>
            <option value="closed">Đã đóng</option>
          </select>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Đang tải...</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          {id ? 'Chỉnh sửa tin tuyển dụng' : 'Đăng tin tuyển dụng mới'}
        </h1>

        {renderJobStats()}

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700">
              Tiêu đề công việc *
            </label>
            <input
              type="text"
              id="title"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="company" className="block text-sm font-medium text-gray-700">
                Công ty *
              </label>
              <select
                id="company"
                name="company"
                value={formData.company}
                onChange={(e) => {
                  if (e.target.value === 'new') {
                    setFormData(prev => ({
                      ...prev,
                      company: '',
                      companyName: ''
                    }));
                  } else {
                    setFormData(prev => ({
                      ...prev,
                      company: e.target.value,
                      companyName: companies.find(c => c._id === e.target.value)?.name || ''
                    }));
                  }
                }}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="">Chọn công ty</option>
                {companies.map(company => (
                  <option key={company._id} value={company._id}>
                    {company.name}
                  </option>
                ))}
                <option value="new">+ Thêm công ty mới</option>
              </select>
            </div>

            {(!formData.company || formData.company === 'new') && (
              <div>
                <label htmlFor="companyName" className="block text-sm font-medium text-gray-700">
                  Tên công ty mới *
                </label>
                <input
                  type="text"
                  id="companyName"
                  name="companyName"
                  required
                  value={formData.companyName}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Nhập tên công ty mới"
                />
              </div>
            )}

            <div>
              <label htmlFor="location" className="block text-sm font-medium text-gray-700">
                Địa điểm *
              </label>
              <input
                type="text"
                id="location"
                name="location"
                required
                value={formData.location}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="type" className="block text-sm font-medium text-gray-700">
                Hình thức làm việc *
              </label>
              <select
                id="type"
                name="type"
                required
                value={formData.type}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="full-time">Toàn thời gian</option>
                <option value="part-time">Bán thời gian</option>
                <option value="contract">Hợp đồng</option>
                <option value="internship">Thực tập</option>
                <option value="remote">Làm việc từ xa</option>
                <option value="freelance">Freelance</option>
              </select>
            </div>

            <div>
              <label htmlFor="industry" className="block text-sm font-medium text-gray-700">
                Ngành nghề *
              </label>
              <select
                id="industry"
                name="industry"
                required
                value={formData.industry}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="">Chọn ngành nghề</option>
                <option value="it">Công nghệ thông tin</option>
                <option value="marketing">Marketing</option>
                <option value="sales">Kinh doanh / Bán hàng</option>
                <option value="finance">Tài chính / Kế toán</option>
                <option value="education">Giáo dục / Đào tạo</option>
                <option value="healthcare">Y tế / Chăm sóc sức khỏe</option>
                <option value="engineering">Kỹ thuật / Engineering</option>
                <option value="design">Thiết kế / Design</option>
                <option value="other">Khác</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="education" className="block text-sm font-medium text-gray-700">
                Yêu cầu học vấn *
              </label>
              <select
                id="education"
                name="education"
                required
                value={formData.education}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="high-school">Trung học phổ thông</option>
                <option value="bachelor">Đại học</option>
                <option value="master">Thạc sĩ</option>
                <option value="phd">Tiến sĩ</option>
                <option value="other">Khác</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="experience" className="block text-sm font-medium text-gray-700">
                Kinh nghiệm yêu cầu *
              </label>
              <select
                id="experience"
                name="experience"
                required
                value={formData.experience}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="intern">Thực tập sinh</option>
                <option value="fresher">Mới tốt nghiệp</option>
                <option value="junior">Junior (1-3 năm)</option>
                <option value="middle">Middle (3-5 năm)</option>
                <option value="senior">Senior (5-8 năm)</option>
                <option value="expert">Expert (8+ năm)</option>
              </select>
            </div>

            <div>
              <label htmlFor="salary.min" className="block text-sm font-medium text-gray-700">
                Lương tối thiểu
              </label>
              <input
                type="number"
                id="salary.min"
                name="salary.min"
                value={formData.salary.min}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="salary.max" className="block text-sm font-medium text-gray-700">
                Lương tối đa
              </label>
              <input
                type="number"
                id="salary.max"
                name="salary.max"
                value={formData.salary.max}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">
              Mô tả công việc *
            </label>
            <textarea
              id="description"
              name="description"
              required
              rows={5}
              value={formData.description}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="requirements" className="block text-sm font-medium text-gray-700">
              Yêu cầu ứng viên *
            </label>
            <textarea
              id="requirements"
              name="requirements"
              required
              rows={5}
              value={formData.requirements}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="benefits" className="block text-sm font-medium text-gray-700">
              Quyền lợi *
            </label>
            <textarea
              id="benefits"
              name="benefits"
              required
              rows={5}
              value={formData.benefits}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Kỹ năng yêu cầu *
              </label>
              <button
                type="button"
                onClick={addSkill}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                + Thêm kỹ năng
              </button>
            </div>
            <div className="space-y-2">
              {formData.skills.map((skill, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={skill}
                    onChange={(e) => handleSkillChange(index, e.target.value)}
                    className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    placeholder="Nhập kỹ năng..."
                  />
                  {formData.skills.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSkill(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Xóa
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="deadline" className="block text-sm font-medium text-gray-700">
              Hạn nộp hồ sơ *
            </label>
            <input
              type="date"
              id="deadline"
              name="deadline"
              required
              value={formData.deadline}
              min={new Date().toISOString().split('T')[0]}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Thông tin liên hệ *</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label htmlFor="contactInfo.name" className="block text-sm font-medium text-gray-700">
                  Tên người liên hệ *
                </label>
                <input
                  type="text"
                  id="contactInfo.name"
                  name="contactInfo.name"
                  required
                  value={formData.contactInfo.name}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="contactInfo.email" className="block text-sm font-medium text-gray-700">
                  Email liên hệ *
                </label>
                <input
                  type="email"
                  id="contactInfo.email"
                  name="contactInfo.email"
                  required
                  value={formData.contactInfo.email}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="contactInfo.phone" className="block text-sm font-medium text-gray-700">
                  Số điện thoại *
                </label>
                <input
                  type="tel"
                  id="contactInfo.phone"
                  name="contactInfo.phone"
                  required
                  value={formData.contactInfo.phone}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/jobs/manage')}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? 'Đang lưu...' : id ? 'Cập nhật' : 'Đăng tin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JobPostForm; 