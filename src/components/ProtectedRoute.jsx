import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useUserStore } from '../store';
import Toast from '../components/Toast';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user } = useUserStore();
  const location = useLocation();

  useEffect(() => {
    if (!user) {
      Toast.info('Vui lòng đăng nhập để tiếp tục');
    } else if (requiredRole && user.role !== requiredRole) {
      Toast.info('Bạn không có quyền truy cập trang này');
    }
  }, [user, requiredRole]);

  if (!user) {
    // Lưu URL hiện tại để sau khi đăng nhập sẽ quay lại
    return <Navigate to="/login" state={{ returnUrl: location.pathname }} replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute; 