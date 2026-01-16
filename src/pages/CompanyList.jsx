import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchCompanies } from '../services/api';
import Toast from '../components/Toast';

const CompanyList = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const companiesResponse = await fetchCompanies();
      setCompanies(companiesResponse.data);
    } catch (error) {
      console.error('Error loading companies:', error);
      Toast.error('Không thể tải danh sách công ty');
    } finally {
      setLoading(false);
    }
  };

  const filteredCompanies = companies.filter(company => {
    const matchesSearch = company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         company.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation = !location || company.location.toLowerCase().includes(location.toLowerCase());
    return matchesSearch && matchesLocation;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-b from-gray-50 to-white min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-8">
            Danh Sách Công Ty
          </h1>
        
          {/* Search and Filter Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-xl shadow-md">
            <div>
              <input
                type="text"
                placeholder="Tìm kiếm công ty..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <input
                type="text"
                placeholder="Địa điểm..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Company Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCompanies.map((company) => (
            <Link
              key={company._id}
              to={`/companies/${company._id}`}
              className="block bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-md transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
            >
              <div className="relative h-48">
                <img
                  src={company.coverImage || '/default-company-cover.jpg'}
                  alt={company.name}
                  className="w-full h-full object-cover rounded-t-xl"
                />
                <img
                  src={company.logo || '/default-company-logo.png'}
                  alt={`${company.name} logo`}
                  className="absolute -bottom-6 left-4 w-20 h-20 rounded-lg border-4 border-white bg-white object-contain shadow-md"
                />
              </div>
              <div className="p-6 pt-10">
                <h3 className="text-xl font-semibold text-gray-900">{company.name}</h3>
                <p className="mt-4 text-gray-700 text-sm line-clamp-2 leading-relaxed">
                  {company.description}
                </p>
                <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
                  <span>{company.industry}</span>
                  <span>{company.location}</span>
                </div>
                {company.rating > 0 && (
                  <div className="mt-4 flex items-center">
                    <span className="text-yellow-400">★</span>
                    <span className="ml-1 text-sm text-gray-700">{company.rating.toFixed(1)}</span>
                    <span className="ml-2 text-sm text-gray-500">
                      ({company.reviews?.length || 0} đánh giá)
                    </span>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>

        {filteredCompanies.length === 0 && (
          <div className="text-center py-16">
            <h3 className="text-lg font-medium text-gray-900">Không tìm thấy công ty nào</h3>
            <p className="mt-3 text-gray-600">Vui lòng thử tìm kiếm với điều kiện khác</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompanyList;