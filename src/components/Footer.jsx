import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Facebook, Linkedin } from 'lucide-react';

// Animation variants for sections
const sectionVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

const Footer = () => {
  return (
    <footer className="bg-gradient-to-b from-gray-800 to-blue-900 text-white pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Logo and Description */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={sectionVariants}
            className="flex flex-col items-start"
          >
            <Link to="/" className="flex items-center mb-4">
              <img className="h-10 w-auto" src="/logo-white.svg" alt="ConCaCon Logo" />
              <span className="ml-3 text-2xl font-bold">JobFlow</span>
            </Link>
            <p className="text-gray-200 text-sm leading-relaxed">
              Nền tảng tuyển dụng và tạo CV trực tuyến hàng đầu Việt Nam
            </p>
            <div className="flex space-x-5 mt-6">
              <motion.a
                href="#"
                className="text-gray-200 hover:text-blue-400 transition-colors duration-200"
                whileHover={{ scale: 1.2, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
              >
                <span className="sr-only">Facebook</span>
                <Facebook className="h-7 w-7" />
              </motion.a>
              <motion.a
                href="#"
                className="text-gray-200 hover:text-blue-400 transition-colors duration-200"
                whileHover={{ scale: 1.2, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
              >
                <span className="sr-only">LinkedIn</span>
                <Linkedin className="h-7 w-7" />
              </motion.a>
            </div>
          </motion.div>

          {/* For Candidates */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={sectionVariants}
          >
            <h3 className="text-xl font-bold text-white mb-5">Dành cho ứng viên</h3>
            <ul className="space-y-3">
              {[
                { to: '/jobs', label: 'Tìm việc làm' },
                { to: '/cv/new', label: 'Tạo CV' },
                { to: '/cv-manager', label: 'Quản lý CV' },
                { to: '/companies', label: 'Danh sách công ty' },
                { to: '/career-advice', label: 'Cẩm nang nghề nghiệp' },
              ].map((item, index) => (
                <li key={index}>
                  <Link
                    to={item.to}
                    className="text-gray-200 text-sm hover:text-blue-400 hover:underline transition-all duration-200"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* For Recruiters */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={sectionVariants}
          >
            <h3 className="text-xl font-bold text-white mb-5">Dành cho nhà tuyển dụng</h3>
            <ul className="space-y-3">
              {[
                { to: '/recruitment-services', label: 'Dịch vụ tuyển dụng' },
                { to: '/post-job', label: 'Đăng tin tuyển dụng' },
                { to: '/resume-search', label: 'Tìm kiếm CV' },
              ].map((item, index) => (
                <li key={index}>
                  <Link
                    to={item.to}
                    className="text-gray-200 text-sm hover:text-blue-400 hover:underline transition-all duration-200"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={sectionVariants}
          >
            <h3 className="text-xl font-bold text-white mb-5">Liên hệ</h3>
            <ul className="space-y-4">
              <li className="flex items-start text-sm">
                <MapPin className="h-5 w-5 text-gray-200 mt-0.5 mr-3" />
                <span className="text-gray-200">123 Nguyễn Huệ, Quận 1, TP.HCM</span>
              </li>
              <li className="flex items-start text-sm">
                <Phone className="h-5 w-5 text-gray-200 mt-0.5 mr-3" />
                <span className="text-gray-200">(84) 123 456 789</span>
              </li>
              <li className="flex items-start text-sm">
                <Mail className="h-5 w-5 text-gray-200 mt-0.5 mr-3" />
                <span className="text-gray-200">contact@JobFlow.vn</span>
              </li>
            </ul>
          </motion.div>
        </div>

        <div className="mt-10 pt-8 border-t border-gray-600 text-sm text-gray-200 text-center">
          <p>© {new Date().getFullYear()} JobFlow. Tất cả các quyền được bảo lưu.</p>
        </div>
      </div>
    </footer>
  );
};

export default React.memo(Footer);