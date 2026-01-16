import React, { useState, useEffect } from 'react';
import { useUserStore } from '../store';
import { fetchApplications, updateApplicationStatus } from '../services/api';
import Toast from '../components/Toast';
import { LazyLoadImage } from 'react-lazy-load-image-component';

const RecruiterApplications = () => {
  const { user } = useUserStore();
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      setIsLoading(true);
      const response = await fetchApplications();
      console.log('Applications response:', response);
      setApplications(response.data);
    } catch (error) {
      console.error('Error loading applications:', error);
      Toast.error('Không thể tải danh sách đơn ứng tuyển');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      await updateApplicationStatus(applicationId, newStatus);
      Toast.success('Cập nhật trạng thái thành công');
      loadApplications(); // Tải lại danh sách
    } catch (error) {
      console.error('Error updating status:', error);
      Toast.error('Không thể cập nhật trạng thái');
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusLabel = (status) => {
    const statusMap = {
      'pending': { text: 'Chờ xem xét', class: 'bg-yellow-100 text-yellow-800' },
      'reviewing': { text: 'Đang xem xét', class: 'bg-blue-100 text-blue-800' },
      'interviewed': { text: 'Đã phỏng vấn', class: 'bg-purple-100 text-purple-800' },
      'accepted': { text: 'Đã chấp nhận', class: 'bg-green-100 text-green-800' },
      'rejected': { text: 'Đã từ chối', class: 'bg-red-100 text-red-800' }
    };
    return statusMap[status] || { text: 'Không xác định', class: 'bg-gray-100 text-gray-800' };
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-4">
                <div className="h-6 bg-gray-200 rounded w-1/3 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Quản lý đơn ứng tuyển</h1>

      {applications.length === 0 ? (
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa có đơn ứng tuyển nào</h3>
          <p className="text-gray-500">Các đơn ứng tuyển sẽ xuất hiện ở đây khi có ứng viên nộp hồ sơ.</p>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {applications.map((application) => (
              <li key={application._id}>
                <div className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <LazyLoadImage
                        className="h-12 w-12 rounded-full object-cover"
                        src={application.userId?.profile?.avatar || '/images/default-avatar.png'}
                        alt={application.userId?.profile?.name}
                      />
                      <div className="ml-4">
                        <h4 className="text-lg font-medium text-gray-900">
                          {application.userId?.profile?.name || 'Chưa cập nhật tên'}
                        </h4>
                        <p className="text-sm text-gray-500">{application.userId?.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${getStatusLabel(application.status).class}`}>
                        {getStatusLabel(application.status).text}
                      </span>
                      <button
                        onClick={() => {
                          setSelectedApplication(application);
                          setShowModal(true);
                        }}
                        className="ml-4 text-sm font-medium text-blue-600 hover:text-blue-500"
                      >
                        Xem chi tiết
                      </button>
                    </div>
                  </div>
                  <div className="mt-2">
                    <div className="text-sm text-gray-500">
                      <span>Vị trí: </span>
                      <span className="font-medium text-gray-900">{application.jobId?.title}</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      <span>Ngày ứng tuyển: </span>
                      <span>{formatDate(application.appliedDate)}</span>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Modal xem chi tiết */}
      {showModal && selectedApplication && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Chi tiết đơn ứng tuyển</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              {/* Thông tin ứng viên */}
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Thông tin ứng viên</h4>
                <div className="bg-gray-50 rounded p-4">
                  <div className="flex items-center mb-4">
                    <LazyLoadImage
                      className="h-16 w-16 rounded-full object-cover"
                      src={selectedApplication.userId?.profile?.avatar || '/images/default-avatar.png'}
                      alt={selectedApplication.userId?.profile?.name}
                    />
                    <div className="ml-4">
                      <h5 className="text-lg font-medium">{selectedApplication.userId?.profile?.name}</h5>
                      <p className="text-gray-600">{selectedApplication.userId?.email}</p>
                      {selectedApplication.userId?.profile?.phone && (
                        <p className="text-gray-600">{selectedApplication.userId?.profile?.phone}</p>
                      )}
                    </div>
                  </div>
                  {selectedApplication.userId?.profile?.address && (
                    <p className="text-gray-600">Địa chỉ: {selectedApplication.userId?.profile?.address}</p>
                  )}
                </div>
              </div>

              {/* Thông tin công việc */}
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Thông tin công việc</h4>
                <div className="bg-gray-50 rounded p-4">
                  <h5 className="font-medium">{selectedApplication.jobId?.title}</h5>
                  <p className="text-gray-600">Ngày ứng tuyển: {formatDate(selectedApplication.appliedDate)}</p>
                </div>
              </div>

              {/* CV và thư xin việc */}
              <div>
                <h4 className="font-medium text-gray-900 mb-2">CV và thư xin việc</h4>
                <div className="bg-gray-50 rounded p-4">
                  {selectedApplication.cvId?.content && (
                    <div className="mb-4">
                      <h5 className="font-medium mb-2">Nội dung CV</h5>
                      <div className="prose max-w-none">
                        {selectedApplication.cvId.content}
                      </div>
                    </div>
                  )}
                  {selectedApplication.coverLetter && (
                    <div>
                      <h5 className="font-medium mb-2">Thư xin việc</h5>
                      <p className="text-gray-600 whitespace-pre-line">{selectedApplication.coverLetter}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Cập nhật trạng thái */}
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Cập nhật trạng thái</h4>
                <div className="bg-gray-50 rounded p-4">
                  <select
                    value={selectedApplication.status}
                    onChange={(e) => handleStatusChange(selectedApplication._id, e.target.value)}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value="pending">Chờ xem xét</option>
                    <option value="reviewing">Đang xem xét</option>
                    <option value="interviewed">Đã phỏng vấn</option>
                    <option value="accepted">Đã chấp nhận</option>
                    <option value="rejected">Đã từ chối</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecruiterApplications; 