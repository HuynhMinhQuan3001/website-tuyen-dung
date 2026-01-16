import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUserStore } from '../store';
import Toast from '../components/Toast';
import jobService from '../services/jobService';

const JobManager = () => {
  const navigate = useNavigate();
  const { user } = useUserStore();
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [jobToDelete, setJobToDelete] = useState(null);

  useEffect(() => {
    // Kiểm tra quyền truy cập
    if (!user) {
      Toast.error('Vui lòng đăng nhập để truy cập trang này');
      navigate('/login', { state: { returnUrl: window.location.pathname } });
      return;
    }

    if (user.role !== 'recruiter') {
      Toast.error('Bạn không có quyền truy cập trang này');
      navigate('/');
      return;
    }

    loadJobs();
  }, [user, navigate]);

  const loadJobs = async () => {
    try {
      setIsLoading(true);
      const response = await jobService.getRecruiterJobs();
      console.log('Response:', response);
      setJobs(response?.data || []);
    } catch (error) {
      console.error('Error loading jobs:', error);
      Toast.error('Không thể tải danh sách tin tuyển dụng');
      setJobs([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteJob = (job) => {
    setJobToDelete(job);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      await jobService.deleteJob(jobToDelete._id);
      setJobs(jobs.filter(job => job._id !== jobToDelete._id));
      Toast.success('Xóa tin tuyển dụng thành công');
      setShowDeleteConfirm(false);
      setJobToDelete(null);
    } catch (error) {
      console.error('Error deleting job:', error);
      Toast.error('Không thể xóa tin tuyển dụng');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-red-100 text-red-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (!user || user.role !== 'recruiter') {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý tin tuyển dụng</h1>
        <Link
          to="/jobs/new"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition duration-300"
        >
          + Đăng tin tuyển dụng
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <p className="text-gray-600">Chưa có tin tuyển dụng nào</p>
          <Link
            to="/jobs/new"
            className="inline-block mt-4 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition duration-300"
          >
            Đăng tin tuyển dụng đầu tiên
          </Link>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {jobs.map((job) => (
              <li key={job._id}>
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-medium text-gray-900 truncate">
                        {job.title}
                      </h3>
                      <div className="mt-2 flex items-center text-sm text-gray-500">
                        <span className="truncate">{job.company?.name || 'Không có tên công ty'}</span>
                        <span className="mx-2">•</span>
                        <span>{job.location}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadgeClass(job.status)}`}>
                        {job.status === 'active' ? 'Đang tuyển' : job.status === 'closed' ? 'Đã đóng' : 'Bản nháp'}
                      </span>
                      <div className="flex space-x-2">
                        <Link
                          to={`/jobs/${job._id}/edit`}
                          className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-4 rounded transition duration-300"
                        >
                          Chỉnh sửa
                        </Link>
                        <button
                          onClick={() => handleDeleteJob(job)}
                          className="bg-red-100 hover:bg-red-200 text-red-800 font-medium py-2 px-4 rounded transition duration-300"
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Xác nhận xóa tin tuyển dụng
            </h3>
            <p className="text-gray-500 mb-6">
              Bạn có chắc chắn muốn xóa tin tuyển dụng này? Hành động này không thể hoàn tác.
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Hủy bỏ
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobManager; 