import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, MessageSquare, Send, Sparkles, User, LogIn, Image as ImageIcon } from 'lucide-react';
import { useImageUpload } from '../../hooks/useImageUpload';
import { ImageUploadInput } from './ImageUploadInput';
import { formatDateTime } from '../../utils/formatters';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../common/Badge';

/**
 * CommentSection Component
 * Film critic logbook & audience reviews connected to FastAPI /resenes & AWS S3.
 */
export function CommentSection({ movieId, comments = [], onCommentAdded }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [zoomedImage, setZoomedImage] = useState(null);

  const imageUpload = useImageUpload();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !isAuthenticated || !user?.id) return;

    try {
      setIsSubmitting(true);
      setSubmitError(null);

      const newComment = await api.createReview({
        peliculaId: movieId,
        usuariId: user.id,
        calificacion: rating,
        texto: commentText.trim(),
        file: imageUpload.file || null,
        authorName: user.nickname,
        authorAvatar: user.foto_perfil_url || null,
      });

      if (onCommentAdded) {
        onCommentAdded(newComment);
      }

      setCommentText('');
      setRating(5);
      imageUpload.resetUpload();
    } catch (err) {
      console.error('[CommentSection] Error adding review:', err);
      setSubmitError(err?.message || 'Hubo un error al publicar tu crítica. Intenta de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mt-16 space-y-10">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-400 text-black flex items-center justify-center font-bold shadow-sm">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-paper-text dark:text-white">
              Cuaderno de Críticas
            </h2>
            <p className="text-xs text-paper-muted dark:text-cinema-muted mt-0.5">
              Impresiones y comentarios de los 10 espectadores de la sala
            </p>
          </div>
        </div>

        <Badge variant="amber" size="md">
          {comments.length} {comments.length === 1 ? 'Crítica' : 'Críticas'}
        </Badge>
      </div>

      {/* Review Submission Form */}
      {!isAuthenticated ? (
        <div className="rounded-3xl bg-white dark:bg-[#0F121A] border border-black/10 dark:border-amber-500/20 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-editorial dark:shadow-xl">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold text-paper-text dark:text-white">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>¿Quieres publicar tu crítica?</span>
            </div>
            <p className="text-xs text-paper-muted dark:text-slate-400">
              Inicia sesión con tu cuenta de YourTicket para publicar reseñas y adjuntar imágenes a la sala.
            </p>
          </div>
          <Link
            to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs shadow-sm hover:scale-105 transition-all flex-shrink-0"
          >
            <LogIn className="w-4 h-4" />
            <span>Iniciar Sesión</span>
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-white dark:bg-[#0F121A] border border-black/10 dark:border-white/10 p-6 sm:p-8 space-y-6 shadow-editorial dark:shadow-xl transition-colors duration-300"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-paper-text dark:text-white">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Añadir reseña al libro de sala</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Authenticated Author Display */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-paper-text dark:text-slate-300">
                Autor conectado
              </label>
              <div className="flex items-center gap-2.5 h-[42px] px-4 rounded-xl bg-paper-elevated dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-paper-text dark:text-white text-sm font-mono font-bold">
                {user?.foto_perfil_url ? (
                  <img
                    src={user.foto_perfil_url}
                    alt={user.nickname}
                    className="w-6 h-6 rounded-full object-cover border border-amber-400/50"
                  />
                ) : (
                  <User className="w-4 h-4 text-amber-500" />
                )}
                <span className="truncate">{user?.nickname}</span>
              </div>
            </div>

          {/* Interactive Star Rating */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-paper-text dark:text-slate-300">
              Calificación ({hoverRating || rating} de 5 estrellas)
            </label>
            <div className="flex items-center gap-1.5 h-[42px] px-3 rounded-xl bg-paper-elevated dark:bg-white/[0.04] border border-black/10 dark:border-white/10">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 text-slate-400 hover:scale-125 transition-transform focus:outline-none"
                  aria-label={`Calificar con ${star} estrellas`}
                >
                  <Star
                    className={`w-5 h-5 transition-colors ${
                      star <= (hoverRating || rating)
                        ? 'fill-amber-400 text-amber-500'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Comment Text Area */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-paper-text dark:text-slate-300">
            Tu Texto de Crítica
          </label>
          <textarea
            required
            rows={3}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Comenta sobre la atmósfera, la acústica Dolby o la dirección del filme..."
            className="w-full px-4 py-3 rounded-2xl bg-paper-elevated dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-paper-text dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:border-amber-500 transition-colors resize-none"
          />
        </div>

        {/* Visual Image Upload Component */}
        <ImageUploadInput uploadState={imageUpload} />

        {submitError && (
          <p className="text-xs text-rose-600 bg-rose-500/10 p-3 rounded-xl border border-rose-500/20">
            {submitError}
          </p>
        )}

        {/* Submit Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSubmitting || imageUpload.isUploading || !commentText.trim()}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-sm shadow-sm hover:shadow-glow-amber transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isSubmitting ? (
              <>
                <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                <span>Registrando...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Publicar Crítica</span>
              </>
            )}
          </button>
        </div>
      </form>
      )}

      {/* Comments List */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white dark:bg-[#0F121A] border border-black/5 dark:border-white/5 text-center text-paper-muted dark:text-cinema-muted">
            <MessageSquare className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium">Aún no hay críticas registradas para esta película.</p>
          </div>
        ) : (
          comments.map((comment) => (
            <motion.div
              key={comment.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#0F121A] border border-black/5 dark:border-white/5 shadow-sm space-y-4 transition-colors duration-300"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  {comment.avatar ? (
                    <img
                      src={comment.avatar}
                      alt={comment.author}
                      className="w-10 h-10 rounded-full object-cover border border-black/10 dark:border-white/10"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-amber-400/20 text-amber-700 dark:text-amber-300 border border-amber-400/30 flex items-center justify-center font-display font-bold text-sm">
                      {comment.author ? comment.author.substring(0, 2).toUpperCase() : 'VIP'}
                    </div>
                  )}
                  <div>
                    <h4 className="text-sm font-bold text-paper-text dark:text-white leading-tight">
                      {comment.author}
                    </h4>
                    <span className="text-[11px] font-mono text-paper-muted dark:text-cinema-muted">
                      {formatDateTime(comment.date)}
                    </span>
                  </div>
                </div>

                {/* Stars */}
                <div className="flex items-center gap-1 bg-black/5 dark:bg-white/5 px-2.5 py-1 rounded-full">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  <span className="text-xs font-mono font-bold text-paper-text dark:text-white">
                    {comment.rating}.0
                  </span>
                </div>
              </div>

              {/* Text */}
              <p className="text-sm text-paper-text dark:text-slate-300 leading-relaxed font-light">
                {comment.content}
              </p>

              {/* Image Thumbnail */}
              {comment.imageUrl && (
                <div className="pt-2">
                  <div
                    onClick={() => setZoomedImage(comment.imageUrl)}
                    className="cursor-pointer group relative w-fit max-w-xs rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 shadow-sm"
                  >
                    <img
                      src={comment.imageUrl}
                      alt="Fotograma adjunto"
                      className="max-h-48 w-auto object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1.5">
                      <ImageIcon className="w-4 h-4 text-amber-400" />
                      <span>Ampliar fotograma</span>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          ))
        )}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {zoomedImage && (
          <div
            onClick={() => setZoomedImage(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md cursor-zoom-out"
          >
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={zoomedImage}
              alt="Fotograma ampliado"
              className="max-w-3xl max-h-[85vh] rounded-2xl object-contain shadow-2xl border border-white/20"
            />
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
