import React from 'react';

const BasicInfo = ({ data, isEditing, onChange }) => {
  const fields = [
    { name: 'name', label: 'Họ tên', type: 'text', required: true },
    { name: 'phone', label: 'Số điện thoại', type: 'tel' },
    { name: 'address', label: 'Địa chỉ', type: 'text' },
    { name: 'title', label: 'Chức danh', type: 'text' }
  ];

  if (isEditing) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {fields.map(field => (
          <div key={field.name}>
            <label className="block text-sm font-medium text-gray-700">
              {field.label}
              {field.required && <span className="text-red-500">*</span>}
            </label>
            <input
              type={field.type}
              name={field.name}
              value={data[field.name]}
              onChange={onChange}
              className="mt-1 input-field"
              required={field.required}
            />
          </div>
        ))}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700">
            Giới thiệu
          </label>
          <textarea
            name="bio"
            value={data.bio}
            onChange={onChange}
            rows={3}
            className="mt-1 input-field"
            placeholder="Giới thiệu ngắn về bản thân và kinh nghiệm của bạn..."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {fields.map(field => (
          <div key={field.name}>
            <h3 className="text-sm font-medium text-gray-500">{field.label}</h3>
            <p className="mt-1 text-sm text-gray-900">
              {data[field.name] || 'Chưa cập nhật'}
            </p>
          </div>
        ))}
      </div>
      {data.bio && (
        <div>
          <h3 className="text-sm font-medium text-gray-500">Giới thiệu</h3>
          <p className="mt-1 text-sm text-gray-900 whitespace-pre-line">
            {data.bio}
          </p>
        </div>
      )}
    </div>
  );
};

export default BasicInfo; 