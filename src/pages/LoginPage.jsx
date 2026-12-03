import gsap from 'gsap';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage({ onToast }) {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const cardRef = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/dashboard';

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

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: cleanEmail, password });
      onToast?.({ type: 'success', message: 'Welcome back!' });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = err?.response?.data?.message || 'Invalid email or password.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <section
        ref={cardRef}
        className="w-full max-w-md bg-white border border-[#B1BACB]/60 rounded-xl overflow-hidden shadow-sm"
      >
        <div className="bg-gradient-to-r from-[#FFE9EC] to-[#B1BACB]/45 px-7 sm:px-8 py-5 border-b border-[#B1BACB]/40">
          <p className="text-xs font-semibold text-[#3B4559]">FolioCraft</p>
          <h1 className="font-display text-2xl font-bold text-[#1F2430] mt-1">
            Sign in to your account
          </h1>
          <p className="text-sm text-[#4A5366] mt-0.5">
            New here?{' '}
            <Link to="/signup" className="font-semibold text-[#3B4559] hover:underline">
              Create an account
            </Link>
          </p>
        </div>

        <div className="p-7 sm:p-8">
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
              <label htmlFor="login-email" className="block text-xs font-semibold text-[#3B4559]">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="amina@example.com"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B1BACB]/70 rounded-lg text-[#1F2430] placeholder:text-[#8892A4] focus:outline-none focus:border-[#3B4559] focus:ring-2 focus:ring-[#B1BACB]/40"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="block text-xs font-semibold text-[#3B4559]">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B1BACB]/70 rounded-lg text-[#1F2430] placeholder:text-[#8892A4] focus:outline-none focus:border-[#3B4559] focus:ring-2 focus:ring-[#B1BACB]/40"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#3B4559] hover:bg-[#2C3445] disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
