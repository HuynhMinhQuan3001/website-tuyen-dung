import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useUserStore } from '../store';
import { register as registerUser } from '../services/api';
import Toast from '../components/Toast';
import { auth, googleProvider, signInWithPopup, sendPasswordResetEmail } from '../firebase';

const Register = () => {
  const navigate = useNavigate();
  const { setUser } = useUserStore();
  const [role, setRole] = useState('candidate');
  const [isLoading, setIsLoading] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetStep, setResetStep] = useState(1);
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const password = watch('password');

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      const userData = { ...data, role };
      const response = await registerUser(userData);
      setUser(response.data.user);
      localStorage.setItem('token', response.data.token);
      Toast.success('Đăng ký thành công!');
      navigate('/');
    } catch (error) {
      console.error('Registration error:', error);
      Toast.error(error.response?.data?.message || 'Đăng ký thất bại. Vui lòng thử lại!');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      console.log('Initiating Google Sign-In');
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      console.log('Google Sign-In successful:', {
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
      });

      const userData = {
        email: user.email,
        role: role || 'candidate',
        profile: {
          name: user.displayName,
          avatar: user.photoURL || '/default-avatar.png',
        },
        isGoogleAuth: true,
      };

      const response = await registerUser(userData);
      console.log('Backend register response:', response.data);

      setUser(response.data.user);
      localStorage.setItem('token', response.data.token);

      Toast.success('Đăng ký và đăng nhập bằng Gmail thành công!');
      navigate('/');
    } catch (error) {
      console.error('Google Sign-In error:', error);
      if (error.code === 'auth/popup-closed-by-user') {
        Toast.error('Đăng nhập bị hủy. Bạn đã đóng cửa sổ đăng nhập.');
      } else if (error.code === 'auth/network-request-failed') {
        Toast.error('Lỗi kết nối mạng. Vui lòng kiểm tra kết nối và thử lại.');
      } else if (error.code === 'auth/unauthorized-domain') {
        Toast.error('Domain không được phép. Vui lòng kiểm tra cấu hình Firebase.');
      } else if (error.code === 'auth/invalid-api-key') {
        Toast.error('API Key không hợp lệ. Vui lòng kiểm tra firebaseConfig.');
      } else {
        Toast.error(error.message || 'Đăng nhập bằng Gmail thất bại. Vui lòng thử lại!');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendResetEmail = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      await sendPasswordResetEmail(auth, resetEmail);
      setResetStep(2);
      Toast.success('Email reset mật khẩu đã được gửi! Vui lòng kiểm tra hộp thư của bạn.');
    } catch (error) {
      console.error('Reset password error:', error);
      Toast.error('Gửi email reset thất bại. Vui lòng kiểm tra email và thử lại!');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="card shadow-lg border-0">
              <div className="card-body p-5">
                <div className="text-center mb-4">
                  <h2 className="card-title fw-bold text-dark">Đăng ký tài khoản mới</h2>
                  <p className="text-muted">
                    Đã có tài khoản?{' '}
                    <Link to="/login" className="text-primary fw-medium text-decoration-none">
                      Đăng nhập ngay
                    </Link>
                  </p>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-medium text-dark">Bạn là ai?</label>
                  <div className="row g-3">
                    <div className="col-6">
                      <div
                        className={`card h-100 border cursor-pointer ${role === 'candidate' ? 'border-primary bg-primary-subtle' : 'border-secondary'}`}
                        onClick={() => setRole('candidate')}
                      >
                        <div className="card-body text-center">
                          <input
                            type="radio"
                            name="role"
                            className="form-check-input me-2"
                            checked={role === 'candidate'}
                            onChange={() => setRole('candidate')}
                          />
                          <span className="fw-medium">Người tìm việc</span>
                          <p className="text-muted small mt-2">Tìm kiếm việc làm và tạo CV chuyên nghiệp</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-6">
                      <div
                        className={`card h-100 border cursor-pointer ${role === 'recruiter' ? 'border-primary bg-primary-subtle' : 'border-secondary'}`}
                        onClick={() => setRole('recruiter')}
                      >
                        <div className="card-body text-center">
                          <input
                            type="radio"
                            name="role"
                            className="form-check-input me-2"
                            checked={role === 'recruiter'}
                            onChange={() => setRole('recruiter')}
                          />
                          <span className="fw-medium">Nhà tuyển dụng</span>
                          <p className="text-muted small mt-2">Đăng tin tuyển dụng và tìm kiếm ứng viên</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="mb-3">
                    <label htmlFor="email" className="form-label fw-medium text-dark">
                      Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      className={`form-control rounded-pill py-2 px-4 ${errors.email ? 'is-invalid' : ''}`}
                      {...register('email', {
                        required: 'Vui lòng nhập email',
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: 'Email không hợp lệ',
                        },
                      })}
                    />
                    {errors.email && (
                      <div className="invalid-feedback">{errors.email.message}</div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label htmlFor="password" className="form-label fw-medium text-dark">
                      Mật khẩu
                    </label>
                    <input
                      id="password"
                      type="password"
                      autoComplete="new-password"
                      className={`form-control rounded-pill py-2 px-4 ${errors.password ? 'is-invalid' : ''}`}
                      {...register('password', {
                        required: 'Vui lòng nhập mật khẩu',
                        minLength: {
                          value: 6,
                          message: 'Mật khẩu phải có ít nhất 6 ký tự',
                        },
                      })}
                    />
                    {errors.password && (
                      <div className="invalid-feedback">{errors.password.message}</div>
                    )}
                  </div>

                  <div className="mb-4">
                    <label htmlFor="confirmPassword" className="form-label fw-medium text-dark">
                      Xác nhận mật khẩu
                    </label>
                    <input
                      id="confirmPassword"
                      type="password"
                      className={`form-control rounded-pill py-2 px-4 ${errors.confirmPassword ? 'is-invalid' : ''}`}
                      {...register('confirmPassword', {
                        required: 'Vui lòng xác nhận mật khẩu',
                        validate: (value) => value === password || 'Mật khẩu xác nhận không khớp',
                      })}
                    />
                    {errors.confirmPassword && (
                      <div className="invalid-feedback">{errors.confirmPassword.message}</div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || isLoading}
                    className="btn btn-primary w-100 rounded-pill py-2 fw-medium"
                  >
                    {isSubmitting || isLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Đang xử lý...
                      </>
                    ) : (
                      'Đăng ký'
                    )}
                  </button>
                </form>

                <div className="text-center mt-4">
                  <div className="position-relative my-3">
                    <hr />
                    <span className="position-absolute top-50 start-50 translate-middle bg-light px-3 text-muted">
                      Hoặc đăng ký với
                    </span>
                  </div>
                  <div className="d-flex justify-content-center gap-3">
                    <button
                      onClick={handleGoogleSignIn}
                      disabled={isLoading}
                      className="btn btn-outline-secondary rounded-pill py-2 px-4 d-flex align-items-center"
                    >
                      <svg className="me-2" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M22.56 12.25C22.56 11.47 22.49 10.72 22.36 10H12V14.26H17.92C17.66 15.63 16.88 16.83 15.66 17.63V20.34H19.28C21.36 18.42 22.56 15.67 22.56 12.25Z" fill="#4285F4"/>
                        <path d="M12 23C15.42 23 18.28 21.97 19.28 20.34L15.66 17.63C14.66 18.27 13.44 18.63 12 18.63C8.72 18.63 5.96 16.52 5.03 13.5H1.31V16.31C2.31 18.31 4.31 19.94 6.72 21.03C8.53 21.77 10.26 22.25 12 22.25V23Z" fill="#34A853"/>
                        <path d="M5.03 13.5C4.81 12.73 4.69 11.92 4.69 11.06C4.69 10.2 4.81 9.39 5.03 8.62V5.81H1.31C0.47 7.47 0 9.24 0 11.06C0 12.88 0.47 14.65 1.31 16.31L5.03 13.5Z" fill="#FBBC05"/>
                        <path d="M12 5.38C13.62 5.38 15.06 5.94 16.22 7.03L19.44 3.81C18.28 2.72 15.42 1.06 12 1.06C8.53 1.06 5.53 2.81 3.72 5.31L7.44 8.12C8.34 6.12 9.97 5.38 12 5.38Z" fill="#EA4335"/>
                      </svg>
                      Google
                    </button>
                    <button
                      onClick={() => Toast.info('Tính năng đăng ký với Twitter đang được phát triển!')}
                      disabled={isLoading}
                      className="btn btn-outline-secondary rounded-pill py-2 px-4 d-flex align-items-center"
                    >
                      <svg className="me-2" width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M6.29 18.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0020 3.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.073 4.073 0 01.8 7.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 010 16.407a11.616 11.616 0 006.29 1.84" />
                      </svg>
                      Twitter
                    </button>
                  </div>
                </div>

                <div className="text-center mt-4">
                  <button
                    onClick={() => setShowResetModal(true)}
                    className="btn btn-link text-primary fw-medium text-decoration-none p-0"
                  >
                    Quên mật khẩu?
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showResetModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-3 border-0 shadow-lg">
              <div className="modal-header border-0">
                <h5 className="modal-title fw-bold text-dark">Đặt lại mật khẩu</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowResetModal(false)}
                ></button>
              </div>
              <div className="modal-body p-4">
                {resetStep === 1 ? (
                  <form onSubmit={handleSendResetEmail}>
                    <div className="mb-3">
                      <label htmlFor="resetEmail" className="form-label fw-medium text-dark">
                        Nhập email của bạn
                      </label>
                      <input
                        id="resetEmail"
                        type="email"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        className="form-control rounded-pill py-2 px-4"
                        placeholder="email@example.com"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="btn btn-primary w-100 rounded-pill py-2 fw-medium"
                    >
                      {isLoading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Đang gửi...
                        </>
                      ) : (
                        'Gửi email reset'
                      )}
                    </button>
                  </form>
                ) : (
                  <div className="text-center">
                    <div className="text-success mb-3">
                      <svg width="48" height="48" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                      </svg>
                    </div>
                    <p className="text-muted">
                      Email reset mật khẩu đã được gửi đến <strong>{resetEmail}</strong>. Vui lòng kiểm tra hộp thư (bao gồm thư mục Spam) để đặt lại mật khẩu.
                    </p>
                    <button
                      onClick={() => {
                        setShowResetModal(false);
                        setResetStep(1);
                        setResetEmail('');
                      }}
                      className="btn btn-link text-primary fw-medium text-decoration-none mt-3"
                    >
                      Đóng
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Register;