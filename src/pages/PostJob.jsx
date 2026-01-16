import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../store';
import { createJob } from '../services/api';
import Toast from '../components/Toast';

const PostJob = () => {
  const { user } = useUserStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    location: '',
    type: 'fulltime',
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
      name: '',
      email: '',
      phone: ''
    }
  });

  useEffect(() => {
    // Kiểm tra quyền truy cập
    if (!user) {
      Toast.error('Vui lòng đăng nhập để sử dụng tính năng này');
      navigate('/login');
      return;
    }

    if (user.role !== 'recruiter') {
      Toast.error('Chỉ nhà tuyển dụng mới có thể đăng tin');
      navigate('/');
      return;
    }

    // Tự động điền thông tin liên hệ từ profile
    if (user.profile) {
      setFormData(prev => ({
        ...prev,
        contactInfo: {
          name: user.profile.name || '',
          email: user.email || '',
          phone: user.profile.phone || ''
        }
      }));
    }
  }, [user, navigate]);

  const handleInputChange = (e) => {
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
    
    try {
      setLoading(true);

      // Validate salary
      if (formData.salary.min && formData.salary.max && 
          Number(formData.salary.min) > Number(formData.salary.max)) {
        Toast.error('Lương tối thiểu không thể lớn hơn lương tối đa');
        return;
      }

      // Validate deadline
      const deadline = new Date(formData.deadline);
      const today = new Date();
      if (deadline < today) {
        Toast.error('Hạn nộp hồ sơ không thể là ngày trong quá khứ');
        return;
      }

      // Lọc bỏ các kỹ năng trống
      const filteredSkills = formData.skills.filter(skill => skill.trim() !== '');
      if (filteredSkills.length === 0) {
        Toast.error('Vui lòng nhập ít nhất một kỹ năng');
        return;
      }
      
      const jobData = {
        ...formData,
        skills: filteredSkills,
        salary: {
          ...formData.salary,
          min: formData.salary.min ? Number(formData.salary.min) : undefined,
          max: formData.salary.max ? Number(formData.salary.max) : undefined
        }
      };

      const response = await createJob(jobData);
      Toast.success('Đăng tin tuyển dụng thành công');
      navigate(`/jobs/${response.data._id}`);
    } catch (error) {
      console.error('Error posting job:', error);
      const errorMessage = error.response?.data?.message || 
                         'Không thể đăng tin tuyển dụng. Vui lòng thử lại sau.';
      Toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Đăng tin tuyển dụng</h2>
          <p className="mt-1 text-sm text-gray-600">
            Điền thông tin chi tiết về vị trí tuyển dụng
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Thông tin cơ bản */}
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">Thông tin cơ bản</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Tiêu đề công việc</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Ví dụ: Frontend Developer, UI/UX Designer..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Tên công ty</label>
                <input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Địa điểm</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Ví dụ: Hà Nội, Hồ Chí Minh..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Loại công việc</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                >
                  <option value="fulltime">Toàn thời gian</option>
                  <option value="parttime">Bán thời gian</option>
                  <option value="contract">Hợp đồng</option>
                  <option value="internship">Thực tập</option>
                  <option value="remote">Làm việc từ xa</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Yêu cầu kinh nghiệm</label>
                <select
                  name="experience"
                  value={formData.experience}
                  onChange={handleInputChange}
                  required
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
                <label className="block text-sm font-medium text-gray-700">Yêu cầu học vấn</label>
                <select
                  name="education"
                  value={formData.education}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                >
                  <option value="high_school">THPT</option>
                  <option value="college">Cao đẳng</option>
                  <option value="bachelor">Đại học</option>
                  <option value="master">Thạc sĩ</option>
                  <option value="phd">Tiến sĩ</option>
                  <option value="none">Không yêu cầu</option>
                </select>
              </div>
            </div>
          </div>

          {/* Mức lương */}
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">Mức lương</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Lương tối thiểu</label>
                <input
                  type="number"
                  name="salary.min"
                  value={formData.salary.min}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Ví dụ: 10000000"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Lương tối đa</label>
                <input
                  type="number"
                  name="salary.max"
                  value={formData.salary.max}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Ví dụ: 20000000"
                  min="0"
                />
              </div>
              <div className="md:col-span-2">
                <label className="inline-flex items-center">
                  <input
                    type="checkbox"
                    name="salary.isNegotiable"
                    checked={formData.salary.isNegotiable}
                    onChange={handleInputChange}
                    className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                  <span className="ml-2">Thương lượng</span>
                </label>
              </div>
            </div>
          </div>

          {/* Mô tả và yêu cầu */}
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">Mô tả và yêu cầu</h3>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Mô tả công việc</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows="4"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Mô tả chi tiết về công việc..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Yêu cầu công việc</label>
                <textarea
                  name="requirements"
                  value={formData.requirements}
                  onChange={handleInputChange}
                  required
                  rows="4"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Liệt kê các yêu cầu cần thiết..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Quyền lợi</label>
                <textarea
                  name="benefits"
                  value={formData.benefits}
                  onChange={handleInputChange}
                  required
                  rows="4"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Mô tả các quyền lợi khi làm việc..."
                />
              </div>
            </div>
          </div>

          {/* Kỹ năng */}
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Kỹ năng yêu cầu</h3>
              <button
                type="button"
                onClick={addSkill}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                + Thêm kỹ năng
              </button>
            </div>
            <div className="space-y-4">
              {formData.skills.map((skill, index) => (
                <div key={index} className="flex items-center gap-4">
                  <input
                    type="text"
                    value={skill}
                    onChange={(e) => handleSkillChange(index, e.target.value)}
                    className="flex-1 mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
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

          {/* Thông tin liên hệ */}
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">Thông tin liên hệ</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Tên người liên hệ</label>
                <input
                  type="text"
                  name="contactInfo.name"
                  value={formData.contactInfo.name}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  name="contactInfo.email"
                  value={formData.contactInfo.email}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Số điện thoại</label>
                <input
                  type="tel"
                  name="contactInfo.phone"
                  value={formData.contactInfo.phone}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Hạn nộp hồ sơ</label>
                <input
                  type="date"
                  name="deadline"
                  value={formData.deadline}
                  onChange={handleInputChange}
                  required
                  min={new Date().toISOString().split('T')[0]}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {loading ? 'Đang đăng tin...' : 'Đăng tin tuyển dụng'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostJob; 