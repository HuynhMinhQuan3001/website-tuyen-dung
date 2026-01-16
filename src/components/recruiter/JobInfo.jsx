import React from 'react';

const JobInfo = ({ jobData, isEditing, onChange }) => {
  if (isEditing) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900">Thông tin công việc</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Vị trí công việc
              <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="position"
              value={jobData.position}
              onChange={onChange}
              className="mt-1 input-field"
              placeholder="Ví dụ: Frontend Developer"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Kinh nghiệm yêu cầu
            </label>
            <input
              type="text"
              name="experience"
              value={jobData.experience}
              onChange={onChange}
              className="mt-1 input-field"
              placeholder="Ví dụ: 2 năm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Mức lương
            </label>
            <input
              type="text"
              name="salary"
              value={jobData.salary}
              onChange={onChange}
              className="mt-1 input-field"
              placeholder="Ví dụ: 1000-2000 USD"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Loại hình công việc
            </label>
            <select
              name="type"
              value={jobData.type}
              onChange={onChange}
              className="mt-1 input-field"
            >
              <option value="">Chọn loại hình</option>
              <option value="full-time">Toàn thời gian</option>
              <option value="part-time">Bán thời gian</option>
              <option value="contract">Hợp đồng</option>
              <option value="freelance">Freelance</option>
              <option value="internship">Thực tập</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Mô tả công việc
          </label>
          <textarea
            name="description"
            value={jobData.description}
            onChange={onChange}
            rows={4}
            className="mt-1 input-field"
            placeholder="Mô tả chi tiết về công việc..."
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Yêu cầu ứng viên
          </label>
          <textarea
            name="requirements"
            value={jobData.requirements}
            onChange={onChange}
            rows={4}
            className="mt-1 input-field"
            placeholder="Các yêu cầu đối với ứng viên..."
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-500 mb-4">Thông tin công việc</h3>
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="text-sm font-medium text-gray-500">Vị trí công việc</h4>
            <p className="text-sm text-gray-900">{jobData.position || 'Chưa cập nhật'}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500">Kinh nghiệm yêu cầu</h4>
            <p className="text-sm text-gray-900">{jobData.experience || 'Chưa cập nhật'}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500">Mức lương</h4>
            <p className="text-sm text-gray-900">{jobData.salary || 'Chưa cập nhật'}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500">Loại hình công việc</h4>
            <p className="text-sm text-gray-900">
              {jobData.type === 'full-time' && 'Toàn thời gian'}
              {jobData.type === 'part-time' && 'Bán thời gian'}
              {jobData.type === 'contract' && 'Hợp đồng'}
              {jobData.type === 'freelance' && 'Freelance'}
              {jobData.type === 'internship' && 'Thực tập'}
              {!jobData.type && 'Chưa cập nhật'}
            </p>
          </div>
        </div>
        {jobData.description && (
          <div>
            <h4 className="text-sm font-medium text-gray-500">Mô tả công việc</h4>
            <p className="text-sm text-gray-900 whitespace-pre-line mt-1">
              {jobData.description}
            </p>
          </div>
        )}
        {jobData.requirements && (
          <div>
            <h4 className="text-sm font-medium text-gray-500">Yêu cầu ứng viên</h4>
            <p className="text-sm text-gray-900 whitespace-pre-line mt-1">
              {jobData.requirements}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobInfo; 