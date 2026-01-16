import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import { fetchApplications, updateApplicationStatus } from '../services/api';
import Toast from './Toast';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  reviewing: 'bg-blue-100 text-blue-800',
  interviewed: 'bg-purple-100 text-purple-800',
  accepted: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

const statusTranslations = {
  pending: 'Chờ xử lý',
  reviewing: 'Đang xem xét',
  interviewed: 'Đã phỏng vấn',
  accepted: 'Đã chấp nhận',
  rejected: 'Đã từ chối',
};

const ApplicationStatus = ({ isRecruiter = false }) => {
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [error, setError] = useState(null);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      setIsLoading(true);
      setError(null);
      console.log('Loading applications...');
      
      const response = await fetchApplications();
      console.log('Applications loaded:', response);

      if (response.success && Array.isArray(response.data)) {
        setApplications(response.data);
        console.log('Applications set:', {
          total: response.data.length,
          metadata: response.metadata
        });
      } else {
        console.error('Invalid response format:', response);
        setError('Định dạng dữ liệu không hợp lệ');
        setApplications([]);
      }
    } catch (error) {
      console.error('Error loading applications:', error);
      setError(error.message || 'Không thể tải danh sách đơn ứng tuyển');
      setApplications([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      const response = await updateApplicationStatus(applicationId, newStatus);
      if (response && response.data) {
        setApplications(apps =>
          apps.map(app =>
            app._id === applicationId ? { ...app, status: newStatus } : app
          )
        );
        Toast.success('Cập nhật trạng thái thành công');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      Toast.error(error.message || 'Không thể cập nhật trạng thái');
    }
  };

  const formatDate = (dateStr) => {
    try {
      return new Intl.DateTimeFormat('vi-VN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }).format(new Date(dateStr));
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Không có ngày';
    }
  };

  const renderCV = (cv) => {
    if (!cv) return null;

    return (
      <div className="space-y-4">
        {/* Thông tin cá nhân */}
        <div>
          <h4 className="font-medium text-gray-900">Thông tin cá nhân</h4>
          <div className="mt-2 space-y-2">
            <p><span className="font-medium">Họ tên:</span> {cv.content.personalInfo.name}</p>
            <p><span className="font-medium">Email:</span> {cv.content.personalInfo.email}</p>
            <p><span className="font-medium">Số điện thoại:</span> {cv.content.personalInfo.phone}</p>
            <p><span className="font-medium">Địa chỉ:</span> {cv.content.personalInfo.address}</p>
            <p><span className="font-medium">Vị trí:</span> {cv.content.personalInfo.title}</p>
          </div>
        </div>

        {/* Kỹ năng */}
        {cv.content.skills && cv.content.skills.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900">Kỹ năng</h4>
            <div className="mt-2 flex flex-wrap gap-2">
              {cv.content.skills.map((skill, index) => (
                <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 rounded">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Kinh nghiệm làm việc */}
        {cv.content.experience && cv.content.experience.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900">Kinh nghiệm làm việc</h4>
            <div className="mt-2 space-y-4">
              {cv.content.experience.map((exp, index) => (
                <div key={index} className="border-l-2 border-gray-200 pl-4">
                  <h5 className="font-medium">{exp.title}</h5>
                  <p className="text-gray-600">{exp.company} - {exp.location}</p>
                  <p className="text-sm text-gray-500">
                    {exp.startDate} - {exp.current ? 'Hiện tại' : exp.endDate}
                  </p>
                  <p className="mt-2">{exp.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Học vấn */}
        {cv.content.education && cv.content.education.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900">Học vấn</h4>
            <div className="mt-2 space-y-4">
              {cv.content.education.map((edu, index) => (
                <div key={index} className="border-l-2 border-gray-200 pl-4">
                  <h5 className="font-medium">{edu.school}</h5>
                  <p className="text-gray-600">{edu.degree} - {edu.field}</p>
                  <p className="text-sm text-gray-500">{edu.startDate} - {edu.endDate}</p>
                  <p className="mt-2">{edu.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-8 text-center">
          <svg className="w-16 h-16 text-red-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Có lỗi xảy ra</h3>
          <p className="text-gray-600">{error}</p>
          <button
            onClick={loadApplications}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {/* Filter */}
      <div className="p-4 border-b">
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="input-field max-w-xs"
        >
          <option value="all">Tất cả trạng thái</option>
          {Object.entries(statusTranslations).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      {/* Applications List */}
      <div className="divide-y divide-gray-200">
        {!Array.isArray(applications) || applications.length === 0 ? (
          <div className="p-8 text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa có đơn ứng tuyển</h3>
            <p className="text-gray-600">
              {isRecruiter
                ? 'Chưa có ứng viên nào ứng tuyển vào vị trí của bạn.'
                : 'Bạn chưa ứng tuyển vào vị trí nào.'}
            </p>
          </div>
        ) : (
          applications.map(application => (
            <div key={application._id} className="p-6 hover:bg-gray-50">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <LazyLoadImage
                    src={application.jobId?.company?.logo || '/images/default-company-logo.svg'}
                    alt="Company logo"
                    className="w-12 h-12 object-contain rounded"
                  />
                </div>
                <div className="flex-grow">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {application.jobId?.title || 'Không có tiêu đề'}
                      </h3>
                      <p className="text-base text-gray-600 mt-1">
                        {application.jobId?.company?.name || 'Không có tên công ty'}
                      </p>
                      <div className="mt-2 flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center">
                          <i className="fas fa-map-marker-alt w-4"></i>
                          {application.jobId?.location}
                        </span>
                        <span className="flex items-center">
                          <i className="fas fa-briefcase w-4"></i>
                          {application.jobId?.type === 'full-time' ? 'Toàn thời gian' :
                           application.jobId?.type === 'part-time' ? 'Bán thời gian' :
                           application.jobId?.type === 'contract' ? 'Hợp đồng' :
                           application.jobId?.type === 'freelance' ? 'Freelance' :
                           application.jobId?.type === 'internship' ? 'Thực tập' :
                           application.jobId?.type}
                        </span>
                        <span className="flex items-center">
                          <i className="fas fa-money-bill-wave w-4"></i>
                          {application.jobId?.salary?.isNegotiable ? 'Thương lượng' :
                           `${application.jobId?.salary?.min?.toLocaleString('vi-VN')} - 
                            ${application.jobId?.salary?.max?.toLocaleString('vi-VN')} 
                            ${application.jobId?.salary?.currency || 'VND'}`}
                        </span>
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">
                      Ứng tuyển ngày {formatDate(application.appliedDate)}
                    </div>
                  </div>
                  
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[application.status] || statusColors.pending}`}>
                        {statusTranslations[application.status] || 'Chờ xử lý'}
                      </span>
                      <button
                        onClick={() => {
                          setSelectedApplication(application);
                          setShowModal(true);
                        }}
                        className="text-sm text-blue-600 hover:underline"
                      >
                        Xem chi tiết
                      </button>
                    </div>
                    {isRecruiter && (
                      <select
                        value={application.status || 'pending'}
                        onChange={(e) => handleStatusChange(application._id, e.target.value)}
                        className="input-field max-w-xs text-sm"
                      >
                        {Object.entries(statusTranslations).map(([value, label]) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal xem chi tiết */}
      {showModal && selectedApplication && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Chi tiết đơn ứng tuyển</h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  setSelectedApplication(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-6">
              {/* Thông tin công việc */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900 mb-2">Thông tin công việc</h4>
                <div className="bg-gray-50 rounded p-4 space-y-4">
                  <div className="flex items-center space-x-4">
                    <LazyLoadImage
                      src={selectedApplication.jobId?.company?.logo || '/images/default-company-logo.svg'}
                      alt="Company logo"
                      className="w-16 h-16 object-contain rounded"
                    />
                    <div>
                      <h5 className="font-medium text-lg">{selectedApplication.jobId?.title}</h5>
                      <p className="text-gray-600">{selectedApplication.jobId?.company?.name}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h6 className="text-sm font-medium text-gray-700">Thông tin chung</h6>
                      <ul className="mt-2 space-y-2">
                        <li className="flex items-center text-gray-600">
                          <i className="fas fa-map-marker-alt w-5"></i>
                          <span>{selectedApplication.jobId?.location}</span>
                        </li>
                        <li className="flex items-center text-gray-600">
                          <i className="fas fa-briefcase w-5"></i>
                          <span>{selectedApplication.jobId?.type === 'full-time' ? 'Toàn thời gian' : 
                                 selectedApplication.jobId?.type === 'part-time' ? 'Bán thời gian' :
                                 selectedApplication.jobId?.type === 'contract' ? 'Hợp đồng' :
                                 selectedApplication.jobId?.type === 'freelance' ? 'Freelance' :
                                 selectedApplication.jobId?.type === 'internship' ? 'Thực tập' : 
                                 selectedApplication.jobId?.type}</span>
                        </li>
                        <li className="flex items-center text-gray-600">
                          <i className="fas fa-graduation-cap w-5"></i>
                          <span>{selectedApplication.jobId?.education === 'bachelor' ? 'Đại học' :
                                 selectedApplication.jobId?.education === 'master' ? 'Thạc sĩ' :
                                 selectedApplication.jobId?.education === 'phd' ? 'Tiến sĩ' :
                                 selectedApplication.jobId?.education === 'high-school' ? 'THPT' :
                                 selectedApplication.jobId?.education}</span>
                        </li>
                        <li className="flex items-center text-gray-600">
                          <i className="fas fa-layer-group w-5"></i>
                          <span>{selectedApplication.jobId?.level === 'intern' ? 'Thực tập sinh' :
                                 selectedApplication.jobId?.level === 'fresher' ? 'Mới tốt nghiệp' :
                                 selectedApplication.jobId?.level === 'junior' ? 'Junior' :
                                 selectedApplication.jobId?.level === 'middle' ? 'Middle' :
                                 selectedApplication.jobId?.level === 'senior' ? 'Senior' :
                                 selectedApplication.jobId?.level === 'lead' ? 'Team Lead' :
                                 selectedApplication.jobId?.level === 'manager' ? 'Manager' :
                                 selectedApplication.jobId?.level}</span>
                        </li>
                        <li className="flex items-center text-gray-600">
                          <i className="fas fa-money-bill-wave w-5"></i>
                          <span>
                            {selectedApplication.jobId?.salary?.isNegotiable ? 'Thương lượng' :
                             `${selectedApplication.jobId?.salary?.min?.toLocaleString('vi-VN')} - 
                              ${selectedApplication.jobId?.salary?.max?.toLocaleString('vi-VN')} 
                              ${selectedApplication.jobId?.salary?.currency || 'VND'}`}
                          </span>
                        </li>
                      </ul>
                    </div>
                    
                    <div>
                      <h6 className="text-sm font-medium text-gray-700">Yêu cầu</h6>
                      <ul className="mt-2 space-y-2">
                        <li className="flex items-center text-gray-600">
                          <i className="fas fa-clock w-5"></i>
                          <span>Kinh nghiệm: {selectedApplication.jobId?.experience}</span>
                        </li>
                        <li className="flex items-center text-gray-600">
                          <i className="fas fa-industry w-5"></i>
                          <span>Ngành nghề: {selectedApplication.jobId?.industry}</span>
                        </li>
                        {selectedApplication.jobId?.skills?.length > 0 && (
                          <li className="flex items-start text-gray-600">
                            <i className="fas fa-tools w-5 mt-1"></i>
                            <div className="flex flex-wrap gap-2">
                              {selectedApplication.jobId.skills.map((skill, index) => (
                                <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>

                  <div className="space-y-4 mt-4">
                    <div>
                      <h6 className="text-sm font-medium text-gray-700">Mô tả công việc</h6>
                      <div className="mt-2 text-gray-600 whitespace-pre-wrap">
                        {selectedApplication.jobId?.description}
                      </div>
                    </div>
                    
                    <div>
                      <h6 className="text-sm font-medium text-gray-700">Yêu cầu ứng viên</h6>
                      <div className="mt-2 text-gray-600 whitespace-pre-wrap">
                        {selectedApplication.jobId?.requirements}
                      </div>
                    </div>
                    
                    <div>
                      <h6 className="text-sm font-medium text-gray-700">Quyền lợi</h6>
                      <div className="mt-2 text-gray-600 whitespace-pre-wrap">
                        {selectedApplication.jobId?.benefits}
                      </div>
                    </div>
                  </div>

                  {selectedApplication.jobId?.deadline && (
                    <div className="mt-4 text-sm text-gray-500">
                      <i className="fas fa-calendar-alt mr-2"></i>
                      Hạn nộp hồ sơ: {new Date(selectedApplication.jobId.deadline).toLocaleDateString('vi-VN')}
                    </div>
                  )}
                </div>
              </div>

              {/* CV của ứng viên */}
              <div>
                <h4 className="font-medium text-gray-900 mb-2">CV của ứng viên</h4>
                <div className="bg-gray-50 rounded p-4">
                  {selectedApplication.cvId ? (
                    renderCV(selectedApplication.cvId)
                  ) : (
                    <p className="text-gray-500">Không có CV đính kèm</p>
                  )}
                </div>
              </div>

              {/* Thư xin việc */}
              {selectedApplication.coverLetter && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Thư xin việc</h4>
                  <div className="bg-gray-50 rounded p-4">
                    <p className="whitespace-pre-line">{selectedApplication.coverLetter}</p>
                  </div>
                </div>
              )}

              {/* Trạng thái */}
              {isRecruiter && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Cập nhật trạng thái</h4>
                  <div className="bg-gray-50 rounded p-4">
                    <select
                      value={selectedApplication.status || 'pending'}
                      onChange={(e) => handleStatusChange(selectedApplication._id, e.target.value)}
                      className="input-field w-full"
                    >
                      {Object.entries(statusTranslations).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicationStatus; 