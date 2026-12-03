import gsap from 'gsap';
import {
  Eye,
  FileText,
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import { useAuth } from '../context/AuthContext';
import { resolveAssetUrl, resumeAPI } from '../services/api';

function formatDate(dateStr) {
  if (!dateStr) return 'Recently';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(dateStr));
  } catch {
    return 'Recently';
  }
}

export default function DashboardPage({ onToast }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [templateFilter, setTemplateFilter] = useState('all');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const listSectionRef = useRef(null);
  const searchInputRef = useRef(null);
  const gridRef = useRef(null);

  const fetchResumes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await resumeAPI.getAll();
      setResumes(Array.isArray(data?.resumes) ? data.resumes : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load your resumes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  const filteredResumes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resumes.filter((resume) => {
      if (templateFilter !== 'all' && resume.template !== templateFilter) {
        return false;
      }
      if (!q) return true;

      const haystack = [
        resume.title,
        resume.personalInfo?.fullName,
        resume.personalInfo?.jobTitle,
        ...(resume.skills || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [resumes, searchQuery, templateFilter]);

  useEffect(() => {
    if (loading) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !gridRef.current) return;

    const cards = gridRef.current.querySelectorAll('.resume-card');
    if (cards.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.3,
          stagger: 0.05,
          ease: 'power2.out',
        }
      );
    }, gridRef);

    return () => ctx.revert();
  }, [loading, filteredResumes.length]);

  function handleViewMyResumes() {
    listSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 250);
  }

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await resumeAPI.remove(deleteTarget.id);
      setResumes((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      onToast?.({ type: 'success', message: `Deleted "${deleteTarget.title}".` });
      setDeleteTarget(null);
    } catch (err) {
      onToast?.({
        type: 'error',
        message: err?.response?.data?.message || 'Could not delete resume.',
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Workspace Header & Quick Actions */}
      <section className="bg-gradient-to-r from-[#FFE9EC]/80 via-white to-[#B1BACB]/35 border border-[#B1BACB]/55 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#3B4559]">Resume Dashboard</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2430] headline-balance">
            Welcome back, {user?.fullName || 'Creator'}
          </h1>
          <p className="text-sm text-[#4A5366]">
            <span className="font-mono-tabular font-medium text-[#1F2430]">{resumes.length}</span>{' '}
            {resumes.length === 1 ? 'resume saved' : 'resumes saved'}
            <span aria-hidden="true"> · </span>
            <span>Ready to customize, print, or email</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/resumes/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#3B4559] hover:bg-[#2C3445] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Create Resume</span>
          </Link>

          <button
            type="button"
            onClick={handleViewMyResumes}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#1F2430] bg-white border border-[#B1BACB]/70 hover:bg-[#FFE9EC]/60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-4 h-4 text-[#3B4559]" aria-hidden="true" />
            <span>View My Resumes</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#1F2430] bg-[#FFE9EC] hover:bg-[#FAD6DC] border border-[#B1BACB]/45 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-[#3B4559]" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section ref={listSectionRef} className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#6E778B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, role, or skill..."
              aria-label="Search resumes"
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-[#B1BACB]/70 rounded-lg text-[#1F2430] placeholder:text-[#8892A4] focus:outline-none focus:border-[#3B4559] focus:ring-2 focus:ring-[#B1BACB]/40"
            />
          </div>

          <div
            role="group"
            aria-label="Filter by template"
            className="inline-flex items-center gap-1 p-1 bg-[#FFE9EC]/75 border border-[#B1BACB]/50 rounded-lg self-start sm:self-auto"
          >
            {[
              { id: 'all', label: 'All' },
              { id: 'classic', label: 'Classic' },
              { id: 'modern', label: 'Modern' },
              { id: 'minimal', label: 'Minimal' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTemplateFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  templateFilter === tab.id
                    ? 'bg-white text-[#1F2430] shadow-xs'
                    : 'text-[#4A5366] hover:text-[#1F2430]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white border border-[#B1BACB]/45 rounded-xl p-6 space-y-4 animate-pulse"
              >
                <div className="h-5 w-2/3 bg-[#FFE9EC] rounded" />
                <div className="h-3.5 w-1/2 bg-[#B1BACB]/30 rounded" />
                <div className="h-12 w-full bg-[#FFE9EC]/50 rounded" />
                <div className="h-8 w-full bg-[#B1BACB]/20 rounded" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="bg-white border border-red-200 rounded-xl p-8 text-center space-y-3">
            <p className="text-sm font-medium text-[#DC2626]">{error}</p>
            <button
              type="button"
              onClick={fetchResumes}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#3B4559] hover:bg-[#2C3445] rounded-lg cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredResumes.length === 0 && (
          <div className="bg-white border border-[#B1BACB]/55 rounded-xl p-12 text-center space-y-4">
            <div className="w-11 h-11 rounded-lg bg-[#FFE9EC] border border-[#B1BACB]/50 mx-auto flex items-center justify-center">
              <FileText className="w-5 h-5 text-[#3B4559]" aria-hidden="true" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h2 className="font-display text-base font-bold text-[#1F2430]">
                {resumes.length === 0 ? 'No resumes created yet' : 'No matching resumes'}
              </h2>
              <p className="text-sm text-[#566074]">
                {resumes.length === 0
                  ? 'Build your first structured resume with education, experience, skills, and portrait support.'
                  : 'Try clearing your search query or switching the template filter.'}
              </p>
            </div>
            {resumes.length === 0 ? (
              <Link
                to="/resumes/new"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#3B4559] hover:bg-[#2C3445] rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Create First Resume</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setTemplateFilter('all');
                }}
                className="px-4 py-2 text-xs font-semibold text-[#1F2430] bg-[#FFE9EC] hover:bg-[#FAD6DC] rounded-lg cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}

        {/* Populated Resume Grid */}
        {!loading && !error && filteredResumes.length > 0 && (
          <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredResumes.map((resume) => {
              const photoUrl = resolveAssetUrl(resume.personalInfo?.profileImage?.url);
              const templateLabel =
                resume.template === 'modern'
                  ? 'Modern'
                  : resume.template === 'minimal'
                  ? 'Minimal'
                  : 'Classic';

              return (
                <article
                  key={resume.id}
                  className="resume-card bg-white border border-[#B1BACB]/55 rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-[#3B4559]/60 hover:-translate-y-0.5 transition-all duration-150"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="font-display text-base font-bold text-[#1F2430] truncate">
                          {resume.title}
                        </h2>
                        <p className="text-xs text-[#566074] mt-0.5 truncate">
                          {resume.personalInfo?.fullName}
                          {resume.personalInfo?.jobTitle ? ` · ${resume.personalInfo.jobTitle}` : ''}
                        </p>
                      </div>
                      {photoUrl && (
                        <img
                          src={photoUrl}
                          alt={`${resume.personalInfo?.fullName || 'Candidate'} portrait`}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-lg object-cover border border-[#B1BACB]/60 shrink-0"
                        />
                      )}
                    </div>

                    {/* Zero-pill metadata row */}
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#566074]">
                      <span className="font-semibold text-[#3B4559]">{templateLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        Updated {formatDate(resume.updatedAt)}
                      </span>
                      {resume.skills?.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">{resume.skills.length} skills</span>
                        </>
                      )}
                    </div>

                    {resume.profileSummary && (
                      <p className="text-sm text-[#4A5366] line-clamp-2 leading-relaxed">
                        {resume.profileSummary}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#FFE9EC] flex items-center justify-between gap-2">
                    <Link
                      to={`/resumes/${resume.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#3B4559] hover:bg-[#2C3445] rounded-md transition-colors whitespace-nowrap shrink-0"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Preview</span>
                    </Link>

                    <div className="flex items-center gap-2">
                      <Link
                        to={`/resumes/${resume.id}/edit`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1F2430] bg-[#FFE9EC] hover:bg-[#FAD6DC] rounded-md transition-colors whitespace-nowrap shrink-0"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(resume)}
                        aria-label={`Delete ${resume.title}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#DC2626] hover:bg-red-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <DeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        title={deleteTarget?.title || ''}
        deleting={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </main>
  );
}
