import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { User, Briefcase, GraduationCap, Plus, Trash2, Eye, Save, Palette, Award } from 'lucide-react';
import html2pdf from 'html2pdf.js';
import Toast from './Toast';

// CV templates with enhanced styling
const templates = {
  simple: {
    id: 'simple',
    name: 'Đơn giản',
    className: 'font-sans bg-white p-[1.5cm] rounded-lg border-2 border-gray-200',
    headerStyle: 'flex items-start mb-6',
    sectionStyle: 'mb-0',
    skillStyle: 'bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs mr-2 mb-1',
    textColor: 'text-orange-600',
    previewColor: 'bg-gray-100',
  },
  professional: {
    id: 'professional',
    name: 'Chuyên nghiệp',
    className: 'font-sans bg-white p-[1.5cm] rounded-lg border-2 border-blue-200 border-t-4 border-blue-600',
    headerStyle: 'flex items-start mb-6',
    sectionStyle: 'mb-0',
    skillStyle: 'bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs mr-2 mb-1',
    textColor: 'text-green-800',
    previewColor: 'bg-blue-200',
  },
  modern: {
    id: 'modern',
    name: 'Hiện đại',
    className: 'font-sans bg-gradient-to-br from-indigo-50 to-purple-50 text-gray-800 rounded-xl shadow-2xl p-8 border-0 overflow-hidden relative',
    headerStyle: 'bg-indigo-100 p-4 rounded-lg mb-6 flex items-center justify-between',
    sectionStyle: 'bg-white p-4 rounded-lg shadow-inner mb-4',
    skillStyle: 'bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm shadow-sm mr-2 mb-2',
    textColor: 'text-indigo-800',
    previewColor: 'bg-blue-100',
  },
};

const defaultValues = {
  personalInfo: {
    name: '',
    email: '',
    phone: '',
    address: '',
    title: '',
    photo: '',
    dob: '',
    socialMedia: '',
  },
  skills: [''],
  skillsCertificates: [],
  experience: [
    {
      title: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
    },
  ],
  education: [
    {
      school: '',
      degree: '',
      field: '',
      startDate: '',
      endDate: '',
      description: '',
    },
  ],
  objective: '',
  awards: [{ year: '', event: '', award: '' }],
  certificates: [''],
};

const CVEditor = ({ initialData, onSave, cvId }) => {
  const [selectedTemplate, setSelectedTemplate] = useState(templates.simple);
  const [previewMode, setPreviewMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [skillsCertificates, setSkillsCertificates] = useState([]);

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({
    defaultValues: initialData || defaultValues,
  });

  const formValues = watch();

  useEffect(() => {
    if (initialData) {
      reset(initialData);
      if (initialData.templateId && templates[initialData.templateId]) {
        setSelectedTemplate(templates[initialData.templateId]);
      }
      if (initialData.personalInfo?.photo) {
        setPhotoPreview(initialData.personalInfo.photo);
      }
      if (initialData.skillsCertificates) {
        setSkillsCertificates(initialData.skillsCertificates);
      }
    }
  }, [initialData, reset]);

  const onSubmit = async (data) => {
    try {
      if (!data.personalInfo.name) {
        Toast.error('Vui lòng nhập họ tên');
        return;
      }
      if (!data.personalInfo.email) {
        Toast.error('Vui lòng nhập email');
        return;
      }
      if (!selectedTemplate) {
        Toast.error('Vui lòng chọn mẫu CV');
        return;
      }

      const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
      if (!emailRegex.test(data.personalInfo.email)) {
        Toast.error('Email không hợp lệ');
        return;
      }

      setIsLoading(true);
      const cvData = {
        templateId: selectedTemplate.id,
        content: {
          personalInfo: {
            name: data.personalInfo.name.trim(),
            email: data.personalInfo.email.trim(),
            phone: data.personalInfo.phone?.trim() || '',
            address: data.personalInfo.address?.trim() || '',
            title: data.personalInfo.title?.trim() || '',
            photo: data.personalInfo.photo || '',
            dob: data.personalInfo.dob?.trim() || '',
            socialMedia: data.personalInfo.socialMedia?.trim() || '',
          },
          skills: Array.isArray(data.skills) ? data.skills.filter(skill => skill.trim()) : [],
          skillsCertificates: Array.isArray(data.skillsCertificates) ? data.skillsCertificates : [],
          experience: Array.isArray(data.experience)
            ? data.experience.map(exp => ({
                title: exp.title?.trim() || '',
                company: exp.company?.trim() || '',
                location: exp.location?.trim() || '',
                startDate: exp.startDate || '',
                endDate: exp.endDate || '',
                current: exp.current || false,
                description: exp.description?.trim() || '',
              }))
            : [],
          education: Array.isArray(data.education)
            ? data.education.map(edu => ({
                school: edu.school?.trim() || '',
                degree: edu.degree?.trim() || '',
                field: edu.field?.trim() || '',
                startDate: edu.startDate || '',
                endDate: edu.endDate || '',
                description: edu.description?.trim() || '',
              }))
            : [],
          objective: data.objective?.trim() || '',
          awards: Array.isArray(data.awards)
            ? data.awards.map(award => ({
                year: award.year?.trim() || '',
                event: award.event?.trim() || '',
                award: award.award?.trim() || '',
              }))
            : [],
          certificates: Array.isArray(data.certificates) ? data.certificates.filter(cert => cert.trim()) : [],
        },
      };

      if (onSave) {
        await onSave(cvData);
      }
    } catch (error) {
      console.error('Error in form submission:', error);
      Toast.error('Có lỗi xảy ra khi lưu CV');
    } finally {
      setIsLoading(false);
    }
  };

  const downloadPDF = () => {
    const element = document.getElementById('cv-preview');
    const opt = {
      margin: 1.5,
      filename: `cv-${Date.now()}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'cm', format: 'a4', orientation: 'portrait' },
    };

    html2pdf().set(opt).from(element).save().then(() => {
      Toast.success('CV đã được tải xuống thành công!');
    });
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const maxSizeMB = 10;
      if (file.size > maxSizeMB * 1024 * 1024) {
        Toast.error(`File ảnh quá lớn! Vui lòng chọn file nhỏ hơn ${maxSizeMB}MB.`);
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
        setValue('personalInfo.photo', reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCertificateUpload = (index, e) => {
    const file = e.target.files[0];
    if (file) {
      const maxSizeMB = 10;
      if (file.size > maxSizeMB * 1024 * 1024) {
        Toast.error(`File chứng nhận quá lớn! Vui lòng chọn file nhỏ hơn ${maxSizeMB}MB.`);
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const updatedCertificates = [...skillsCertificates];
        updatedCertificates[index] = reader.result;
        setSkillsCertificates(updatedCertificates);
        setValue('skillsCertificates', updatedCertificates);
      };
      reader.readAsDataURL(file);
    }
  };

  const addSkill = () => {
    const currentSkills = watch('skills') || [];
    setValue('skills', [...currentSkills, '']);
  };

  const removeSkill = (index) => {
    const currentSkills = watch('skills') || [];
    const updatedCertificates = [...skillsCertificates];
    updatedCertificates.splice(index, 1);
    setSkillsCertificates(updatedCertificates);
    setValue('skills', currentSkills.filter((_, i) => i !== index));
    setValue('skillsCertificates', updatedCertificates);
  };

  const addExperience = () => {
    const currentExperience = watch('experience') || [];
    setValue('experience', [
      ...currentExperience,
      {
        title: '',
        company: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        description: '',
      },
    ]);
  };

  const removeExperience = (index) => {
    const currentExperience = watch('experience') || [];
    setValue('experience', currentExperience.filter((_, i) => i !== index));
  };

  const addEducation = () => {
    const currentEducation = watch('education') || [];
    setValue('education', [
      ...currentEducation,
      {
        school: '',
        degree: '',
        field: '',
        startDate: '',
        endDate: '',
        description: '',
      },
    ]);
  };

  const removeEducation = (index) => {
    const currentEducation = watch('education') || [];
    setValue('education', currentEducation.filter((_, i) => i !== index));
  };

  const addAward = () => {
    const currentAwards = watch('awards') || [];
    setValue('awards', [...currentAwards, { year: '', event: '', award: '' }]);
  };

  const removeAward = (index) => {
    const currentAwards = watch('awards') || [];
    setValue('awards', currentAwards.filter((_, i) => i !== index));
  };

  const addCertificate = () => {
    const currentCertificates = watch('certificates') || [];
    setValue('certificates', [...currentCertificates, '']);
  };

  const removeCertificate = (index) => {
    const currentCertificates = watch('certificates') || [];
    setValue('certificates', currentCertificates.filter((_, i) => i !== index));
  };

  // Animation for sections
  const sectionVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 bg-gray-50 min-h-screen">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
        {previewMode ? (
          <div className="my-8">
            <div id="cv-preview" className={`w-[21cm] mx-auto ${selectedTemplate.className}`}>
              {selectedTemplate.id === 'simple' && (
                <>
                  <div className="flex items-start mb-[1.5cm]">
                    <div className="w-[8cm] h-[8cm] rounded-full border-2 border-white flex items-center justify-center text-gray-500 text-2xl font-bold">
                      {photoPreview ? (
                        <img src={photoPreview} alt="Profile" className="w-full h-full object-cover rounded-full" />
                      ) : (
                        formValues.personalInfo?.name?.charAt(0) || 'A'
                      )}
                    </div>
                    <div className="ml-[1cm] flex-1">
                      <h1 className="text-[24px] font-bold text-black">{formValues.personalInfo?.name || "NGUYỄN VÂN A"}</h1>
                      <p className="text-[14px] text-[#666] mt-[0.3cm]">{formValues.personalInfo?.title || "Nhân viên tư vấn"}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-[35%_65%] gap-[1.5cm]">
                    <div className="bg-[#E6F0FA] p-[1cm] rounded-lg">
                      <div className="mb-[1.2cm]">
                        <h2 className="text-[16px] font-bold text-orange-600 mb-[0.5cm]">THÔNG TIN CÁ NHÂN</h2>
                        <div className="text-[12px] text-black space-y-[0.5cm]">
                          {formValues.personalInfo?.dob && (
                            <p className="flex items-center">
                              <svg className="w-4 h-4 mr-[0.5cm] text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              {formValues.personalInfo.dob}
                            </p>
                          )}
                          {formValues.personalInfo?.phone && (
                            <p className="flex items-center">
                              <svg className="w-4 h-4 mr-[0.5cm] text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                              </svg>
                              {formValues.personalInfo.phone}
                            </p>
                          )}
                          {formValues.personalInfo?.email && (
                            <p className="flex items-center">
                              <svg className="w-4 h-4 mr-[0.5cm] text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                              </svg>
                              {formValues.personalInfo.email}
                            </p>
                          )}
                          {formValues.personalInfo?.address && (
                            <p className="flex items-center">
                              <svg className="w-4 h-4 mr-[0.5cm] text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              {formValues.personalInfo.address}
                            </p>
                          )}
                          {formValues.personalInfo?.socialMedia && (
                            <p className="flex items-center">
                              <svg className="w-4 h-4 mr-[0.5cm] text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                              </svg>
                              {formValues.personalInfo.socialMedia}
                            </p>
                          )}
                        </div>
                      </div>

                      {formValues.skills?.length > 0 && (
                        <div className="mb-[1.2cm]">
                          <h2 className="text-[16px] font-bold text-orange-600 mb-[0.5cm]">CÁC KỸ NĂNG</h2>
                          <ul className="text-[12px] text-black list-disc list-inside space-y-[0.4cm]">
                            {formValues.skills.map((skill, index) => skill && (
                              <li key={index} className="flex items-center">
                                <span className="text-orange-600 mr-2">•</span>
                                {skill}
                                {skillsCertificates[index] && (
                                  <a
                                    href={skillsCertificates[index]}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="ml-2 text-blue-600 hover:text-blue-800 text-xs"
                                  >
                                    [Xem chứng nhận]
                                  </a>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {formValues.awards?.length > 0 && (
                        <div className="mb-[1.2cm]">
                          <h2 className="text-[16px] font-bold text-orange-600 mb-[0.5cm]">DANH HIỆU VÀ GIẢI THƯỞNG</h2>
                          <div className="text-[12px] text-black space-y-[0.5cm]">
                            {formValues.awards.map((award, index) => (award.year || award.event || award.award) && (
                              <p key={index}>
                                {award.year} - {award.event} - {award.award}
                              </p>
                            ))}
                          </div>
                        </div>
                      )}

                      {formValues.certificates?.length > 0 && (
                        <div className="mb-[1.2cm]">
                          <h2 className="text-[16px] font-bold text-orange-600 mb-[0.5cm]">CHỨNG CHỈ</h2>
                          <ul className="text-[12px] text-black list-disc list-inside space-y-[0.4cm]">
                            {formValues.certificates.map((cert, index) => cert && (
                              <li key={index}>
                                <span className="text-orange-600 mr-2">•</span>
                                {cert}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="bg-[#E6F0FA] p-[1cm] rounded-lg">
                      {formValues.objective && (
                        <div className="mb-[1.5cm]">
                          <h2 className="text-[16px] font-bold text-orange-600 mt-[1cm] mb-[0.5cm]">MỤC TIÊU NGHỀ NGHIỆP</h2>
                          <p className="text-[12px] text-black leading-[1.2]">{formValues.objective}</p>
                        </div>
                      )}

                      {formValues.education?.length > 0 && (
                        <div className="mb-[1.5cm]">
                          <h2 className="text-[16px] font-bold text-orange-600 mb-[0.5cm]">HỌC VẤN</h2>
                          <div className="space-y-[0.8cm]">
                            {formValues.education.map((edu, index) => (
                              <div key={index} className="relative pl-[1cm]">
                                <div className="absolute left-0 top-0 w-[8px] h-[8px] rounded-full bg-orange-600"></div>
                                <div className="text-[12px]">
                                  <p className="text-gray-500">{edu.startDate} - {edu.endDate}</p>
                                  <p className="text-[14px] font-bold">{edu.school} - {edu.field}</p>
                                  {edu.degree && <p className="text-[12px]">{edu.degree}</p>}
                                  {edu.description && <p className="text-[12px] mt-1">{edu.description}</p>}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formValues.experience?.length > 0 && (
                        <div className="mb-[1.5cm]">
                          <h2 className="text-[16px] font-bold text-orange-600 mb-[0.5cm]">KINH NGHIỆM LÀM VIỆC</h2>
                          <div className="space-y-[1cm]">
                            {formValues.experience.map((exp, index) => (
                              <div key={index} className="relative pl-[1cm]">
                                <div className="absolute left-0 top-0 w-[8px] h-[8px] rounded-full bg-orange-600"></div>
                                <div className="text-[12px]">
                                  <p className="text-gray-500">{exp.startDate} - {exp.endDate || (exp.current ? 'Hiện tại' : '')}</p>
                                  <p className="text-[14px] font-bold">{exp.company} - {exp.title}</p>
                                  {exp.location && <p className="text-[12px]">{exp.location}</p>}
                                  {exp.description && (
                                    <ul className="mt-1 text-[12px] text-black list-disc list-inside space-y-[0.4cm]">
                                      {exp.description.split('\n').map((line, i) => line && (
                                        <li key={i}>
                                          <span className="text-orange-600 mr-2">•</span>
                                          {line}
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              {selectedTemplate.id === 'professional' && (
                <>
                  <div className="flex items-start mb-[1.5cm]">
                    <div className="w-[8cm] h-[8cm] rounded-full border-2 border-white flex items-center justify-center text-gray-500 text-2xl font-bold">
                      {photoPreview ? (
                        <img src={photoPreview} alt="Profile" className="w-full h-full object-cover rounded-full" />
                      ) : (
                        formValues.personalInfo?.name?.charAt(0) || 'A'
                      )}
                    </div>
                    <div className="ml-[1cm] flex-1">
                      <h1 className="text-[24px] font-bold text-black">{formValues.personalInfo?.name || "NGUYỄN VÂN A"}</h1>
                      <p className="text-[14px] text-[#666] mt-[0.3cm]">{formValues.personalInfo?.title || "Nhân viên tư vấn"}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-[35%_65%] gap-[1.5cm]">
                    <div className="bg-[#E6F0FA] p-[1cm] rounded-lg">
                      <div className="mb-[1.2cm]">
                        <h2 className="text-[16px] font-bold text-green-800 mb-[0.5cm]">THÔNG TIN CÁ NHÂN</h2>
                        <div className="text-[12px] text-black space-y-[0.5cm]">
                          {formValues.personalInfo?.dob && (
                            <p className="flex items-center">
                              <svg className="w-4 h-4 mr-[0.5cm] text-green-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              {formValues.personalInfo.dob}
                            </p>
                          )}
                          {formValues.personalInfo?.phone && (
                            <p className="flex items-center">
                              <svg className="w-4 h-4 mr-[0.5cm] text-green-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                              </svg>
                              {formValues.personalInfo.phone}
                            </p>
                          )}
                          {formValues.personalInfo?.email && (
                            <p className="flex items-center">
                              <svg className="w-4 h-4 mr-[0.5cm] text-green-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                              </svg>
                              {formValues.personalInfo.email}
                            </p>
                          )}
                          {formValues.personalInfo?.address && (
                            <p className="flex items-center">
                              <svg className="w-4 h-4 mr-[0.5cm] text-green-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              {formValues.personalInfo.address}
                            </p>
                          )}
                          {formValues.personalInfo?.socialMedia && (
                            <p className="flex items-center">
                              <svg className="w-4 h-4 mr-[0.5cm] text-green-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                              </svg>
                              {formValues.personalInfo.socialMedia}
                            </p>
                          )}
                        </div>
                      </div>

                      {formValues.objective && (
                        <div className="mb-[1.2cm]">
                          <h2 className="text-[16px] font-bold text-green-800 mb-[0.5cm]">MỤC TIÊU NGHỀ NGHIỆP</h2>
                          <p className="text-[12px] text-black leading-[1.2]">{formValues.objective}</p>
                        </div>
                      )}

                      {formValues.awards?.length > 0 && (
                        <div className="mb-[1.2cm]">
                          <h2 className="text-[16px] font-bold text-green-800 mb-[0.5cm]">DANH HIỆU VÀ GIẢI THƯỞNG</h2>
                          <div className="text-[12px] text-black space-y-[0.5cm]">
                            {formValues.awards.map((award, index) => (award.year || award.event || award.award) && (
                              <p key={index}>
                                {award.year} - {award.event} - {award.award}
                              </p>
                            ))}
                          </div>
                        </div>
                      )}

                      {formValues.certificates?.length > 0 && (
                        <div className="mb-[1.2cm]">
                          <h2 className="text-[16px] font-bold text-green-800 mb-[0.5cm]">CHỨNG CHỈ</h2>
                          <ul className="text-[12px] text-black list-disc list-inside space-y-[0.4cm]">
                            {formValues.certificates.map((cert, index) => cert && (
                              <li key={index}>
                                <span className="text-green-800 mr-2">•</span>
                                {cert}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="bg-[#E6F0FA] p-[1cm] rounded-lg">
                      {formValues.skills?.length > 0 && (
                        <div className="mb-[1.2cm]">
                          <h2 className="text-[16px] font-bold text-green-800 mb-[0.5cm]">CÁC KỸ NĂNG</h2>
                          <ul className="text-[12px] text-black list-disc list-inside space-y-[0.4cm]">
                            {formValues.skills.map((skill, index) => skill && (
                              <li key={index} className="flex items-center">
                                <span className="text-green-800 mr-2">•</span>
                                {skill}
                                {skillsCertificates[index] && (
                                  <a
                                    href={skillsCertificates[index]}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="ml-2 text-blue-600 hover:text-blue-800 text-xs"
                                  >
                                    [Xem chứng nhận]
                                  </a>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {formValues.experience?.length > 0 && (
                        <div className="mb-[1.5cm]">
                          <h2 className="text-[16px] font-bold text-green-800 mt-[1cm] mb-[0.5cm]">KINH NGHIỆM LÀM VIỆC</h2>
                          <div className="space-y-[1cm]">
                            {formValues.experience.map((exp, index) => (
                              <div key={index} className="relative pl-[1cm]">
                                <div className="absolute left-0 top-0 w-[8px] h-[8px] rounded-full bg-green-800"></div>
                                <div className="text-[12px]">
                                  <p className="text-gray-500">{exp.startDate} - {exp.endDate || (exp.current ? 'Hiện tại' : '')}</p>
                                  <p className="text-[14px] font-bold">{exp.company} - {exp.title}</p>
                                  {exp.location && <p className="text-[12px]">{exp.location}</p>}
                                  {exp.description && (
                                    <ul className="mt-1 text-[12px] text-black list-disc list-inside space-y-[0.4cm]">
                                      {exp.description.split('\n').map((line, i) => line && (
                                        <li key={i}>
                                          <span className="text-green-800 mr-2">•</span>
                                          {line}
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formValues.education?.length > 0 && (
                        <div className="mb-[1.5cm]">
                          <h2 className="text-[16px] font-bold text-green-800 mb-[0.5cm]">HỌC VẤN</h2>
                          <div className="space-y-[0.8cm]">
                            {formValues.education.map((edu, index) => (
                              <div key={index} className="relative pl-[1cm]">
                                <div className="absolute left-0 top-0 w-[8px] h-[8px] rounded-full bg-green-800"></div>
                                <div className="text-[12px]">
                                  <p className="text-gray-500">{edu.startDate} - {edu.endDate}</p>
                                  <p className="text-[14px] font-bold">{edu.school} - {edu.field}</p>
                                  {edu.degree && <p className="text-[12px]">{edu.degree}</p>}
                                  {edu.description && <p className="text-[12px] mt-1">{edu.description}</p>}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              {selectedTemplate.id === 'modern' && (
                <>
                  <div className="mb-6 bg-indigo-100 p-4 rounded-lg flex items-center justify-between">
                    <div className="flex-1">
                      <h1 className="text-3xl font-bold text-indigo-800">{formValues.personalInfo?.name || "NGUYỄN VÂN A"}</h1>
                      <p className="text-xl mt-1 text-purple-600">{formValues.personalInfo?.title || "Nhân viên tư vấn"}</p>
                    </div>
                    {photoPreview && (
                      <div className="ml-4 w-28 h-28 rounded-full overflow-hidden shadow-lg">
                        <img src={photoPreview} alt="Profile" className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
                  </div>

                  <div className="flex flex-wrap text-sm text-gray-600 mb-6">
                    {formValues.personalInfo?.email && (
                      <div className="mr-4 mb-2 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        {formValues.personalInfo.email}
                      </div>
                    )}
                    {formValues.personalInfo?.phone && (
                      <div className="mr-4 mb-2 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        {formValues.personalInfo.phone}
                      </div>
                    )}
                    {formValues.personalInfo?.address && (
                      <div className="mr-4 mb-2 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {formValues.personalInfo.address}
                      </div>
                    )}
                    {formValues.personalInfo?.dob && (
                      <div className="mr-4 mb-2 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {formValues.personalInfo.dob}
                      </div>
                    )}
                    {formValues.personalInfo?.socialMedia && (
                      <div className="mr-4 mb-2 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                        </svg>
                        {formValues.personalInfo.socialMedia}
                      </div>
                    )}
                  </div>

                  {formValues.skills?.length > 0 && (
                    <div className="mb-6 bg-white p-4 rounded-lg shadow-inner">
                      <h2 className="text-xl font-bold text-indigo-800 mb-3">Kỹ năng</h2>
                      <div className="flex flex-wrap">
                        {formValues.skills.map((skill, index) => skill && (
                          <div key={index} className="flex items-center mr-4 mb-2">
                            <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm shadow-sm mr-2 mb-2">{skill}</span>
                            {skillsCertificates[index] && (
                              <a
                                href={skillsCertificates[index]}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ml-2 text-sm text-indigo-600 hover:text-indigo-800"
                              >
                                [Xem chứng nhận]
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {formValues.objective && (
                    <div className="mb-6 bg-white p-4 rounded-lg shadow-inner">
                      <h2 className="text-xl font-bold text-indigo-800 mb-3">Mục tiêu nghề nghiệp</h2>
                      <p className="text-gray-700">{formValues.objective}</p>
                    </div>
                  )}

                  {formValues.experience?.length > 0 && (
                    <div className="mb-6 bg-white p-4 rounded-lg shadow-inner">
                      <h2 className="text-xl font-bold text-indigo-800 mb-3">Kinh nghiệm làm việc</h2>
                      {formValues.experience.map((exp, index) => (
                        <div key={index} className="mb-4">
                          <div className="flex justify-between">
                            <div>
                              <h3 className="text-lg font-semibold text-indigo-800">{exp.title}</h3>
                              <p className="text-gray-600">{exp.company}</p>
                              {exp.location && <p className="text-gray-600">{exp.location}</p>}
                            </div>
                            <div className="text-sm text-gray-500">{exp.startDate} - {exp.endDate || (exp.current ? 'Hiện tại' : '')}</div>
                          </div>
                          {exp.description && (
                            <p className="mt-2 text-gray-700 italic">{exp.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {formValues.education?.length > 0 && (
                    <div className="mb-6 bg-white p-4 rounded-lg shadow-inner">
                      <h2 className="text-xl font-bold text-indigo-800 mb-3">Học vấn</h2>
                      {formValues.education.map((edu, index) => (
                        <div key={index} className="mb-4">
                          <div className="flex justify-between">
                            <div>
                              <h3 className="text-lg font-semibold text-indigo-800">{edu.school}</h3>
                              <p className="text-gray-600">{edu.degree}</p>
                              <p className="text-gray-600">{edu.field}</p>
                            </div>
                            <div className="text-sm text-gray-500">{edu.startDate} - {edu.endDate}</div>
                          </div>
                          {edu.description && (
                            <p className="mt-2 text-gray-700 italic">{edu.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {formValues.awards?.length > 0 && (
                    <div className="mb-6 bg-white p-4 rounded-lg shadow-inner">
                      <h2 className="text-xl font-bold text-indigo-800 mb-3">Danh hiệu và giải thưởng</h2>
                      {formValues.awards.map((award, index) => (award.year || award.event || award.award) && (
                        <div key={index} className="mb-2">
                          <p className="text-gray-700">{award.year} - {award.event} - {award.award}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {formValues.certificates?.length > 0 && (
                    <div className="mb-6 bg-white p-4 rounded-lg shadow-inner">
                      <h2 className="text-xl font-bold text-indigo-800 mb-3">Chứng chỉ</h2>
                      <ul className="list-disc list-inside text-gray-700">
                        {formValues.certificates.map((cert, index) => cert && (
                          <li key={index}>{cert}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Template Selection */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={sectionVariants}
              className="bg-white shadow-lg rounded-xl p-8 border border-gray-100"
            >
              <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <Palette className="w-6 h-6 mr-2 text-blue-500" /> Chọn mẫu CV
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {Object.values(templates).map((template) => (
                  <motion.div
                    key={template.id}
                    onClick={() => setSelectedTemplate(template)}
                    className={`cursor-pointer rounded-xl p-6 transition-all duration-300 border-2 ${
                      selectedTemplate.id === template.id
                        ? 'border-blue-500 bg-blue-50 shadow-md'
                        : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50/50'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <div className={`h-32 flex items-center justify-center rounded-lg ${template.previewColor} mb-4 shadow-sm`}>
                      <span className="text-lg font-semibold text-gray-700">{template.name}</span>
                    </div>
                    <div className="text-center">
                      <span className="text-sm text-gray-500">Phong cách {template.name.toLowerCase()}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Personal Information */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={sectionVariants}
              className="bg-white shadow-lg rounded-xl p-8 border border-gray-100"
            >
              <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <User className="w-6 h-6 mr-2 text-blue-500" /> Thông tin cá nhân
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Họ và tên *</label>
                  <input
                    type="text"
                    {...register('personalInfo.name', { required: 'Họ và tên là bắt buộc' })}
                    className={`block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200 ${errors.personalInfo?.name ? 'border-red-500' : ''}`}
                    placeholder="Nhập họ và tên của bạn"
                  />
                  {errors.personalInfo?.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.personalInfo.name.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                  <input
                    type="email"
                    {...register('personalInfo.email', {
                      required: 'Email là bắt buộc',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Email không hợp lệ',
                      },
                    })}
                    className={`block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200 ${errors.personalInfo?.email ? 'border-red-500' : ''}`}
                    placeholder="Nhập email của bạn"
                  />
                  {errors.personalInfo?.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.personalInfo.email.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Số điện thoại</label>
                  <input
                    type="tel"
                    {...register('personalInfo.phone')}
                    className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                    placeholder="Nhập số điện thoại của bạn"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Vị trí ứng tuyển</label>
                  <input
                    type="text"
                    {...register('personalInfo.title')}
                    className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                    placeholder="VD: Frontend Developer"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ngày sinh</label>
                  <input
                    type="date"
                    {...register('personalInfo.dob')}
                    className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Mạng xã hội</label>
                  <input
                    type="text"
                    {...register('personalInfo.socialMedia')}
                    className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                    placeholder="VD: LinkedIn URL"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Địa chỉ</label>
                  <input
                    type="text"
                    {...register('personalInfo.address')}
                    className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                    placeholder="Nhập địa chỉ của bạn"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ảnh đại diện</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    onChange={handlePhotoUpload}
                  />
                  {photoPreview && (
                    <div className="mt-2">
                      <img src={photoPreview} alt="Photo Preview" className="w-24 h-24 rounded-full object-cover" />
                    </div>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Objective */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={sectionVariants}
              className="bg-white shadow-lg rounded-xl p-8 border border-gray-100"
            >
              <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <span className="mr-2">🎯</span> Mục tiêu nghề nghiệp
              </h3>
              <textarea
                {...register('objective')}
                rows={4}
                className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                placeholder="Mô tả mục tiêu nghề nghiệp của bạn..."
              />
            </motion.div>

            {/* Skills */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={sectionVariants}
              className="bg-white shadow-lg rounded-xl p-8 border border-gray-100"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800 flex items-center">
                  <span className="mr-2">🛠️</span> Kỹ năng
                </h3>
                <motion.button
                  type="button"
                  onClick={addSkill}
                  className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-800"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Plus className="w-4 h-4 mr-1" /> Thêm kỹ năng
                </motion.button>
              </div>
              <div className="space-y-4">
                {formValues.skills?.map((_, index) => (
                  <div key={index} className="flex gap-4 items-center">
                    <div className="flex-1">
                      <input
                        type="text"
                        {...register(`skills.${index}`)}
                        className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                        placeholder="VD: JavaScript, UI/UX Design"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Chứng nhận</label>
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        onChange={(e) => handleCertificateUpload(index, e)}
                      />
                      {skillsCertificates[index] && (
                        <a
                          href={skillsCertificates[index]}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 block text-sm text-blue-600 hover:text-blue-800"
                        >
                          Xem chứng nhận
                        </a>
                      )}
                    </div>
                    <motion.button
                      type="button"
                      onClick={() => removeSkill(index)}
                      className="flex items-center text-sm font-medium text-red-600 hover:text-red-800"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Trash2 className="w-4 h-4 mr-1" /> Xóa
                    </motion.button>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Awards */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={sectionVariants}
              className="bg-white shadow-lg rounded-xl p-8 border border-gray-100"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800 flex items-center">
                  <Award className="w-6 h-6 mr-2 text-blue-500" /> Danh hiệu và giải thưởng
                </h3>
                <motion.button
                  type="button"
                  onClick={addAward}
                  className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-800"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Plus className="w-4 h-4 mr-1" /> Thêm danh hiệu
                </motion.button>
              </div>
              <div className="space-y-4">
                {formValues.awards?.map((_, index) => (
                  <motion.div
                    key={index}
                    className="p-4 border border-gray-200 rounded-md"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="flex justify-between items-start">
                      <h4 className="text-md font-medium">Danh hiệu #{index + 1}</h4>
                      <motion.button
                        type="button"
                        onClick={() => removeAward(index)}
                        className="flex items-center text-sm font-medium text-red-600 hover:text-red-800"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Trash2 className="w-4 h-4 mr-1" /> Xóa
                      </motion.button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Năm</label>
                        <input
                          type="text"
                          {...register(`awards.${index}.year`)}
                          className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                          placeholder="VD: 2023"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Sự kiện</label>
                        <input
                          type="text"
                          {...register(`awards.${index}.event`)}
                          className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                          placeholder="VD: Cuộc thi lập trình"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Giải thưởng</label>
                        <input
                          type="text"
                          {...register(`awards.${index}.award`)}
                          className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                          placeholder="VD: Giải nhất"
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Certificates */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={sectionVariants}
              className="bg-white shadow-lg rounded-xl p-8 border border-gray-100"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800 flex items-center">
                  <span className="mr-2">📜</span> Chứng chỉ
                </h3>
                <motion.button
                  type="button"
                  onClick={addCertificate}
                  className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-800"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Plus className="w-4 h-4 mr-1" /> Thêm chứng chỉ
                </motion.button>
              </div>
              <div className="space-y-4">
                {formValues.certificates?.map((_, index) => (
                  <div key={index} className="flex gap-4 items-center">
                    <input
                      type="text"
                      {...register(`certificates.${index}`)}
                      className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                      placeholder="VD: Chứng chỉ AWS Certified Developer"
                    />
                    <motion.button
                      type="button"
                      onClick={() => removeCertificate(index)}
                      className="flex items-center text-sm font-medium text-red-600 hover:text-red-800"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Trash2 className="w-4 h-4 mr-1" /> Xóa
                    </motion.button>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Experience */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={sectionVariants}
              className="bg-white shadow-lg rounded-xl p-8 border border-gray-100"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800 flex items-center">
                  <Briefcase className="w-6 h-6 mr-2 text-blue-500" /> Kinh nghiệm làm việc
                </h3>
                <motion.button
                  type="button"
                  onClick={addExperience}
                  className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-800"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Plus className="w-4 h-4 mr-1" /> Thêm kinh nghiệm
                </motion.button>
              </div>
              {formValues.experience?.map((_, index) => (
                <motion.div
                  key={index}
                  className="mb-8 pb-8 border-b border-gray-200 last:border-0 bg-gray-50 rounded-lg p-6"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Chức danh</label>
                      <input
                        type="text"
                        {...register(`experience.${index}.title`)}
                        className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                        placeholder="VD: Frontend Developer"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Công ty</label>
                      <input
                        type="text"
                        {...register(`experience.${index}.company`)}
                        className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                        placeholder="VD: TechCorp"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Địa điểm</label>
                      <input
                        type="text"
                        {...register(`experience.${index}.location`)}
                        className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                        placeholder="VD: Hà Nội"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Ngày bắt đầu</label>
                        <input
                          type="date"
                          {...register(`experience.${index}.startDate`)}
                          className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Ngày kết thúc</label>
                        <input
                          type="date"
                          {...register(`experience.${index}.endDate`)}
                          className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                        />
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Mô tả công việc</label>
                      <textarea
                        {...register(`experience.${index}.description`)}
                        rows={4}
                        className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                        placeholder="Mô tả chi tiết công việc bạn đã làm..."
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                        <input
                          type="checkbox"
                          {...register(`experience.${index}.current`)}
                          className="mr-2"
                        />
                        Hiện tại đang làm việc
                      </label>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <motion.button
                      type="button"
                      onClick={() => removeExperience(index)}
                      className="flex items-center text-sm font-medium text-red-600 hover:text-red-800"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Trash2 className="w-4 h-4 mr-1" /> Xóa kinh nghiệm này
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Education */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={sectionVariants}
              className="bg-white shadow-lg rounded-xl p-8 border border-gray-100"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800 flex items-center">
                  <GraduationCap className="w-6 h-6 mr-2 text-blue-500" /> Học vấn
                </h3>
                <motion.button
                  type="button"
                  onClick={addEducation}
                  className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-800"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Plus className="w-4 h-4 mr-1" /> Thêm học vấn
                </motion.button>
              </div>
              {formValues.education?.map((_, index) => (
                <motion.div
                  key={index}
                  className="mb-8 pb-8 border-b border-gray-200 last:border-0 bg-gray-50 rounded-lg p-6"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Trường</label>
                      <input
                        type="text"
                        {...register(`education.${index}.school`)}
                        className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                        placeholder="VD: Đại học Bách Khoa Hà Nội"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Bằng cấp</label>
                      <input
                        type="text"
                        {...register(`education.${index}.degree`)}
                        className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                        placeholder="VD: Cử nhân"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Chuyên ngành</label>
                      <input
                        type="text"
                        {...register(`education.${index}.field`)}
                        className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                        placeholder="VD: Công nghệ thông tin"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Ngày bắt đầu</label>
                        <input
                          type="date"
                          {...register(`education.${index}.startDate`)}
                          className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Ngày kết thúc</label>
                        <input
                          type="date"
                          {...register(`education.${index}.endDate`)}
                          className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                        />
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Mô tả</label>
                      <textarea
                        {...register(`education.${index}.description`)}
                        rows={4}
                        className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 transition-all duration-200 hover:border-blue-200"
                        placeholder="Mô tả thành tích hoặc hoạt động nổi bật..."
                      />
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <motion.button
                      type="button"
                      onClick={() => removeEducation(index)}
                      className="flex items-center text-sm font-medium text-red-600 hover:text-red-800"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Trash2 className="w-4 h-4 mr-1" /> Xóa học vấn này
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Submit Buttons */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={sectionVariants}
              className="flex justify-end space-x-4 mt-8"
            >
              <motion.button
                type="button"
                onClick={() => setPreviewMode(!previewMode)}
                className="flex items-center px-5 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Eye className="w-4 h-4 mr-2" /> {previewMode ? 'Quay lạiQuay lại chỉnh sửa' : 'Xem trước'}
              </motion.button>
              {previewMode && (
                <motion.button
                  type="button"
                  onClick={downloadPDF}
                  className="flex items-center px-5 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Save className="w-4 h-4 mr-2" /> Tải xuống PDF
                </motion.button>
              )}
              <motion.button
                type="submit"
                disabled={isLoading}
                className="flex items-center px-5 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Đang lưu...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" /> {cvId ? 'Cập nhật CV' : 'Tạo CV'}
                  </>
                )}
              </motion.button>
            </motion.div>
          </>
        )}
      </form>
    </div>
  );
};

export default CVEditor;