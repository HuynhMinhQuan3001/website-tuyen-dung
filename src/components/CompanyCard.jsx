import React from 'react';
import { Link } from 'react-router-dom';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';

const CompanyCard = ({ company }) => {
  // Format ratings to display stars with animation
  const renderRating = (rating) => {
    const stars = [];
    const fullStar = Math.floor(rating);
    const hasHalfStar = rating - fullStar >= 0.5;

    for (let i = 0; i < 5; i++) {
      const starVariants = {
        hidden: { scale: 0, opacity: 0 },
        visible: { scale: 1, opacity: 1, transition: { delay: i * 0.1, type: 'spring', stiffness: 300 } },
      };

      if (i < fullStar) {
        stars.push(
          <motion.svg
            key={i}
            className="w-5 h-5 text-yellow-400"
            fill="currentColor"
            viewBox="0 0 20 20"
            variants={starVariants}
            initial="hidden"
            animate="visible"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </motion.svg>
        );
      } else if (i === fullStar && hasHalfStar) {
        stars.push(
          <motion.svg
            key={i}
            className="w-5 h-5 text-yellow-400"
            fill="currentColor"
            viewBox="0 0 20 20"
            variants={starVariants}
            initial="hidden"
            animate="visible"
          >
            <defs>
              <linearGradient id={`half-star-${company.id}`} x1="0" x2="100%" y1="0" y2="0">
                <stop offset="50%" stopColor="currentColor" />
                <stop offset="50%" stopColor="#D1D5DB" />
              </linearGradient>
            </defs>
            <path
              fill={`url(#half-star-${company.id})`}
              d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
            />
          </motion.svg>
        );
      } else {
        stars.push(
          <motion.svg
            key={i}
            className="w-5 h-5 text-gray-300"
            fill="currentColor"
            viewBox="0 0 20 20"
            variants={starVariants}
            initial="hidden"
            animate="visible"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </motion.svg>
        );
      }
    }

    return (
      <div className="flex items-center">
        {stars}
        <span className="ml-2 text-sm text-gray-600 font-medium">{rating.toFixed(1)}</span>
      </div>
    );
  };

  // Animation variants for the card
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  };

  return (
    <motion.div
      className="relative bg-white rounded-xl shadow-lg overflow-hidden transform transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
      initial="hidden"
      animate="visible"
      variants={cardVariants}
      whileHover={{ scale: 1.02 }}
    >
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-gray-50 to-transparent opacity-70"></div>

      <div className="relative p-5">
        <div className="flex items-start space-x-4">
          {/* Company Logo */}
          <div className="relative w-20 h-20 flex-shrink-0 bg-gray-100 rounded-lg shadow-md flex items-center justify-center">
            <LazyLoadImage
              src={company.logo || '/default-company-logo.png'}
              alt={company.name}
              effect="blur"
              className="w-full h-full object-contain p-2"
              onError={(e) => {
                e.target.src = '/default-company-logo.png';
                console.warn(`Logo không tồn tại cho công ty ${company.name}: ${company.logo}`);
              }}
            />
          </div>

          {/* Company Info */}
          <div className="flex-1">
            <Link
              to={`/companies/${company.id}`}
              className="text-xl font-bold text-gray-800 hover:text-indigo-600 transition-colors duration-200"
            >
              {company.name}
            </Link>
            <div className="mt-2">{renderRating(company.rating || 0)}</div>
            <div className="mt-2 flex items-center text-sm text-gray-500">
              <MapPin className="w-4 h-4 mr-1 text-indigo-500" />
              <span>{company.location}</span>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mt-4">
          <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
            {company.description}
          </p>
        </div>
      </div>

      {/* Action Button */}
      <div className="px-5 pb-5 flex justify-end">
        <Link
          to={`/companies/${company.id}`}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md transition-all duration-300 transform hover:scale-105"
        >
          Xem Chi Tiết
        </Link>
      </div>
    </motion.div>
  );
};

export default React.memo(CompanyCard);