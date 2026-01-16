import React from 'react';
import { Link } from 'react-router-dom';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import { motion } from 'framer-motion';
import { MapPin, DollarSign, Calendar } from 'lucide-react';

const JobCard = ({ job }) => {
  const formatSalary = (salary) => {
    if (!salary) return 'Thỏa thuận';
    if (typeof salary === 'object' && salary.min && salary.max) {
      return `${salary.min} - ${salary.max} ${salary.currency || 'VNĐ'}`;
    }
    return `${salary} VNĐ`;
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Hôm nay';
    if (diffDays === 1) return 'Hôm qua';
    if (diffDays < 7) return `${diffDays} ngày trước`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} tuần trước`;
    return `${Math.floor(diffDays / 30)} tháng trước`;
  };

  // Animation for the card
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  };

  return (
    <motion.div
      className="bg-white shadow-lg rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
      initial="hidden"
      animate="visible"
      variants={cardVariants}
      whileHover={{ scale: 1.02 }}
    >
      <div className="p-6 flex items-start">
        {/* Company Logo */}
        <div className="w-20 h-20 flex-shrink-0 bg-gray-100 rounded-lg p-2 shadow-md">
          <LazyLoadImage
            src={job.company?.logo || '/default-company-logo.png'} // Lấy logo từ công ty
            alt={job.company?.name || 'Company logo'}
            effect="blur"
            className="w-full h-full object-contain transform hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.target.src = '/default-company-logo.png'; // Fallback nếu logo không tồn tại
              console.warn(`Logo không tồn tại cho công ty ${job.company?.name}: ${job.company?.logo}`);
            }}
          />
        </div>

        {/* Job Info */}
        <div className="ml-5 flex-grow">
          <Link
            to={`/jobs/${job._id}`}
            className="text-xl font-bold text-gray-800 hover:text-blue-600 transition-colors duration-200"
          >
            {job.title}
          </Link>
          <Link
            to={`/companies/${job.companyId}`}
            className="block text-gray-600 mt-1 hover:text-blue-500 transition-colors duration-200"
          >
            {job.company?.name || 'Công ty ẩn danh'}
          </Link>
          <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-600">
            <span className="flex items-center">
              <MapPin className="w-4 h-4 mr-1 text-blue-500" />
              {job.location}
            </span>
            <span className="flex items-center">
              <DollarSign className="w-4 h-4 mr-1 text-blue-500" />
              {formatSalary(job.salary)}
            </span>
            <span className="flex items-center">
              <Calendar className="w-4 h-4 mr-1 text-blue-500" />
              {formatDate(job.postedDate)}
            </span>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="px-6 pb-6 flex justify-end">
        <Link
          to={`/jobs/${job._id}`}
          className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md transition-all duration-300 transform hover:scale-105"
        >
          Xem Chi Tiết
        </Link>
      </div>
    </motion.div>
  );
};

export default React.memo(JobCard);