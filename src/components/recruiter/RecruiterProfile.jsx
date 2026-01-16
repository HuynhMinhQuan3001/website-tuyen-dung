import React, { useState, useCallback } from 'react';
import { useUserStore } from '../../store';
import { updateProfile } from '../../services/api';
import Toast from '../Toast';
import BasicInfo from './BasicInfo';
import SocialLinks from './SocialLinks';
import Certifications from './Certifications';
import JobInfo from './JobInfo';

const RecruiterProfile = () => {
  const user = useUserStore(state => state.user);
  const updateUser = useUserStore(state => state.updateUser);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.profile?.name || '',
    phone: user?.profile?.phone || '',
    address: user?.profile?.address || '',
    title: user?.profile?.title || '',
    bio: user?.profile?.bio || '',
    socialLinks: {
      linkedin: user?.profile?.socialLinks?.linkedin || '',
      github: user?.profile?.socialLinks?.github || '',
      portfolio: user?.profile?.socialLinks?.portfolio || ''
    },
    certifications: user?.profile?.certifications || [],
    jobInfo: {
      position: user?.profile?.jobInfo?.position || '',
      experience: user?.profile?.jobInfo?.experience || '',
      salary: user?.profile?.jobInfo?.salary || '',
      type: user?.profile?.jobInfo?.type || '',
      description: user?.profile?.jobInfo?.description || '',
      requirements: user?.profile?.jobInfo?.requirements || ''
    }
  });

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    if (name.startsWith('social_')) {
      const socialNetwork = name.split('_')[1];
      setFormData(prev => ({
        ...prev,
        socialLinks: {
          ...prev.socialLinks,
          [socialNetwork]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  }, []);

  const handleJobInfoChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      jobInfo: {
        ...prev.jobInfo,
        [name]: value
      }
    }));
  }, []);

  const handleCertificationChange = useCallback((index, field, value) => {
    setFormData(prev => {
      const newCertifications = [...prev.certifications];
      newCertifications[index] = {
        ...newCertifications[index],
        [field]: value
      };
      return {
        ...prev,
        certifications: newCertifications
      };
    });
  }, []);

  const addCertification = useCallback(() => {
    setFormData(prev => ({
      ...prev,
      certifications: [
        ...prev.certifications,
        { name: '', issuer: '', date: '', url: '' }
      ]
    }));
  }, []);

  const removeCertification = useCallback((index) => {
    setFormData(prev => ({
      ...prev,
      certifications: prev.certifications.filter((_, i) => i !== index)
    }));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await updateProfile(formData);
      if (response.data.success) {
        updateUser(response.data.user);
        Toast.success('Cập nhật thông tin thành công');
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      Toast.error(error.message || 'Không thể cập nhật thông tin');
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.profile?.name || '',
      phone: user?.profile?.phone || '',
      address: user?.profile?.address || '',
      title: user?.profile?.title || '',
      bio: user?.profile?.bio || '',
      socialLinks: {
        linkedin: user?.profile?.socialLinks?.linkedin || '',
        github: user?.profile?.socialLinks?.github || '',
        portfolio: user?.profile?.socialLinks?.portfolio || ''
      },
      certifications: user?.profile?.certifications || [],
      jobInfo: {
        position: user?.profile?.jobInfo?.position || '',
        experience: user?.profile?.jobInfo?.experience || '',
        salary: user?.profile?.jobInfo?.salary || '',
        type: user?.profile?.jobInfo?.type || '',
        description: user?.profile?.jobInfo?.description || '',
        requirements: user?.profile?.jobInfo?.requirements || ''
      }
    });
    setIsEditing(false);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">
          Thông tin nhà tuyển dụng
        </h2>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
        >
          {isEditing ? 'Hủy' : 'Chỉnh sửa'}
        </button>
      </div>

      {isEditing ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          <BasicInfo
            data={formData}
            isEditing={true}
            onChange={handleInputChange}
          />

          <SocialLinks
            socialLinks={formData.socialLinks}
            isEditing={true}
            onChange={handleInputChange}
          />

          <JobInfo
            jobData={formData.jobInfo}
            isEditing={true}
            onChange={handleJobInfoChange}
          />

          <Certifications
            certifications={formData.certifications}
            isEditing={true}
            onAdd={addCertification}
            onRemove={removeCertification}
            onChange={handleCertificationChange}
          />

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              Lưu thay đổi
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          <BasicInfo data={formData} isEditing={false} />
          <SocialLinks socialLinks={formData.socialLinks} isEditing={false} />
          <JobInfo jobData={formData.jobInfo} isEditing={false} />
          <Certifications certifications={formData.certifications} isEditing={false} />
        </div>
      )}
    </div>
  );
};

export default RecruiterProfile; 