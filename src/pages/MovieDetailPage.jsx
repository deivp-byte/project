import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Star, Clock, Ticket, Calendar, Volume2, Sparkles, User, Award } from 'lucide-react';
import { api } from '../services/api';
import { formatDuration, formatCurrency } from '../utils/formatters';
import { Badge } from '../components/common/Badge';
import { CommentSection } from '../components/movie/CommentSection';

/**
 * MovieDetailPage Component
 * Detailed view mapped to AWS EC2 backend properties.
 */
export function MovieDetailPage() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchMovie() {
      try {
        setLoading(true);
        setError(null);
        const [data, reviews] = await Promise.all([
          api.getMovieById(id),
          api.getMovieReviews(id),
        ]);
        setMovie({
          ...data,
          comments: reviews && reviews.length > 0 ? reviews : (data.comments || []),
        });
      } catch (err) {
        console.error('[MovieDetailPage] Error:', err);
        setError(err.message || 'No se pudo encontrar la película solicitada.');
      } finally {
        setLoading(false);
      }
    }
    fetchMovie();
  }, [id]);

  const handleCommentAdded = (newComment) => {
    setMovie((prev) => ({
      ...prev,
      comments: [newComment, ...(prev?.comments || [])],
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-32 flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-amber-400 border-t-transparent animate-spin" />
        <p className="text-sm font-mono text-paper-muted dark:text-slate-400">
          Cargando detalles de la película desde AWS EC2...
        </p>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen pt-36 px-4 text-center max-w-md mx-auto space-y-4">
        <h2 className="font-display text-xl font-bold text-paper-text dark:text-white">Película no encontrada</h2>
        <p className="text-sm text-paper-muted dark:text-slate-400">{error || 'El identificador no es válido.'}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 text-black font-extrabold text-xs shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a Cartelera</span>
        </Link>
      </div>
    );
  }

  // Extract properties supporting both EC2 backend & standard formats
  const titol = movie.titol || movie.title;
  const sinopsi = movie.sinopsi || movie.synopsis;
  const duracio = movie.duracio || movie.duration;
  const cartell_url = movie.cartell_url || movie.posterUrl;
  const backdrop_url = movie.backdropUrl || cartell_url;
  const genresList = Array.isArray(movie.genres) 
    ? movie.genres 
    : typeof movie.genere === 'string' 
    ? movie.genere.split(',').map((g) => g.trim()) 
    : ['Cinema'];

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto transition-colors duration-300">
      
      {/* Back Button */}
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-paper-muted dark:text-slate-400 hover:text-black dark:hover:text-white transition-colors px-3.5 py-2 rounded-full bg-white dark:bg-white/5 border border-black/10 dark:border-white/10 shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver a la Cartelera</span>
        </Link>
      </div>

      {/* Main Movie Header & Specs */}
      <div className="relative rounded-3xl overflow-hidden border border-black/10 dark:border-white/10 bg-white dark:bg-[#0F121A] shadow-editorial dark:shadow-2xl transition-colors duration-300">
        {/* Backdrop Ambient Image */}
        <div className="absolute inset-0 h-96 overflow-hidden">
          <img
            src={backdrop_url}
            alt={titol}
            className="w-full h-full object-cover opacity-20 filter blur-[2px]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/80 to-white dark:via-[#0F121A]/80 dark:to-[#0F121A]" />
        </div>

        {/* Content Container */}
        <div className="relative z-10 p-6 sm:p-10 md:p-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            
            {/* Poster Card */}
            <div className="md:col-span-4 lg:col-span-4">
              <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden shadow-xl border border-black/10 dark:border-white/15">
                <img
                  src={cartell_url}
                  alt={titol}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3">
                  <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-white/90 dark:bg-black/80 text-black dark:text-amber-400 shadow-sm">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{movie.rating || 4.8}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Movie Description & Info */}
            <div className="md:col-span-8 lg:col-span-8 space-y-6">
              
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="amber" size="sm">
                  {movie.ageRating || '+16'}
                </Badge>
                <Badge variant="default" size="sm">
                  <Volume2 className="w-3 h-3 text-amber-500" />
                  <span>{movie.audio || 'Dolby Atmos 7.1.4'}</span>
                </Badge>
                <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-black/5 dark:bg-white/10 text-paper-muted dark:text-slate-300 border border-black/5 dark:border-white/10">
                  {movie.hall || 'Sala 1 • Dolby VIP'}
                </span>
              </div>

              {/* Title & Tagline */}
              <div>
                <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-black text-paper-text dark:text-white tracking-tight leading-tight">
                  {titol}
                </h1>
                {movie.tagline && (
                  <p className="text-base text-amber-600 dark:text-amber-400 font-medium italic mt-1">
                    "{movie.tagline}"
                  </p>
                )}
              </div>

              {/* Quick Specs */}
              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-paper-muted dark:text-slate-300 border-y border-black/10 dark:border-white/10 py-3 font-mono">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span>{formatDuration(duracio)}</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-paper-muted dark:text-slate-400" />
                  <span>Estreno {movie.releaseYear || 2026}</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>Dir: {movie.director || 'Direcció Oficial'}</span>
                </div>
              </div>

              {/* Synopsis */}
              <div className="space-y-2">
                <h3 className="text-xs uppercase tracking-wider font-mono text-paper-muted dark:text-slate-400 font-bold">
                  Sinopsi
                </h3>
                <p className="text-sm sm:text-base text-paper-text dark:text-slate-200 leading-relaxed font-light">
                  {sinopsi}
                </p>
              </div>

              {/* Genres */}
              <div className="flex flex-wrap gap-2">
                {genresList.map((genre) => (
                  <span
                    key={genre}
                    className="text-xs font-mono font-semibold px-3 py-1 rounded-lg bg-black/5 dark:bg-white/5 text-paper-muted dark:text-slate-300 border border-black/5 dark:border-white/10"
                  >
                    {genre}
                  </span>
                ))}
              </div>

              {/* CTA Reservation Bar */}
              <div className="pt-4 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-mono text-paper-muted dark:text-slate-400 block">Tarifa por Asiento</span>
                  <span className="text-2xl font-black text-paper-text dark:text-amber-400 font-mono">
                    {formatCurrency(movie.pricePerSeat || 14.50)}
                    <span className="text-xs font-normal text-paper-muted dark:text-slate-400 ml-1">/ butaca VIP</span>
                  </span>
                </div>

                <Link
                  to={`/movie/${movie.id}/seats`}
                  className="flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-sm shadow-sm hover:shadow-glow-amber transition-all duration-200 hover:scale-105 active:scale-95"
                >
                  <Ticket className="w-4 h-4 fill-black" />
                  <span>Elegir Butacas (Aforo 10 Asientos)</span>
                </Link>
              </div>

            </div>

          </div>
        </div>
      </div>

      {/* Reviews & Comments Section */}
      <CommentSection
        movieId={movie.id}
        comments={movie.comments}
        onCommentAdded={handleCommentAdded}
      />

    </div>
  );
}
