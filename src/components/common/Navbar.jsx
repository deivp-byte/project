import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Film, Ticket, Sparkles, Clock, User, LogIn, LogOut, ChevronDown, UserPlus } from 'lucide-react';
import { useTickets } from '../../context/TicketContext';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from './ThemeToggle';
import { cn } from '../../utils/cn';

/**
 * Navbar Component
 * Editorial Cinema header with responsive theme switching,
 * luxury membership authentication controls and live ticket processing pulse.
 */
export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { tickets, processingCount } = useTickets();
  const { user, isAuthenticated, logout } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const totalTickets = tickets.length;

  const handleLogout = () => {
    setUserMenuOpen(false);
    logout();
    navigate('/');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center px-3 sm:px-4 pt-3 sm:pt-4 pb-2 pointer-events-none">
      <nav className="pointer-events-auto flex items-center justify-between gap-3 sm:gap-5 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full bg-white/85 dark:bg-[#0F121A]/90 backdrop-blur-xl border border-black/10 dark:border-white/10 shadow-editorial dark:shadow-glass-dark max-w-5xl w-full transition-all duration-300">
        
        {/* Brand Logo with Editorial Typography */}
        <Link
          to="/"
          className="flex items-center gap-2.5 sm:gap-3 group focus:outline-none flex-shrink-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-400 text-black flex items-center justify-center font-bold shadow-sm transition-transform duration-300 group-hover:scale-105">
            <Ticket className="w-4 h-4 sm:w-5 sm:h-5 fill-black stroke-black" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-display font-extrabold text-sm sm:text-base tracking-tight text-paper-text dark:text-white">
                YOURTICKET
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            </div>
            <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.2em] font-mono text-paper-muted dark:text-amber-400/90 font-semibold hidden xs:block">
              Screening Club • 10 Seats
            </span>
          </div>
        </Link>

        {/* Center Navigation Links */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Cartelera (Home) */}
          <Link
            to="/"
            className={cn(
              "flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200",
              location.pathname === '/'
                ? "bg-black/5 dark:bg-white/10 text-paper-text dark:text-white shadow-sm"
                : "text-paper-muted dark:text-cinema-muted hover:text-black dark:hover:text-white hover:bg-black/[0.03] dark:hover:bg-white/5"
            )}
          >
            <Film className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500" />
            <span className="hidden sm:inline">Cartelera</span>
          </Link>

          {/* Inbox / Mis Entradas */}
          <Link
            to="/tickets"
            className={cn(
              "relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200",
              location.pathname === '/tickets' || location.pathname === '/mis-entradas'
                ? "bg-black/5 dark:bg-white/10 text-paper-text dark:text-white shadow-sm"
                : "text-paper-muted dark:text-cinema-muted hover:text-black dark:hover:text-white hover:bg-black/[0.03] dark:hover:bg-white/5"
            )}
          >
            <Ticket className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500" />
            <span>Mis Entradas</span>

            {/* Notification Badge */}
            {totalTickets > 0 && (
              <span
                className={cn(
                  "ml-1 flex items-center justify-center text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full min-w-[18px]",
                  processingCount > 0
                    ? "bg-amber-400 text-black animate-pulse shadow-glow-amber"
                    : "bg-black/10 dark:bg-white/15 text-paper-text dark:text-slate-200"
                )}
              >
                {processingCount > 0 ? (
                  <span className="flex items-center gap-0.5">
                    <Clock className="w-2.5 h-2.5 animate-spin" />
                    {processingCount}
                  </span>
                ) : (
                  totalTickets
                )}
              </span>
            )}
          </Link>
        </div>

        {/* Right Section: Auth State, Theme Mode Switcher & VIP Pill */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* User Auth Buttons or User Badge */}
          {isAuthenticated ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-paper-text dark:text-white text-xs font-mono font-bold transition-all cursor-pointer"
              >
                {user?.foto_perfil_url ? (
                  <img
                    src={user.foto_perfil_url}
                    alt={user.nickname}
                    className="w-6 h-6 rounded-full object-cover border border-amber-400/50"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-amber-400 text-black flex items-center justify-center text-[10px] font-black">
                    {user?.nickname ? user.nickname.substring(0, 2).toUpperCase() : 'U'}
                  </div>
                )}
                <span className="max-w-[80px] sm:max-w-[120px] truncate text-amber-800 dark:text-amber-300">
                  {user?.nickname}
                </span>
                <ChevronDown className="w-3 h-3 text-amber-500" />
              </button>

              {/* User Dropdown */}
              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white dark:bg-[#0F121A] border border-black/10 dark:border-white/10 shadow-xl p-2 z-50 text-xs font-sans space-y-1">
                    <div className="px-3 py-2 border-b border-black/5 dark:border-white/5 font-mono text-[11px] text-paper-muted dark:text-slate-400">
                      Connectat com <strong className="text-paper-text dark:text-white block truncate">{user?.nickname}</strong>
                    </div>
                    
                    <Link
                      to="/tickets"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-paper-text dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/5 font-medium transition-colors"
                    >
                      <Ticket className="w-3.5 h-3.5 text-amber-500" />
                      <span>Mis Entradas ({totalTickets})</span>
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-500/10 font-medium transition-colors text-left cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Cerrar Sesión</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1 sm:gap-2">
              <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/5 dark:bg-white/5 text-[10px] font-mono uppercase tracking-wider text-paper-muted dark:text-slate-400 border border-black/5 dark:border-white/5">
                <User className="w-3 h-3" />
                Invitado
              </span>

              <Link
                to="/login"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-paper-muted dark:text-cinema-muted hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-all"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Iniciar Sesión</span>
                <span className="sm:hidden">Login</span>
              </Link>
              
              <Link
                to="/register"
                className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-black text-xs font-extrabold shadow-sm hover:scale-105 transition-all"
              >
                <UserPlus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span className="hidden sm:inline">Registro</span>
              </Link>
            </div>
          )}

          {/* Light / Dark Mode Switcher */}
          <ThemeToggle />

          {/* VIP Label (Desktop) */}
          <div className="hidden lg:flex items-center gap-2 text-xs font-mono pl-3 border-l border-black/10 dark:border-white/10 text-paper-muted dark:text-cinema-muted">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="uppercase text-[10px] tracking-wider">Dolby Atmos</span>
          </div>
        </div>

      </nav>
    </header>
  );
}
