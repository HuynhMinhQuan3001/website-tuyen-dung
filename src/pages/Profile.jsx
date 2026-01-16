import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../store';
import { updateProfile, uploadAvatar, fetchUserCVs, fetchCVById } from '../services/api';
import Toast from '../components/Toast';

const Profile = () => {
  const { user, updateUser } = useUserStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [cvs, setCvs] = useState([]);
  const [selectedCvId, setSelectedCvId] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    title: '',
    bio: '',
    skills: '',
    education: '',
    experience: '',
    dateOfBirth: '',
    gender: '',
    nationality: '',
    languages: [],
    socialLinks: {
      linkedin: '',
      github: '',
      portfolio: ''
    },
    professionalSummary: '',
    certifications: []
  });
  const [avatar, setAvatar] = useState(null);
  const [previewAvatar, setPreviewAvatar] = useState('');

  useEffect(() => {
    if (!user) {
      Toast.error('Vui lòng đăng nhập để xem hồ sơ');
      navigate('/login');
      return;
    }

    // Populate form with user data
    setFormData({
      name: user.profile?.name || '',
      phone: user.profile?.phone || '',
      address: user.profile?.address || '',
      title: user.profile?.title || '',
      bio: user.profile?.bio || '',
      skills: user.profile?.skills || '',
      education: user.profile?.education || '',
      experience: user.profile?.experience || '',
      dateOfBirth: user.profile?.dateOfBirth || '',
      gender: user.profile?.gender || '',
      nationality: user.profile?.nationality || '',
      languages: user.profile?.languages || [],
      socialLinks: {
        linkedin: user.profile?.socialLinks?.linkedin || '',
        github: user.profile?.socialLinks?.github || '',
        portfolio: user.profile?.socialLinks?.portfolio || ''
      },
      professionalSummary: user.profile?.professionalSummary || '',
      certifications: user.profile?.certifications || []
    });
    setPreviewAvatar(user.profile?.avatar || '/default-avatar.png');

    // Load user's CVs
    loadUserCVs();
  }, [user, navigate]);

  const loadUserCVs = async () => {
    try {
      const response = await fetchUserCVs();
      setCvs(response.data);
    } catch (error) {
      console.error('Error loading CVs:', error);
      Toast.error('Không thể tải danh sách CV');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(file);
      setPreviewAvatar(URL.createObjectURL(file));
    }
  };

  const handleCVSelect = async (e) => {
    const cvId = e.target.value;
    setSelectedCvId(cvId);

    if (!cvId) return;

    try {
      const response = await fetchCVById(cvId);
      const cv = response.data;
      
      setFormData(prev => ({
        ...prev,
        name: cv.content?.personalInfo?.name || prev.name,
        phone: cv.content?.personalInfo?.phone || prev.phone,
        address: cv.content?.personalInfo?.address || prev.address,
        title: cv.content?.personalInfo?.title || prev.title,
        skills: Array.isArray(cv.content?.skills) 
          ? cv.content.skills.join(', ') 
          : cv.content?.skills || prev.skills,
        education: cv.content?.education?.map(edu => 
          `${edu.school} - ${edu.degree} (${edu.startDate} - ${edu.endDate})`
        ).join('\n') || prev.education,
        experience: cv.content?.experience?.map(exp => 
          `${exp.title} tại ${exp.company} (${exp.startDate} - ${exp.endDate})\n${exp.description}`
        ).join('\n\n') || prev.experience
      }));

      Toast.success('Đã điền thông tin từ CV');
    } catch (error) {
      console.error('Error loading CV:', error);
      Toast.error('Không thể tải thông tin từ CV');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let avatarUrl = user.profile?.avatar;

      // Upload avatar if changed
      if (avatar) {
        const formData = new FormData();
        formData.append('avatar', avatar);
        const uploadResponse = await uploadAvatar(formData);
        avatarUrl = uploadResponse.data.avatarUrl;
      }

      // Update profile
      const response = await updateProfile({
        ...formData,
        avatar: avatarUrl
      });

      updateUser(response.data);
      Toast.success('Cập nhật hồ sơ thành công');
    } catch (error) {
      console.error('Error updating profile:', error);
      Toast.error(error.response?.data?.message || 'Không thể cập nhật hồ sơ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Hồ sơ cá nhân</h2>
          <p className="mt-1 text-sm text-gray-600">
            Cập nhật thông tin cá nhân và hồ sơ của bạn
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* CV Selection for Auto-fill */}
          {cvs.length > 0 && (
            <div className="bg-blue-50 p-4 rounded-md">
              <label className="block text-sm font-medium text-blue-700 mb-2">
                Tự động điền thông tin từ CV
              </label>
              <select
                value={selectedCvId}
                onChange={handleCVSelect}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="">Chọn CV để điền thông tin</option>
                {cvs.map(cv => (
                  <option key={cv._id} value={cv._id}>
                    {cv.content?.personalInfo?.name || 'CV chưa đặt tên'} - 
                    {new Date(cv.updatedAt).toLocaleDateString('vi-VN')}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-sm text-blue-600">
                Chọn một CV để tự động điền thông tin vào form bên dưới
              </p>
            </div>
          )}

          {/* Avatar Section */}
          <div className="flex items-center space-x-6">
            <div className="relative">
              <img
                src={previewAvatar}
                alt="Avatar"
                className="w-24 h-24 rounded-full object-cover border-2 border-gray-200"
              />
              <label
                htmlFor="avatar-upload"
                className="absolute bottom-0 right-0 bg-white rounded-full p-1 shadow-md cursor-pointer hover:bg-gray-50"
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">{formData.name || 'Chưa cập nhật tên'}</h3>
              <p className="text-sm text-gray-500">{user.email}</p>
            </div>
          </div>

          {/* Personal Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Họ và tên</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Số điện thoại</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Ngày sinh</label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleInputChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Giới tính</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="">Chọn giới tính</option>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
                <option value="other">Khác</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Quốc tịch</label>
              <input
                type="text"
                name="nationality"
                value={formData.nationality}
                onChange={handleInputChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Địa chỉ</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Professional Information */}
          <div className="mt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Thông tin nghề nghiệp</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Chức danh</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Ví dụ: Frontend Developer, UI/UX Designer..."
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Tóm tắt chuyên môn</label>
                <textarea
                  name="professionalSummary"
                  value={formData.professionalSummary}
                  onChange={handleInputChange}
                  rows="4"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Tóm tắt ngắn gọn về kinh nghiệm và kỹ năng chuyên môn của bạn..."
                />
              </div>
            </div>
          </div>

          {/* Social Links */}
          <div className="mt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Liên kết mạng xã hội</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">LinkedIn</label>
                <input
                  type="url"
                  name="socialLinks.linkedin"
                  value={formData.socialLinks.linkedin}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="https://linkedin.com/in/your-profile"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">GitHub</label>
                <input
                  type="url"
                  name="socialLinks.github"
                  value={formData.socialLinks.github}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="https://github.com/your-username"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Portfolio Website</label>
                <input
                  type="url"
                  name="socialLinks.portfolio"
                  value={formData.socialLinks.portfolio}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="https://your-portfolio.com"
                />
              </div>
            </div>
          </div>

          {/* Languages */}
          <div className="mt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Ngôn ngữ</h3>
              <button
                type="button"
                onClick={() => setFormData(prev => ({
                  ...prev,
                  languages: [...prev.languages, { name: '', proficiency: 'basic' }]
                }))}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                + Thêm ngôn ngữ
              </button>
            </div>
            <div className="space-y-4">
              {formData.languages.map((lang, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="flex-1">
                    <input
                      type="text"
                      name={`languages.${index}.name`}
                      value={lang.name}
                      onChange={(e) => {
                        const newLanguages = [...formData.languages];
                        newLanguages[index].name = e.target.value;
                        setFormData(prev => ({ ...prev, languages: newLanguages }));
                      }}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      placeholder="Tên ngôn ngữ"
                    />
                  </div>
                  <div className="flex-1">
                    <select
                      name={`languages.${index}.proficiency`}
                      value={lang.proficiency}
                      onChange={(e) => {
                        const newLanguages = [...formData.languages];
                        newLanguages[index].proficiency = e.target.value;
                        setFormData(prev => ({ ...prev, languages: newLanguages }));
                      }}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    >
                      <option value="basic">Cơ bản</option>
                      <option value="intermediate">Trung cấp</option>
                      <option value="advanced">Nâng cao</option>
                      <option value="native">Bản ngữ</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const newLanguages = formData.languages.filter((_, i) => i !== index);
                      setFormData(prev => ({ ...prev, languages: newLanguages }));
                    }}
                    className="text-red-600 hover:text-red-800"
                  >
                    Xóa
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications */}
          <div className="mt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Chứng chỉ</h3>
              <button
                type="button"
                onClick={() => setFormData(prev => ({
                  ...prev,
                  certifications: [...prev.certifications, {
                    name: '',
                    issuer: '',
                    date: '',
                    expiryDate: '',
                    credentialId: ''
                  }]
                }))}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                + Thêm chứng chỉ
              </button>
            </div>
            <div className="space-y-6">
              {formData.certifications.map((cert, index) => (
                <div key={index} className="bg-gray-50 p-4 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Tên chứng chỉ</label>
                      <input
                        type="text"
                        name={`certifications.${index}.name`}
                        value={cert.name}
                        onChange={(e) => {
                          const newCerts = [...formData.certifications];
                          newCerts[index].name = e.target.value;
                          setFormData(prev => ({ ...prev, certifications: newCerts }));
                        }}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Tổ chức cấp</label>
                      <input
                        type="text"
                        name={`certifications.${index}.issuer`}
                        value={cert.issuer}
                        onChange={(e) => {
                          const newCerts = [...formData.certifications];
                          newCerts[index].issuer = e.target.value;
                          setFormData(prev => ({ ...prev, certifications: newCerts }));
                        }}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Ngày cấp</label>
                      <input
                        type="date"
                        name={`certifications.${index}.date`}
                        value={cert.date}
                        onChange={(e) => {
                          const newCerts = [...formData.certifications];
                          newCerts[index].date = e.target.value;
                          setFormData(prev => ({ ...prev, certifications: newCerts }));
                        }}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Ngày hết hạn</label>
                      <input
                        type="date"
                        name={`certifications.${index}.expiryDate`}
                        value={cert.expiryDate}
                        onChange={(e) => {
                          const newCerts = [...formData.certifications];
                          newCerts[index].expiryDate = e.target.value;
                          setFormData(prev => ({ ...prev, certifications: newCerts }));
                        }}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700">Mã chứng chỉ</label>
                      <input
                        type="text"
                        name={`certifications.${index}.credentialId`}
                        value={cert.credentialId}
                        onChange={(e) => {
                          const newCerts = [...formData.certifications];
                          newCerts[index].credentialId = e.target.value;
                          setFormData(prev => ({ ...prev, certifications: newCerts }));
                        }}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        const newCerts = formData.certifications.filter((_, i) => i !== index);
                        setFormData(prev => ({ ...prev, certifications: newCerts }));
                      }}
                      className="text-sm text-red-600 hover:text-red-800"
                    >
                      Xóa chứng chỉ
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {loading ? 'Đang cập nhật...' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile; 