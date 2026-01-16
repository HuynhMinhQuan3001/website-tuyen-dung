import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import CVEditor from '../components/CVEditor';
import useCV from '../hooks/useCV';
import Toast from '../components/Toast';
import { useUserStore } from '../store';
import cvService from '../services/cvService';

const CVPage = ({ mode = 'manage' }) => {
  const { cvId } = useParams();
  const navigate = useNavigate();
  const { user } = useUserStore();
  const { cv, loading, error, fetchCV, saveCV } = useCV();
  const [userCVs, setUserCVs] = useState([]);
  const [isLoadingCVs, setIsLoadingCVs] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [cvToDelete, setCvToDelete] = useState(null);

  useEffect(() => {
    // Kiểm tra đăng nhập và quyền
    if (!user) {
      Toast.info('Vui lòng đăng nhập để sử dụng chức năng này');
      navigate('/login', { state: { returnUrl: window.location.pathname } });
      return;
    }

    if (user.role !== 'candidate') {
      Toast.info('Chỉ ứng viên mới có thể tạo CV');
      navigate('/');
      return;
    }

    // Load user's CVs only in manage mode
    if (mode === 'manage') {
      const loadUserCVs = async () => {
        try {
          setIsLoadingCVs(true);
          const cvs = await cvService.getUserCVs();
          setUserCVs(cvs);
        } catch (error) {
          console.error('Error loading user CVs:', error);
          Toast.error('Không thể tải danh sách CV. Vui lòng thử lại sau.');
        } finally {
          setIsLoadingCVs(false);
        }
      };

      loadUserCVs();
    }

    // Fetch CV data in edit mode
    if (mode === 'edit' && cvId) {
      fetchCV(cvId);
    }
  }, [mode, cvId, fetchCV, user, navigate]);

  const handleSave = async (cvData) => {
    try {
      if (!user) {
        Toast.error('Vui lòng đăng nhập để thực hiện thao tác này');
        navigate('/login', { state: { returnUrl: window.location.pathname } });
        return;
      }

      if (user.role !== 'candidate') {
        Toast.error('Chỉ ứng viên mới có thể tạo CV');
        return;
      }

      const savedCV = await saveCV(cvData, mode === 'edit' ? cvId : undefined);
      
      // Refresh CV list if in manage mode
      if (mode === 'manage') {
        const cvs = await cvService.getUserCVs();
        setUserCVs(cvs);
      }

      // Hiển thị thông báo thành công
      Toast.success(mode === 'edit' ? 'Cập nhật CV thành công!' : 'Tạo CV mới thành công!');

      // Chuyển đến trang chỉnh sửa CV sau khi tạo mới
      if (mode === 'create') {
        navigate(`/cv/${savedCV._id}`);
      }
    } catch (error) {
      console.error('Error saving CV:', error);
      if (error.response?.status === 401) {
        Toast.error('Vui lòng đăng nhập để thực hiện thao tác này');
        navigate('/login', { state: { returnUrl: window.location.pathname } });
      } else if (error.response?.status === 403) {
        Toast.error('Bạn không có quyền thực hiện thao tác này');
      } else {
        Toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi lưu CV');
      }
    }
  };

  const handleDeleteCV = (cv) => {
    setCvToDelete(cv);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      await cvService.deleteCV(cvToDelete._id);
      setUserCVs(prevCVs => prevCVs.filter(cv => cv._id !== cvToDelete._id));
      setShowDeleteConfirm(false);
      setCvToDelete(null);
      Toast.success('Xóa CV thành công');
    } catch (error) {
      console.error('Error deleting CV:', error);
      Toast.error('Không thể xóa CV. Vui lòng thử lại sau.');
    }
  };

  // Nếu chưa đăng nhập hoặc không phải candidate, không render gì cả
  if (!user || user.role !== 'candidate') {
    return null;
  }

  // Render CV Manager
  if (mode === 'manage') {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Quản lý CV</h2>
            <Link
              to="/cv/new"
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition duration-300"
            >
              + Tạo CV mới
            </Link>
          </div>

          {isLoadingCVs ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Đang tải danh sách CV...</p>
            </div>
          ) : userCVs.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900">Chưa có CV nào</h3>
              <p className="mt-2 text-gray-600">Bắt đầu tạo CV đầu tiên của bạn</p>
              <Link
                to="/cv/new"
                className="mt-4 inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition duration-300"
              >
                Tạo CV ngay
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userCVs.map((cv) => (
                <div
                  key={cv._id}
                  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition duration-300"
                >
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      {cv.content?.personalInfo?.name || 'Chưa có tên'}
                    </h3>
                    <p className="text-gray-600 mb-2">
                      {cv.content?.personalInfo?.title || 'Chưa có vị trí'}
                    </p>
                    <p className="text-sm text-gray-500">
                      Cập nhật: {new Date(cv.updatedAt).toLocaleDateString('vi-VN')}
                    </p>
                    <div className="mt-4 flex space-x-2">
                      <Link
                        to={`/cv/${cv._id}`}
                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-4 rounded transition duration-300 text-center"
                      >
                        Chỉnh sửa
                      </Link>
                      <button
                        onClick={() => handleDeleteCV(cv)}
                        className="flex-1 bg-red-100 hover:bg-red-200 text-red-800 font-medium py-2 px-4 rounded transition duration-300"
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-sm mx-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Xác nhận xóa CV</h3>
              <p className="text-gray-600 mb-6">
                Bạn có chắc chắn muốn xóa CV này? Hành động này không thể hoàn tác.
              </p>
              <div className="flex justify-end space-x-4">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  Hủy
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Xóa
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Render CV Editor for create/edit modes
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {mode === 'create' ? 'Tạo CV mới' : 'Chỉnh sửa CV'}
        </h2>
        <Link
          to="/cv-manager"
          className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-4 rounded transition duration-300"
        >
          Quay lại danh sách
        </Link>
      </div>

      <CVEditor
        initialData={mode === 'create' ? null : cv?.content}
        onSave={handleSave}
        cvId={mode === 'edit' ? cvId : undefined}
      />
    </div>
  );
};

export default CVPage; 