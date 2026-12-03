import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const navRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !navRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        navRef.current,
        { opacity: 0, y: -6 },
        { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' }
      );
    }, navRef);

    return () => ctx.revert();
  }, []);

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  const isActive = (path) => location.pathname === path;

  return (
    <header
      ref={navRef}
      className="print:hidden sticky top-0 z-30 bg-[#FFF8F9]/95 backdrop-blur-sm border-b border-[#B1BACB]/45"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <Link
          to={isAuthenticated ? '/dashboard' : '/login'}
          className="font-display text-lg font-bold tracking-tight text-[#1F2430] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#3B4559] rounded"
        >
          FolioCraft
        </Link>

        {/* Zone 2: Concise single-line nav links */}
        {isAuthenticated ? (
          <nav
            aria-label="Primary navigation"
            className="hidden sm:flex items-center gap-6 text-sm font-medium text-[#566074]"
          >
            <Link
              to="/dashboard"
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isActive('/dashboard')
                  ? 'border-[#3B4559] text-[#1F2430]'
                  : 'border-transparent hover:text-[#1F2430] hover:border-[#B1BACB]'
              }`}
            >
              Dashboard
            </Link>
            <Link
              to="/resumes/new"
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isActive('/resumes/new')
                  ? 'border-[#3B4559] text-[#1F2430]'
                  : 'border-transparent hover:text-[#1F2430] hover:border-[#B1BACB]'
              }`}
            >
              Create Resume
            </Link>
            <span className="text-[#6E778B] text-xs truncate max-w-[180px]" title={user?.email}>
              {user?.fullName}
            </span>
          </nav>
        ) : (
          <nav
            aria-label="Authentication navigation"
            className="flex items-center gap-6 text-sm font-medium text-[#566074]"
          >
            <Link
              to="/login"
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isActive('/login')
                  ? 'border-[#3B4559] text-[#1F2430]'
                  : 'border-transparent hover:text-[#1F2430] hover:border-[#B1BACB]'
              }`}
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isActive('/signup')
                  ? 'border-[#3B4559] text-[#1F2430]'
                  : 'border-transparent hover:text-[#1F2430] hover:border-[#B1BACB]'
              }`}
            >
              Create Account
            </Link>
          </nav>
        )}

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 text-xs font-semibold text-[#1F2430] bg-[#FFE9EC] hover:bg-[#FAD6DC] border border-[#B1BACB]/40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3B4559]"
            >
              Logout
            </button>
          ) : (
            <Link
              to={isActive('/signup') ? '/login' : '/signup'}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#3B4559] hover:bg-[#2C3445] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#3B4559]"
            >
              {isActive('/signup') ? 'Log In' : 'Get Started'}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
