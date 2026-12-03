import gsap from 'gsap';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SignupPage({ onToast }) {
  const { signup, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const cardRef = useRef(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !cardRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }
      );
    }, cardRef);
    return () => ctx.revert();
  }, []);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();

    if (!cleanName || !cleanEmail || !password || !confirmPassword) {
      setError('All fields are required.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await signup({ fullName: cleanName, email: cleanEmail, password });
      onToast?.({ type: 'success', message: 'Account created! Welcome to FolioCraft.' });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = err?.response?.data?.message || 'Unable to create account. Please try again.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        {/* Left Editorial Introduction with Lavender Blush & Spirit contrast */}
        <section className="rounded-2xl bg-gradient-to-b from-[#FFE9EC] via-[#FFE9EC]/75 to-[#B1BACB]/45 border border-[#B1BACB]/50 p-8 sm:p-10 space-y-5">
          <p className="text-xs font-semibold text-[#3B4559] tracking-wide">
            FolioCraft Workspace
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1F2430] headline-balance">
            Craft tailored resumes with precision and clarity.
          </h1>
          <p className="text-base text-[#363E4F] leading-relaxed max-w-md">
            Create multiple role-specific resumes, upload a portrait, switch editorial layouts, export print-ready PDFs, and email applications directly from one calm workspace.
          </p>
          <div className="pt-3 border-t border-[#B1BACB]/50 max-w-md flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#3B4559]">
            <span>3 Editorial Templates</span>
            <span aria-hidden="true">·</span>
            <span>PDF Print Export</span>
            <span aria-hidden="true">·</span>
            <span>Direct Email Delivery</span>
          </div>
        </section>

        {/* Right Signup Card */}
        <section
          ref={cardRef}
          className="bg-white border border-[#B1BACB]/60 rounded-xl p-7 sm:p-8 shadow-sm"
        >
          <div className="space-y-1 mb-6">
            <h2 className="font-display text-xl font-bold text-[#1F2430]">Create your account</h2>
            <p className="text-sm text-[#566074]">
              Already registered?{' '}
              <Link to="/login" className="font-semibold text-[#3B4559] hover:underline">
                Sign in here
              </Link>
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-[#DC2626]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="signup-name" className="block text-xs font-semibold text-[#3B4559]">
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Amina Rahman"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B1BACB]/70 rounded-lg text-[#1F2430] placeholder:text-[#8892A4] focus:outline-none focus:border-[#3B4559] focus:ring-2 focus:ring-[#B1BACB]/40"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signup-email" className="block text-xs font-semibold text-[#3B4559]">
                Email Address
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="amina@example.com"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B1BACB]/70 rounded-lg text-[#1F2430] placeholder:text-[#8892A4] focus:outline-none focus:border-[#3B4559] focus:ring-2 focus:ring-[#B1BACB]/40"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="signup-password" className="block text-xs font-semibold text-[#3B4559]">
                  Password
                </label>
                <input
                  id="signup-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B1BACB]/70 rounded-lg text-[#1F2430] placeholder:text-[#8892A4] focus:outline-none focus:border-[#3B4559] focus:ring-2 focus:ring-[#B1BACB]/40"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="signup-confirm" className="block text-xs font-semibold text-[#3B4559]">
                  Confirm Password
                </label>
                <input
                  id="signup-confirm"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B1BACB]/70 rounded-lg text-[#1F2430] placeholder:text-[#8892A4] focus:outline-none focus:border-[#3B4559] focus:ring-2 focus:ring-[#B1BACB]/40"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#3B4559] hover:bg-[#2C3445] disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
