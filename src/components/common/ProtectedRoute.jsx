import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert, LogIn, UserPlus, Sparkles, Film } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * ProtectedRoute Component
 * Guards routes requiring authentication. If unauthenticated, displays an elegant
 * cinema-grade visual access gate or redirects to /login.
 */
export function ProtectedRoute({ children, fallbackMessage, title }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen pt-36 flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-amber-400 border-t-transparent animate-spin" />
        <p className="text-xs font-mono text-paper-muted dark:text-slate-400">
          Verificant credencials de soci VIP...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    const returnUrl = encodeURIComponent(location.pathname + location.search);

    return (
      <div className="min-h-screen pt-32 pb-20 px-4 sm:px-6 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md p-8 sm:p-10 rounded-3xl bg-white dark:bg-[#0F121A] border border-black/10 dark:border-amber-500/20 shadow-editorial dark:shadow-glow-amber text-center space-y-6 relative overflow-hidden"
        >
          {/* Subtle gold decorative ambient blur */}
          <div className="absolute -top-16 -right-16 w-36 h-36 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

          {/* Icon Badge */}
          <div className="w-16 h-16 rounded-2xl bg-amber-400/15 border border-amber-400/30 text-amber-500 dark:text-amber-400 mx-auto flex items-center justify-center shadow-inner">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-mono font-bold tracking-widest uppercase">
              <Sparkles className="w-3 h-3" />
              <span>Zona Exclusiva Membres</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-paper-text dark:text-white tracking-tight">
              {title || 'Accés Restringit'}
            </h2>
            <p className="text-xs sm:text-sm text-paper-muted dark:text-slate-400 leading-relaxed font-sans">
              {fallbackMessage ||
                'Per consultar les teves reserves actives o reservar butaques a la sala privada, cal iniciar sessió amb el teu nickname.'}
            </p>
          </div>

          {/* Action CTAs */}
          <div className="space-y-3 pt-2">
            <Link
              to={`/login?redirect=${returnUrl}`}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-sm shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <LogIn className="w-4 h-4" />
              <span>Iniciar Sessió</span>
            </Link>

            <Link
              to={`/register?redirect=${returnUrl}`}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-paper-text dark:text-slate-200 font-bold text-sm border border-black/10 dark:border-white/10 transition-all"
            >
              <UserPlus className="w-4 h-4" />
              <span>Registrar-se com a Nou Membre</span>
            </Link>
          </div>

          <div className="pt-2 border-t border-black/5 dark:border-white/5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-paper-muted hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              <Film className="w-3.5 h-3.5" />
              <span>Tornar a la Cartelera</span>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return children;
}
