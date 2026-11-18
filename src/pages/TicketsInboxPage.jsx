import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Ticket, Clock, CheckCircle2, Film, LogOut, RefreshCw, Info, Camera, Loader2, AlertCircle } from 'lucide-react';
import { useTickets } from '../context/TicketContext';
import { useAuth } from '../context/AuthContext';
import { TicketCard } from '../components/tickets/TicketCard';
import { TicketPDFModal } from '../components/tickets/TicketPDFModal';
import { Badge } from '../components/common/Badge';

/**
 * TicketsInboxPage Component (Mis Entradas / Perfil)
 * 
 * Strict Requirements:
 * - Accessible from top navigation.
 * - Displays active or processing reservations for the authenticated user.
 * - Clearly shows seat number, associated movie, and current ticket status (e.g. "processant" / processing until PDF is available).
 * - Displays user account header (nickname, VIP membership status, logout).
 */
export function TicketsInboxPage() {
  const { tickets, loading, processingCount, refreshTickets, cancelTicket } = useTickets();
  const { user, logout, updateProfilePhoto } = useAuth();
  const navigate = useNavigate();

  const [activeFilter, setActiveFilter] = useState('ALL');
  const [activeModalTicket, setActiveModalTicket] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fileInputRef = useRef(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [photoFeedback, setPhotoFeedback] = useState(null);

  const handlePhotoChange = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith('image/')) {
      setPhotoFeedback({ type: 'error', text: 'Només es permeten arxius d\'imatge (JPG, PNG, WebP).' });
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setPhotoFeedback({ type: 'error', text: 'La imatge supera el límit màxim de 5MB.' });
      return;
    }

    setIsUploadingPhoto(true);
    setPhotoFeedback(null);

    try {
      const res = await updateProfilePhoto(selectedFile);
      setPhotoFeedback({ type: 'success', text: res?.missatge || 'Foto de perfil actualitzada amb èxit' });
    } catch (err) {
      setPhotoFeedback({ type: 'error', text: err?.message || 'Error en actualitzar la foto de perfil.' });
    } finally {
      setIsUploadingPhoto(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshTickets();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const filteredTickets = tickets.filter((ticket) => {
    if (activeFilter === 'PROCESSING') return ticket.status === 'PROCESSING';
    if (activeFilter === 'AVAILABLE') return ticket.status === 'AVAILABLE';
    return true;
  });

  const availableCount = tickets.filter((t) => t.status === 'AVAILABLE').length;

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto transition-colors duration-300">
      
      {/* User Account / Profile Hero Card */}
      <div className="mb-8 p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#0F121A] border border-black/10 dark:border-amber-500/25 shadow-editorial dark:shadow-glass-dark relative overflow-hidden transition-all duration-300">
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative z-10">
          <div className="flex items-center gap-4">
            {/* Avatar interactiu per actualitzar foto de perfil (AWS S3) */}
            <div className="relative group flex-shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => !isUploadingPhoto && fileInputRef.current?.click()}
                disabled={isUploadingPhoto}
                title="Canviar foto de perfil"
                className="relative w-16 h-16 rounded-2xl overflow-hidden bg-amber-400 text-black flex items-center justify-center font-display font-extrabold text-xl shadow-md border-2 border-amber-300/80 cursor-pointer transition-transform hover:scale-105 focus:outline-none"
              >
                {user?.foto_perfil_url ? (
                  <img
                    src={user.foto_perfil_url}
                    alt={user.nickname}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{user?.nickname ? user.nickname.substring(0, 2).toUpperCase() : 'VIP'}</span>
                )}

                {/* Hover / Uploading Overlay */}
                <div className={`absolute inset-0 bg-black/55 flex items-center justify-center transition-opacity ${isUploadingPhoto ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                  {isUploadingPhoto ? (
                    <Loader2 className="w-5 h-5 text-amber-400 animate-spin" />
                  ) : (
                    <Camera className="w-5 h-5 text-white" />
                  )}
                </div>
              </button>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/20">
                  Compte Membre #{user?.id || '1'}
                </span>
                <span className="flex items-center gap-1 text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Actiu
                </span>
              </div>
              <h2 className="font-display text-2xl font-black text-paper-text dark:text-white mt-1">
                {user?.nickname || 'Soci Cinema Club'}
              </h2>
              <p className="text-xs text-paper-muted dark:text-slate-400 font-mono">
                Consultant GET /reserves/{user?.id || '1'} • {tickets.length} {tickets.length === 1 ? 'reserva activa' : 'reserves actives'}
              </p>
            </div>
          </div>

          {/* Account Actions */}
          <div className="flex flex-wrap items-center gap-2.5 sm:self-center">
            <button
              type="button"
              onClick={() => !isUploadingPhoto && fileInputRef.current?.click()}
              disabled={isUploadingPhoto}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 text-amber-700 dark:text-amber-300 border border-amber-400/30 text-xs font-mono font-semibold transition-all cursor-pointer disabled:opacity-50"
            >
              {isUploadingPhoto ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
              <span>{isUploadingPhoto ? 'Pujant...' : 'Foto de Perfil'}</span>
            </button>

            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              title="Sincronitzar entrades amb l'API"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-paper-text dark:text-slate-200 text-xs font-mono font-semibold transition-all cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-amber-500' : ''}`} />
              <span className="hidden sm:inline">Actualitzar</span>
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-mono font-semibold transition-all border border-red-500/20 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Tancar Sessió</span>
            </button>
          </div>
        </div>

        {/* Feedback de pujada de foto de perfil */}
        {photoFeedback && (
          <div
            className={`mt-4 p-3 rounded-2xl text-xs font-mono flex items-center gap-2 border ${
              photoFeedback.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-600 dark:text-emerald-400'
                : 'bg-red-500/10 border-red-500/25 text-red-600 dark:text-red-400'
            }`}
          >
            {photoFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
            )}
            <span>{photoFeedback.text}</span>
          </div>
        )}
      </div>

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest">
            <Ticket className="w-4 h-4" />
            <span>Gestió de Reserves</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-paper-text dark:text-white tracking-tight mt-1">
            Mis Entradas
          </h1>
          <p className="text-xs sm:text-sm text-paper-muted dark:text-slate-400 mt-1 font-mono">
            Estat en viu de les butaques i descàrrega de passis PDF
          </p>
        </div>

        {/* Global Status Pill */}
        <div className="flex items-center gap-2">
          {processingCount > 0 ? (
            <Badge variant="amber" size="md" className="animate-pulse font-mono">
              <Clock className="w-3.5 h-3.5 animate-spin" />
              <span>{processingCount} processant</span>
            </Badge>
          ) : (
            <Badge variant="emerald" size="md" className="font-mono">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Totes confirmades</span>
            </Badge>
          )}
        </div>
      </div>

      {/* Real-time State Information Banner */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#0F121A] border border-black/10 dark:border-amber-500/20 mb-8 shadow-editorial dark:shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors duration-300">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-400 text-black flex items-center justify-center font-bold flex-shrink-0 shadow-sm">
            <Info className="w-5 h-5" />
          </div>
          <div className="text-xs space-y-0.5">
            <p className="font-bold text-paper-text dark:text-white flex items-center gap-1.5 font-mono">
              <span>Cicle de Vida de l'Entrada (FastAPI Worker)</span>
              <span className="text-amber-600 dark:text-amber-400 font-normal">• Temps de processament: 7s</span>
            </p>
            <p className="text-paper-muted dark:text-slate-400 leading-relaxed font-light">
              Les noves compres apareixen en estat <strong className="text-amber-600 dark:text-amber-400 font-mono">"Processant"</strong> mentre es verifiquen els seients i el pagament. En finalitzar, passen a <strong className="text-emerald-600 dark:text-emerald-400 font-mono">"Disponible"</strong> per descarregar el PDF oficial.
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-6 border-b border-black/5 dark:border-white/5 pb-4">
        <button
          onClick={() => setActiveFilter('ALL')}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono font-semibold transition-all ${
            activeFilter === 'ALL'
              ? 'bg-paper-text text-white dark:bg-white/15 dark:text-white shadow-sm'
              : 'text-paper-muted dark:text-slate-400 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
          }`}
        >
          <span>Totes</span>
          <span className="px-1.5 py-0.2 rounded-full bg-black/10 dark:bg-black/40 text-[10px]">
            {tickets.length}
          </span>
        </button>

        <button
          onClick={() => setActiveFilter('PROCESSING')}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono font-semibold transition-all ${
            activeFilter === 'PROCESSING'
              ? 'bg-amber-400 text-black shadow-sm font-bold'
              : 'text-paper-muted dark:text-slate-400 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
          }`}
        >
          <Clock className={`w-3.5 h-3.5 ${processingCount > 0 ? 'animate-spin' : ''}`} />
          <span>Processant</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${processingCount > 0 ? 'bg-black text-amber-400 font-bold' : 'bg-black/10 dark:bg-black/40'}`}>
            {processingCount}
          </span>
        </button>

        <button
          onClick={() => setActiveFilter('AVAILABLE')}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono font-semibold transition-all ${
            activeFilter === 'AVAILABLE'
              ? 'bg-emerald-500 text-white shadow-sm font-bold'
              : 'text-paper-muted dark:text-slate-400 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Disponibles (PDF)</span>
          <span className="px-1.5 py-0.2 rounded-full bg-black/10 dark:bg-black/40 text-[10px]">
            {availableCount}
          </span>
        </button>
      </div>

      {/* Tickets List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-amber-400 border-t-transparent animate-spin" />
          <p className="text-xs font-mono text-paper-muted dark:text-slate-400">
            Sincronitzant entrades amb el backend...
          </p>
        </div>
      ) : filteredTickets.length === 0 ? (
        <div className="p-16 rounded-3xl bg-white dark:bg-[#0F121A] border border-black/10 dark:border-white/10 text-center max-w-md mx-auto space-y-4 shadow-sm">
          <Ticket className="w-12 h-12 text-slate-400 mx-auto stroke-[1.5]" />
          <div className="space-y-1">
            <h3 className="font-display text-base font-bold text-paper-text dark:text-white">
              No hi ha entrades en aquest apartat
            </h3>
            <p className="text-xs text-paper-muted dark:text-slate-500">
              {activeFilter === 'PROCESSING'
                ? 'No tens cap entrada en procés d\'emissió actualment.'
                : 'Encara no has reservat butaques a les nostres sales boutique.'}
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs shadow-sm hover:scale-105 transition-all"
          >
            <Film className="w-3.5 h-3.5" />
            <span>Explorar Cartelera</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <AnimatePresence>
            {filteredTickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                onViewPdf={(t) => setActiveModalTicket(t)}
                onCancelTicket={cancelTicket}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* PDF Inspection Modal */}
      <TicketPDFModal
        ticket={activeModalTicket}
        isOpen={Boolean(activeModalTicket)}
        onClose={() => setActiveModalTicket(null)}
      />

    </div>
  );
}
