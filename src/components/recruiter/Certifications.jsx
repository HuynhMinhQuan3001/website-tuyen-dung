import React from 'react';

const Certifications = ({ certifications, isEditing, onAdd, onRemove, onChange }) => {
  if (isEditing) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">Chứng chỉ</h3>
          <button
            type="button"
            onClick={onAdd}
            className="px-3 py-1 text-sm text-blue-600 border border-blue-600 rounded hover:bg-blue-50"
          >
            + Thêm chứng chỉ
          </button>
        </div>
        {certifications.map((cert, index) => (
          <div key={index} className="border rounded-lg p-4 space-y-4">
            <div className="flex justify-between">
              <h4 className="font-medium">Chứng chỉ #{index + 1}</h4>
              <button
                type="button"
                onClick={() => onRemove(index)}
                className="text-red-600 hover:text-red-800"
              >
                Xóa
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Tên chứng chỉ
                </label>
                <input
                  type="text"
                  value={cert.name}
                  onChange={(e) => onChange(index, 'name', e.target.value)}
                  className="mt-1 input-field"
                  placeholder="Ví dụ: AWS Solutions Architect"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Tổ chức cấp
                </label>
                <input
                  type="text"
                  value={cert.issuer}
                  onChange={(e) => onChange(index, 'issuer', e.target.value)}
                  className="mt-1 input-field"
                  placeholder="Ví dụ: Amazon Web Services"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Ngày cấp
                </label>
                <input
                  type="date"
                  value={cert.date ? new Date(cert.date).toISOString().split('T')[0] : ''}
                  onChange={(e) => onChange(index, 'date', e.target.value)}
                  className="mt-1 input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Link xác thực
                </label>
                <input
                  type="url"
                  value={cert.url}
                  onChange={(e) => onChange(index, 'url', e.target.value)}
                  className="mt-1 input-field"
                  placeholder="https://..."
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!certifications.length) {
    return null;
  }

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-500 mb-4">Chứng chỉ</h3>
      <div className="space-y-4">
        {certifications.map((cert, index) => (
          <div key={index} className="border rounded-lg p-4">
            <h4 className="font-medium text-gray-900">{cert.name}</h4>
            <p className="text-sm text-gray-600">{cert.issuer}</p>
            <p className="text-sm text-gray-500">
              {cert.date ? new Date(cert.date).toLocaleDateString('vi-VN') : 'Chưa cập nhật ngày'}
            </p>
            {cert.url && (
              <a
                href={cert.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:underline"
              >
                Xem chứng chỉ
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Certifications; 