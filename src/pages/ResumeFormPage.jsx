import gsap from 'gsap';
import {
  ArrowLeft,
  ImagePlus,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { resolveAssetUrl, resumeAPI } from '../services/api';

const EMPTY_EDUCATION = {
  institution: '',
  degree: '',
  fieldOfStudy: '',
  startDate: '',
  endDate: '',
  description: '',
};

const EMPTY_EXPERIENCE = {
  company: '',
  position: '',
  location: '',
  startDate: '',
  endDate: '',
  current: false,
  description: '',
};

const EMPTY_LANGUAGE = {
  name: '',
  proficiency: 'Fluent',
};

export default function ResumeFormPage({ onToast }) {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const formContainerRef = useRef(null);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [template, setTemplate] = useState('classic');
  const [personalInfo, setPersonalInfo] = useState({
    fullName: user?.fullName || '',
    jobTitle: '',
    email: user?.email || '',
    phone: '',
    location: '',
    website: '',
    linkedin: '',
  });
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewObjectUrl, setPreviewObjectUrl] = useState('');
  const [removePhoto, setRemovePhoto] = useState(false);

  const [profileSummary, setProfileSummary] = useState('');
  const [education, setEducation] = useState([{ ...EMPTY_EDUCATION }]);
  const [experience, setExperience] = useState([{ ...EMPTY_EXPERIENCE }]);
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [languages, setLanguages] = useState([{ ...EMPTY_LANGUAGE }]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !formContainerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        formContainerRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }
      );
    }, formContainerRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!isEditing) return;
    let active = true;

    async function loadResume() {
      setLoading(true);
      try {
        const { data } = await resumeAPI.getById(id);
        const r = data?.resume;
        if (!active || !r) return;

        setTitle(r.title || '');
        setTemplate(r.template || 'classic');
        setPersonalInfo({
          fullName: r.personalInfo?.fullName || '',
          jobTitle: r.personalInfo?.jobTitle || '',
          email: r.personalInfo?.email || '',
          phone: r.personalInfo?.phone || '',
          location: r.personalInfo?.location || '',
          website: r.personalInfo?.website || '',
          linkedin: r.personalInfo?.linkedin || '',
        });
        setExistingImageUrl(r.personalInfo?.profileImage?.url || '');
        setProfileSummary(r.profileSummary || '');
        setEducation(r.education?.length ? r.education : [{ ...EMPTY_EDUCATION }]);
        setExperience(r.experience?.length ? r.experience : [{ ...EMPTY_EXPERIENCE }]);
        setSkills(Array.isArray(r.skills) ? r.skills : []);
        setLanguages(r.languages?.length ? r.languages : [{ ...EMPTY_LANGUAGE }]);
      } catch (err) {
        if (active) {
          setError(err?.response?.data?.message || 'Unable to load resume for editing.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadResume();
    return () => {
      active = false;
    };
  }, [id, isEditing]);

  useEffect(() => {
    return () => {
      if (previewObjectUrl) {
        URL.revokeObjectURL(previewObjectUrl);
      }
    };
  }, [previewObjectUrl]);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      onToast?.({ type: 'error', message: 'Please choose a JPEG, PNG, or WebP image.' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      onToast?.({ type: 'error', message: 'Image must be 5 MB or smaller.' });
      return;
    }

    if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    setSelectedFile(file);
    setPreviewObjectUrl(URL.createObjectURL(file));
    setRemovePhoto(false);
  }

  function handleClearPhoto() {
    if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    setSelectedFile(null);
    setPreviewObjectUrl('');
    setExistingImageUrl('');
    setRemovePhoto(true);
  }

  function updatePersonalField(field, value) {
    setPersonalInfo((prev) => ({ ...prev, [field]: value }));
  }

  function updateArrayItem(setter, idx, field, value) {
    setter((prev) => prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item)));
  }

  function addSkill() {
    const clean = skillInput.trim();
    if (!clean) return;
    if (!skills.includes(clean)) {
      setSkills((prev) => [...prev, clean]);
    }
    setSkillInput('');
  }

  function handleSkillKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill();
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!personalInfo.fullName.trim()) {
      setError('Full Name in Personal Information is required.');
      return;
    }

    const formData = new FormData();
    formData.append(
      'title',
      title.trim() || `${personalInfo.fullName.trim()} Resume`
    );
    formData.append('template', template);
    formData.append('personalInfo', JSON.stringify(personalInfo));
    formData.append('profileSummary', profileSummary);
    formData.append('education', JSON.stringify(education));
    formData.append('experience', JSON.stringify(experience));
    formData.append('skills', JSON.stringify(skills));
    formData.append('languages', JSON.stringify(languages));
    formData.append('removePhoto', String(removePhoto));

    if (selectedFile) {
      formData.append('profileImage', selectedFile);
    }

    setSaving(true);
    try {
      const response = isEditing
        ? await resumeAPI.update(id, formData)
        : await resumeAPI.create(formData);

      const savedResume = response.data?.resume;
      onToast?.({
        type: 'success',
        message: isEditing ? 'Resume updated.' : 'Resume created.',
      });
      navigate(`/resumes/${savedResume.id}`);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to save resume.';
      setError(msg);
      onToast?.({ type: 'error', message: msg });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white border border-[#B1BACB]/55 rounded-xl p-8 space-y-4 animate-pulse">
          <div className="h-6 w-48 bg-[#FFE9EC] rounded" />
          <div className="h-4 w-72 bg-[#B1BACB]/30 rounded" />
          <div className="h-40 w-full bg-[#FFE9EC]/50 rounded" />
        </div>
      </main>
    );
  }

  const displayedPhotoUrl = previewObjectUrl || resolveAssetUrl(existingImageUrl);
  const inputClass =
    'w-full px-3.5 py-2.5 text-sm bg-white border border-[#B1BACB]/70 rounded-lg text-[#1F2430] placeholder:text-[#8892A4] focus:outline-none focus:border-[#3B4559] focus:ring-2 focus:ring-[#B1BACB]/40';
  const compactInputClass =
    'px-3.5 py-2 text-sm bg-white border border-[#B1BACB]/70 rounded-lg text-[#1F2430] placeholder:text-[#8892A4] focus:outline-none focus:border-[#3B4559] focus:ring-2 focus:ring-[#B1BACB]/40';

  return (
    <main ref={formContainerRef} className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#566074] hover:text-[#1F2430]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="font-display text-2xl font-bold text-[#1F2430]">
            {isEditing ? 'Edit Resume' : 'Create New Resume'}
          </h1>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-[#DC2626]"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Document Title & Template */}
        <section className="bg-white border border-[#B1BACB]/55 rounded-xl p-6 space-y-5">
          <h2 className="font-display text-base font-bold text-[#1F2430]">
            01. Document Setup & Layout
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="resume-title" className="block text-xs font-semibold text-[#3B4559]">
                Resume Title
              </label>
              <input
                id="resume-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Senior Frontend Engineer — 2026"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#3B4559]">Layout Template</span>
              <div className="grid grid-cols-3 gap-2 p-1 bg-[#FFE9EC]/75 border border-[#B1BACB]/50 rounded-lg">
                {[
                  { id: 'classic', label: 'Classic' },
                  { id: 'modern', label: 'Modern' },
                  { id: 'minimal', label: 'Minimal' },
                ].map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplate(tpl.id)}
                    className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      template === tpl.id
                        ? 'bg-white text-[#3B4559] shadow-xs'
                        : 'text-[#4A5366] hover:text-[#1F2430]'
                    }`}
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Personal Information + Photo Upload */}
        <section className="bg-white border border-[#B1BACB]/55 rounded-xl p-6 space-y-5">
          <h2 className="font-display text-base font-bold text-[#1F2430]">
            02. Personal Information
          </h2>

          {/* Profile Photo Upload */}
          <div className="flex flex-wrap items-center gap-5 pb-4 border-b border-[#FFE9EC]">
            {displayedPhotoUrl ? (
              <img
                src={displayedPhotoUrl}
                alt="Profile portrait preview"
                referrerPolicy="no-referrer"
                className="w-20 h-20 rounded-xl object-cover border border-[#B1BACB]/60 shrink-0"
              />
            ) : (
              <div className="w-20 h-20 rounded-xl bg-[#FFE9EC]/55 border border-dashed border-[#B1BACB] flex items-center justify-center text-[#3B4559] shrink-0">
                <ImagePlus className="w-6 h-6" aria-hidden="true" />
              </div>
            )}

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#1F2430] bg-[#FFE9EC] hover:bg-[#FAD6DC] border border-[#B1BACB]/45 rounded-lg cursor-pointer transition-colors">
                  <ImagePlus className="w-3.5 h-3.5 text-[#3B4559]" aria-hidden="true" />
                  <span>{displayedPhotoUrl ? 'Change Photo' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>

                {displayedPhotoUrl && (
                  <button
                    type="button"
                    onClick={handleClearPhoto}
                    className="px-3 py-2 text-xs font-medium text-[#DC2626] hover:bg-red-50 rounded-lg cursor-pointer"
                  >
                    Remove Photo
                  </button>
                )}
              </div>
              <p className="text-xs text-[#566074]">
                Optional portrait uploaded via multipart form to Cloudinary · JPEG, PNG, or WebP up to 5 MB
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="p-fullName" className="block text-xs font-semibold text-[#3B4559]">
                Full Name *
              </label>
              <input
                id="p-fullName"
                type="text"
                required
                value={personalInfo.fullName}
                onChange={(e) => updatePersonalField('fullName', e.target.value)}
                placeholder="Amina Rahman"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="p-jobTitle" className="block text-xs font-semibold text-[#3B4559]">
                Target Role / Headline
              </label>
              <input
                id="p-jobTitle"
                type="text"
                value={personalInfo.jobTitle}
                onChange={(e) => updatePersonalField('jobTitle', e.target.value)}
                placeholder="Full-Stack Software Engineer"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="p-email" className="block text-xs font-semibold text-[#3B4559]">
                Contact Email
              </label>
              <input
                id="p-email"
                type="email"
                value={personalInfo.email}
                onChange={(e) => updatePersonalField('email', e.target.value)}
                placeholder="amina@example.com"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="p-phone" className="block text-xs font-semibold text-[#3B4559]">
                Phone Number
              </label>
              <input
                id="p-phone"
                type="tel"
                value={personalInfo.phone}
                onChange={(e) => updatePersonalField('phone', e.target.value)}
                placeholder="+1 (555) 234-5678"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="p-location" className="block text-xs font-semibold text-[#3B4559]">
                Location
              </label>
              <input
                id="p-location"
                type="text"
                value={personalInfo.location}
                onChange={(e) => updatePersonalField('location', e.target.value)}
                placeholder="Toronto, Canada"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="p-website" className="block text-xs font-semibold text-[#3B4559]">
                Portfolio / Website
              </label>
              <input
                id="p-website"
                type="url"
                value={personalInfo.website}
                onChange={(e) => updatePersonalField('website', e.target.value)}
                placeholder="https://aminarahman.dev"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="p-linkedin" className="block text-xs font-semibold text-[#3B4559]">
                LinkedIn Profile URL
              </label>
              <input
                id="p-linkedin"
                type="url"
                value={personalInfo.linkedin}
                onChange={(e) => updatePersonalField('linkedin', e.target.value)}
                placeholder="https://linkedin.com/in/aminarahman"
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Section 3: Profile Summary */}
        <section className="bg-white border border-[#B1BACB]/55 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-base font-bold text-[#1F2430]">03. Profile Summary</h2>
            <span className="font-mono-tabular text-xs text-[#6E778B]">
              {profileSummary.length} chars
            </span>
          </div>
          <textarea
            rows={4}
            value={profileSummary}
            onChange={(e) => setProfileSummary(e.target.value)}
            placeholder="Summarize your core strengths, years of experience, and impact..."
            className={`${inputClass} resize-y`}
          />
        </section>

        {/* Section 4: Experience */}
        <section className="bg-white border border-[#B1BACB]/55 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-base font-bold text-[#1F2430]">04. Work Experience</h2>
            <button
              type="button"
              onClick={() => setExperience((prev) => [...prev, { ...EMPTY_EXPERIENCE }])}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1F2430] bg-[#FFE9EC] hover:bg-[#FAD6DC] border border-[#B1BACB]/45 rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-[#3B4559]" aria-hidden="true" />
              <span>Add Role</span>
            </button>
          </div>

          <div className="space-y-6">
            {experience.map((exp, idx) => (
              <div
                key={idx}
                className="pt-5 first:pt-0 border-t first:border-t-0 border-[#FFE9EC] space-y-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-semibold text-[#566074]">
                    Experience Entry {idx + 1}
                  </span>
                  {experience.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setExperience((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#DC2626] hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={exp.position}
                    onChange={(e) => updateArrayItem(setExperience, idx, 'position', e.target.value)}
                    placeholder="Job Title (e.g. Senior Engineer)"
                    className={compactInputClass}
                  />
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) => updateArrayItem(setExperience, idx, 'company', e.target.value)}
                    placeholder="Company Name"
                    className={compactInputClass}
                  />
                  <input
                    type="text"
                    value={exp.location}
                    onChange={(e) => updateArrayItem(setExperience, idx, 'location', e.target.value)}
                    placeholder="Location (e.g. Remote / NYC)"
                    className={compactInputClass}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={exp.startDate}
                      onChange={(e) =>
                        updateArrayItem(setExperience, idx, 'startDate', e.target.value)
                      }
                      placeholder="Start (Jan 2023)"
                      className={compactInputClass}
                    />
                    <input
                      type="text"
                      disabled={exp.current}
                      value={exp.current ? 'Present' : exp.endDate}
                      onChange={(e) => updateArrayItem(setExperience, idx, 'endDate', e.target.value)}
                      placeholder="End (Dec 2025)"
                      className={`${compactInputClass} disabled:bg-[#FFF8F9] disabled:text-[#8892A4]`}
                    />
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#4A5366] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(exp.current)}
                    onChange={(e) =>
                      updateArrayItem(setExperience, idx, 'current', e.target.checked)
                    }
                    className="rounded border-[#B1BACB] text-[#3B4559]"
                  />
                  <span>I currently work in this role</span>
                </label>

                <textarea
                  rows={3}
                  value={exp.description}
                  onChange={(e) =>
                    updateArrayItem(setExperience, idx, 'description', e.target.value)
                  }
                  placeholder="Key achievements, responsibilities, and measurable outcomes..."
                  className={`w-full ${compactInputClass} resize-y`}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Section 5: Education */}
        <section className="bg-white border border-[#B1BACB]/55 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-base font-bold text-[#1F2430]">05. Education</h2>
            <button
              type="button"
              onClick={() => setEducation((prev) => [...prev, { ...EMPTY_EDUCATION }])}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1F2430] bg-[#FFE9EC] hover:bg-[#FAD6DC] border border-[#B1BACB]/45 rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-[#3B4559]" aria-hidden="true" />
              <span>Add Education</span>
            </button>
          </div>

          <div className="space-y-6">
            {education.map((edu, idx) => (
              <div
                key={idx}
                className="pt-5 first:pt-0 border-t first:border-t-0 border-[#FFE9EC] space-y-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-semibold text-[#566074]">
                    Education Entry {idx + 1}
                  </span>
                  {education.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setEducation((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#DC2626] hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={edu.institution}
                    onChange={(e) =>
                      updateArrayItem(setEducation, idx, 'institution', e.target.value)
                    }
                    placeholder="Institution / University"
                    className={compactInputClass}
                  />
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => updateArrayItem(setEducation, idx, 'degree', e.target.value)}
                    placeholder="Degree (e.g. B.S., M.Sc.)"
                    className={compactInputClass}
                  />
                  <input
                    type="text"
                    value={edu.fieldOfStudy}
                    onChange={(e) =>
                      updateArrayItem(setEducation, idx, 'fieldOfStudy', e.target.value)
                    }
                    placeholder="Field of Study (e.g. Computer Science)"
                    className={compactInputClass}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={edu.startDate}
                      onChange={(e) =>
                        updateArrayItem(setEducation, idx, 'startDate', e.target.value)
                      }
                      placeholder="Start Year"
                      className={compactInputClass}
                    />
                    <input
                      type="text"
                      value={edu.endDate}
                      onChange={(e) => updateArrayItem(setEducation, idx, 'endDate', e.target.value)}
                      placeholder="End Year"
                      className={compactInputClass}
                    />
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={edu.description}
                  onChange={(e) =>
                    updateArrayItem(setEducation, idx, 'description', e.target.value)
                  }
                  placeholder="Honors, coursework, or thesis focus (optional)"
                  className={`w-full ${compactInputClass} resize-y`}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Section 6: Skills & Languages */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Skills */}
          <div className="bg-white border border-[#B1BACB]/55 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#1F2430]">06. Skills</h2>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleSkillKeyDown}
                placeholder="Type a skill and press Add"
                className={`flex-1 min-w-0 ${compactInputClass}`}
              />
              <button
                type="button"
                onClick={addSkill}
                className="px-3.5 py-2 text-xs font-semibold text-[#1F2430] bg-[#FFE9EC] hover:bg-[#FAD6DC] border border-[#B1BACB]/45 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                Add
              </button>
            </div>

            {skills.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {skills.map((skill, idx) => (
                  <span
                    key={`${skill}-${idx}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#1F2430] bg-[#FFE9EC]/75 border border-[#B1BACB]/50 rounded-md"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => setSkills((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label={`Remove ${skill}`}
                      className="text-[#566074] hover:text-[#1F2430] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#6E778B]">No skills added yet.</p>
            )}
          </div>

          {/* Languages */}
          <div className="bg-white border border-[#B1BACB]/55 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-base font-bold text-[#1F2430]">07. Languages</h2>
              <button
                type="button"
                onClick={() => setLanguages((prev) => [...prev, { ...EMPTY_LANGUAGE }])}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#1F2430] bg-[#FFE9EC] hover:bg-[#FAD6DC] border border-[#B1BACB]/45 rounded-lg cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5 text-[#3B4559]" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>

            <div className="space-y-3">
              {languages.map((lang, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={lang.name}
                    onChange={(e) => updateArrayItem(setLanguages, idx, 'name', e.target.value)}
                    placeholder="Language (e.g. English)"
                    className={`flex-1 min-w-0 ${compactInputClass}`}
                  />
                  <select
                    value={lang.proficiency}
                    onChange={(e) =>
                      updateArrayItem(setLanguages, idx, 'proficiency', e.target.value)
                    }
                    className="px-2.5 py-2 text-xs font-medium bg-white border border-[#B1BACB]/70 rounded-lg text-[#3B4559] focus:outline-none focus:border-[#3B4559]"
                  >
                    <option value="Native">Native</option>
                    <option value="Fluent">Fluent</option>
                    <option value="Professional">Professional</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Basic">Basic</option>
                  </select>
                  {languages.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setLanguages((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove language"
                      className="p-2 text-[#6E778B] hover:text-[#DC2626] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Submit Action Bar */}
        <div className="bg-white border border-[#B1BACB]/55 rounded-xl p-5 flex items-center justify-between gap-4">
          <Link
            to={isEditing ? `/resumes/${id}` : '/dashboard'}
            className="px-4 py-2 text-xs font-semibold text-[#1F2430] bg-[#FFE9EC] hover:bg-[#FAD6DC] border border-[#B1BACB]/45 rounded-lg transition-colors whitespace-nowrap"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#3B4559] hover:bg-[#2C3445] disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>{saving ? 'Saving Resume...' : isEditing ? 'Save Changes' : 'Save Resume'}</span>
          </button>
        </div>
      </form>
    </main>
  );
}
