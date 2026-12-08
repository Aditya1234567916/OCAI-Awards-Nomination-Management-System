import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PlusCircle,
  ShieldCheck,
  Sun,
  Trophy,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { BrandMark } from './BrandMark';

export function Navbar() {
  const { user, quota, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'bg-[#4A153B] text-[#FAF5F0] shadow-md dark:bg-[#E6B951] dark:text-[#1A0D18]'
        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--gold-soft)]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 group">
          <BrandMark className="w-10 h-10 transition-transform duration-300 group-hover:scale-105" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-xl sm:text-2xl font-bold tracking-tight">
                OCAI Awards
              </span>
              <span className="text-[10px] font-mono-id uppercase tracking-widest px-2 py-0.5 rounded-full bg-[var(--gold-soft)] text-[#9E731D] dark:text-[#E6B951] border border-[#C89B3C]/30 font-semibold">
                2026
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] -mt-0.5 hidden sm:block">
              IdiaOne Events • Nomination &amp; Management Portal
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1.5">
          <NavLink to="/awards" className={navLinkClass}>
            <Trophy className="w-4 h-4" />
            Awards
          </NavLink>

          {user && user.role === 'user' && (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </NavLink>
              <NavLink to="/nominate" className={navLinkClass}>
                <PlusCircle className="w-4 h-4" />
                Nominate
              </NavLink>
              <NavLink to="/my-nominations" className={navLinkClass}>
                <UserCheck className="w-4 h-4" />
                My Nominations
              </NavLink>
            </>
          )}

          {user && user.role === 'admin' && (
            <NavLink to="/admin" className={navLinkClass}>
              <ShieldCheck className="w-4 h-4" />
              Admin Console
            </NavLink>
          )}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {user && user.role === 'user' && (
            <Link
              to="/nominate"
              title="Distinct award category slots used (maximum 2)"
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-medium hover:border-[#C89B3C] transition"
            >
              <span className="text-[var(--text-muted)]">Quota:</span>
              <span className="font-mono-id font-semibold text-[#4A153B] dark:text-[#E6B951]">
                {quota.used}/{quota.max}
              </span>
              <span className="flex gap-1">
                {[0, 1].map((idx) => (
                  <span
                    key={idx}
                    className={`w-2 h-2 rounded-full ${
                      idx < quota.used ? 'bg-[#C89B3C]' : 'bg-[var(--border-subtle)]'
                    }`}
                  />
                ))}
              </span>
            </Link>
          )}

          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[#C89B3C] hover:border-[#C89B3C]/50 transition cursor-pointer"
            aria-label="Toggle color theme"
            title={theme === 'light' ? 'Switch to Midnight Gala Mode' : 'Switch to Champagne Ivory Mode'}
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {user ? (
            <div className="hidden md:flex items-center gap-2.5 pl-2 border-l border-[var(--border-subtle)]">
              <div className="text-right leading-tight">
                <p className="text-xs font-semibold truncate max-w-[140px]">{user.fullName}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#9E731D] dark:text-[#E6B951] font-semibold">
                  {user.role === 'admin' ? 'Admin Jury' : 'Nominee / Nominator'}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] hover:border-rose-500/40 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
                title="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#4A153B] text-white hover:bg-[#5E1B4B] dark:bg-[#E6B951] dark:text-[#1B0D18] dark:hover:bg-[#f0ca6d] shadow-sm transition"
              >
                Register
              </Link>
            </div>
          )}

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-4 space-y-2 animate-fade-up">
          <NavLink to="/awards" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            <Trophy className="w-4 h-4" />
            Awards Directory
          </NavLink>

          {user && user.role === 'user' && (
            <>
              <NavLink to="/dashboard" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </NavLink>
              <NavLink to="/nominate" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <PlusCircle className="w-4 h-4" />
                Submit Nomination ({quota.used}/{quota.max})
              </NavLink>
              <NavLink
                to="/my-nominations"
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                <UserCheck className="w-4 h-4" />
                My Nominations
              </NavLink>
            </>
          )}

          {user && user.role === 'admin' && (
            <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              <ShieldCheck className="w-4 h-4" />
              Admin Console
            </NavLink>
          )}

          <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
            {user ? (
              <>
                <div>
                  <p className="text-sm font-semibold">{user.fullName}</p>
                  <p className="text-xs text-[var(--text-muted)]">{user.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2 w-full">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl border border-[var(--border-subtle)] text-sm font-semibold"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl bg-[#4A153B] text-white dark:bg-[#E6B951] dark:text-[#1B0D18] text-sm font-semibold"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
