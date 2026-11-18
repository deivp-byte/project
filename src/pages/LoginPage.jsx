import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Lock, Eye, EyeOff, LogIn, AlertCircle, CheckCircle, ArrowRight, KeyRound, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/**
 * LoginPage Component
 * 
 * Strict Requirements:
 * - NO ha de crear comptes automàticament.
 * - Si l'usuari no existeix o la contrasenya és incorrecta, mostra el 'detail' (401) i bloqueja l'accés.
 * - Envia payload exacte: { nickname, password } a POST /login.
 * - Botó i enllaç clar a la vista independent de Registre (/register).
 */
export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get('redirect') ? decodeURIComponent(searchParams.get('redirect')) : '/tickets';

  const { login, loading, authError, clearError } = useAuth();

  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    setFormError('');
    setSuccessMessage('');

    const trimmedNickname = nickname.trim();

    if (!trimmedNickname) {
      setFormError('Si us plau, introdueix el teu nickname.');
      return;
    }

    if (!password) {
      setFormError('Si us plau, introdueix la contrasenya.');
      return;
    }

    try {
      // POST /login amb body { nickname, password }
      const result = await login({ nickname: trimmedNickname, password });
      
      setSuccessMessage(`Benvingut de nou, ${result.user?.nickname || trimmedNickname}!`);
      setTimeout(() => {
        navigate(redirectPath);
      }, 500);
    } catch (err) {
      // err.message conté el missatge 'detail' de l'API (ex: 401 "Nickname o contrasenya incorrectes")
      setFormError(err.message || 'Error en iniciar la sessió');
    }
  };

  const displayedError = formError || authError;

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 flex items-center justify-center transition-colors duration-300">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md relative"
      >
        {/* Glow ambient de cinema */}
        <div className="absolute -top-14 -left-14 w-48 h-48 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-14 -right-14 w-48 h-48 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative rounded-3xl bg-white dark:bg-[#0F121A] border border-black/10 dark:border-amber-500/25 p-7 sm:p-9 shadow-editorial dark:shadow-glass-dark backdrop-blur-xl">
          
          {/* Header */}
          <div className="text-center space-y-2 mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 text-amber-600 dark:text-amber-400 text-[10px] font-mono font-bold uppercase tracking-widest border border-amber-400/20">
              <KeyRound className="w-3.5 h-3.5 text-amber-500" />
              <span>Accés de Membre</span>
            </div>
            
            <h1 className="font-display text-3xl font-black text-paper-text dark:text-white tracking-tight">
              Iniciar Sessió
            </h1>
            <p className="text-xs sm:text-sm text-paper-muted dark:text-slate-400 font-sans">
              Introdueix les teves credencials per accedir a les teves butaques
            </p>
          </div>

          {/* Error Feedback (Captura 'detail' de la resposta 401 de l'API) */}
          {displayedError && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 text-xs text-red-600 dark:text-red-400"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block mb-0.5">Accés denegat</span>
                <span className="font-medium leading-relaxed">{displayedError}</span>
              </div>
            </motion.div>
          )}

          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center gap-2.5 text-xs text-emerald-600 dark:text-emerald-400"
            >
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
              <div className="font-bold">{successMessage}</div>
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Input: Nickname */}
            <div className="space-y-1.5">
              <label
                htmlFor="login-nickname"
                className="flex items-center justify-between text-xs font-mono font-bold text-paper-text dark:text-slate-300"
              >
                <span>Nickname</span>
                <span className="text-[10px] font-normal text-paper-muted dark:text-cinema-muted">
                  Usuari Registrat
                </span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-paper-muted dark:text-slate-500">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="login-nickname"
                  type="text"
                  autoComplete="username"
                  required
                  placeholder="El teu nickname"
                  value={nickname}
                  onChange={(e) => {
                    setNickname(e.target.value);
                    if (formError) setFormError('');
                  }}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-black/[0.03] dark:bg-black/40 border border-black/10 dark:border-white/10 text-paper-text dark:text-white placeholder:text-paper-muted/60 dark:placeholder:text-slate-600 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 transition-all"
                />
              </div>
            </div>

            {/* Input: Contrasenya (enviat com a password al backend) */}
            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="flex items-center justify-between text-xs font-mono font-bold text-paper-text dark:text-slate-300"
              >
                <span>Contrasenya</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-paper-muted dark:text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (formError) setFormError('');
                  }}
                  className="w-full pl-10 pr-11 py-3 rounded-2xl bg-black/[0.03] dark:bg-black/40 border border-black/10 dark:border-white/10 text-paper-text dark:text-white placeholder:text-paper-muted/60 dark:placeholder:text-slate-600 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-paper-muted dark:text-slate-500 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 px-6 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-sm shadow-md hover:shadow-glow-amber hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>Comprovant credencials...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4 stroke-[2.5]" />
                  <span>Entrar al Club</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </>
              )}
            </button>
          </form>

          {/* Enllaç i botó clar cap a la vista independent de Registre */}
          <div className="mt-8 pt-6 border-t border-black/10 dark:border-white/10 text-center space-y-3">
            <p className="text-xs text-paper-muted dark:text-slate-400">
              Encara no tens cap compte registrat?
            </p>
            <Link
              to={`/register${searchParams.get('redirect') ? `?redirect=${encodeURIComponent(redirectPath)}` : ''}`}
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 border border-black/10 dark:border-white/10 text-xs font-bold text-paper-text dark:text-white transition-all hover:scale-[1.01]"
            >
              <UserPlus className="w-3.5 h-3.5 text-amber-500" />
              <span>Crear nou compte a Registre (/register)</span>
            </Link>
          </div>

        </div>
      </motion.div>
    </div>
  );
}
