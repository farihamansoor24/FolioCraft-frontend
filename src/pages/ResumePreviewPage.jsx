import gsap from 'gsap';
import { ArrowLeft, Mail, Pencil, Printer, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import EmailResumeModal from '../components/EmailResumeModal';
import ResumeDocument from '../components/ResumeTemplates';
import { resumeAPI } from '../services/api';

export default function ResumePreviewPage({ onToast }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const sheetRef = useRef(null);

  const [resume, setResume] = useState(null);
  const [templateOverride, setTemplateOverride] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isEmailOpen, setIsEmailOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    async function fetchResume() {
      setLoading(true);
      setError('');
      try {
        const { data } = await resumeAPI.getById(id);
        if (active && data?.resume) {
          setResume(data.resume);
          setTemplateOverride(data.resume.template || 'classic');
        }
      } catch (err) {
        if (active) {
          setError(err?.response?.data?.message || 'Unable to load this resume.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchResume();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (loading || !resume) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sheetRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        sheetRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }
      );
    }, sheetRef);

    return () => ctx.revert();
  }, [loading, resume]);

  async function handleDelete() {
    if (!resume) return;
    setDeleting(true);
    try {
      await resumeAPI.remove(resume.id);
      onToast?.({ type: 'success', message: `Deleted "${resume.title}".` });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      onToast?.({
        type: 'error',
        message: err?.response?.data?.message || 'Failed to delete resume.',
      });
      setDeleting(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  if (loading) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white border border-[#B1BACB]/55 rounded-xl p-10 space-y-5 animate-pulse">
          <div className="h-8 w-64 bg-[#FFE9EC] rounded" />
          <div className="h-4 w-48 bg-[#B1BACB]/30 rounded" />
          <div className="h-64 w-full bg-[#FFE9EC]/50 rounded" />
        </div>
      </main>
    );
  }

  if (error || !resume) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-[#B1BACB]/55 rounded-xl p-8 text-center space-y-4">
          <p className="text-sm font-medium text-[#DC2626]">{error || 'Resume not found.'}</p>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#3B4559] hover:bg-[#2C3445] rounded-lg"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Dashboard</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Action Toolbar (hidden when printing) */}
      <div className="print:hidden bg-white border border-[#B1BACB]/55 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#566074] hover:text-[#1F2430] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Dashboard</span>
          </Link>
          <span className="text-[#B1BACB]" aria-hidden="true">/</span>
          <h1 className="font-display text-sm font-bold text-[#1F2430] truncate">
            {resume.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Template Switcher */}
          <div
            role="group"
            aria-label="Preview template"
            className="inline-flex items-center gap-1 p-1 bg-[#FFE9EC]/75 border border-[#B1BACB]/50 rounded-lg"
          >
            {[
              { id: 'classic', label: 'Classic' },
              { id: 'modern', label: 'Modern' },
              { id: 'minimal', label: 'Minimal' },
            ].map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setTemplateOverride(tpl.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  templateOverride === tpl.id
                    ? 'bg-white text-[#1F2430] shadow-xs'
                    : 'text-[#4A5366] hover:text-[#1F2430]'
                }`}
              >
                {tpl.label}
              </button>
            ))}
          </div>

          <Link
            to={`/resumes/${resume.id}/edit`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1F2430] bg-[#FFE9EC] hover:bg-[#FAD6DC] border border-[#B1BACB]/45 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Edit</span>
          </Link>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1F2430] bg-white border border-[#B1BACB]/70 hover:bg-[#FFE9EC]/50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Print / Save PDF</span>
          </button>

          <button
            type="button"
            onClick={() => setIsEmailOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#3B4559] hover:bg-[#2C3445] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Email Resume</span>
          </button>

          <button
            type="button"
            onClick={() => setIsDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#DC2626] hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Print-Friendly Paper Sheet */}
      <div
        ref={sheetRef}
        className="resume-sheet max-w-[850px] mx-auto border border-[#B1BACB]/60 rounded-xl shadow-sm overflow-hidden bg-white"
      >
        <ResumeDocument resume={resume} templateOverride={templateOverride} />
      </div>

      <EmailResumeModal
        resume={resume}
        isOpen={isEmailOpen}
        onClose={() => setIsEmailOpen(false)}
        onSuccess={(msg) => onToast?.({ type: 'success', message: msg })}
        onError={(msg) => onToast?.({ type: 'error', message: msg })}
      />

      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        title={resume.title}
        deleting={deleting}
        onConfirm={handleDelete}
        onCancel={() => setIsDeleteOpen(false)}
      />
    </main>
  );
}
