import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Clock, Ticket, Sparkles, Volume2, Info, Film } from 'lucide-react';
import { formatDuration, formatCurrency } from '../../utils/formatters';

/**
 * MovieHero Component
 * Immersive spotlight banner with exact AWS EC2 property mappings:
 * { id, titol, sinopsi, duracio, genere, cartell_url }
 */
export function MovieHero({ movie }) {
  if (!movie) return null;

  const id = movie.id;
  const titol = movie.titol || movie.title;
  const sinopsi = movie.sinopsi || movie.synopsis;
  const duracio = movie.duracio || movie.duration;
  const cartell_url = movie.cartell_url || movie.posterUrl;
  const backdrop_url = movie.backdropUrl || cartell_url;
  const genereText = Array.isArray(movie.genres) ? movie.genres.join(', ') : (movie.genere || 'Cinema');
  const price = movie.pricePerSeat || 14.50;

  return (
    <div className="relative w-full rounded-3xl overflow-hidden border border-black/10 dark:border-white/10 shadow-editorial dark:shadow-2xl bg-[#1A1A1E] text-white mb-14">
      {/* Background Image with Cinematic Grading */}
      <div className="absolute inset-0">
        <img
          src={backdrop_url}
          alt={titol}
          className="w-full h-full object-cover object-center opacity-35 scale-105 filter blur-[2px]"
        />
        {/* Gradients */}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
      </div>

      {/* Decorative Celluloid Sprockets */}
      <div className="absolute top-0 inset-x-0 h-3 flex justify-between px-6 opacity-30 pointer-events-none">
        {Array.from({ length: 24 }).map((_, i) => (
          <span key={i} className="w-2.5 h-1.5 rounded-sm bg-white" />
        ))}
      </div>

      {/* Content Area */}
      <div className="relative z-10 max-w-4xl p-7 sm:p-12 md:p-16 flex flex-col justify-end min-h-[480px] gap-6">
        
        {/* Curatorial Header */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-black text-xs font-bold tracking-wider font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ESTRENO DESTACADO</span>
          </span>

          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-white text-xs font-mono border border-white/15">
            <Volume2 className="w-3.5 h-3.5 text-amber-400" />
            <span>{movie.audio || 'Dolby Atmos 7.1.4'}</span>
          </span>

          <span className="text-xs font-mono px-3 py-1 rounded-full bg-black/60 text-slate-300 border border-white/10">
            {movie.hall || 'Sala 1 • Dolby VIP'}
          </span>
        </div>

        {/* Title and Tagline */}
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-black tracking-tight leading-tight text-white">
            {titol}
          </h1>
          {movie.tagline && (
            <p className="text-base sm:text-lg text-amber-300 font-medium italic">
              "{movie.tagline}"
            </p>
          )}
        </div>

        {/* Synopsis snippet */}
        <p className="text-sm sm:text-base text-slate-300 max-w-2xl line-clamp-3 leading-relaxed font-light">
          {sinopsi}
        </p>

        {/* Metadata & CTAs */}
        <div className="flex flex-wrap items-center justify-between gap-6 pt-2">
          {/* Metadata pill */}
          <div className="flex items-center gap-4 text-xs sm:text-sm text-slate-300 font-mono">
            <div className="flex items-center gap-1.5 text-amber-400 font-bold">
              <Star className="w-4 h-4 fill-amber-400" />
              <span>{movie.rating || 4.8}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-slate-300" />
              <span>{formatDuration(duracio)}</span>
            </div>
            <span>•</span>
            <span className="text-amber-200">{genereText}</span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <Link
              to={`/movie/${id}`}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm backdrop-blur-md border border-white/20 transition-all duration-200 hover:scale-105 active:scale-95"
            >
              <Info className="w-4 h-4" />
              <span>Sinopsis & Críticas</span>
            </Link>

            <Link
              to={`/movie/${id}/seats`}
              className="flex items-center gap-2.5 px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs sm:text-sm shadow-glow-amber transition-all duration-200 hover:scale-105 active:scale-95"
            >
              <Ticket className="w-4 h-4 fill-black" />
              <span>Reservar Butaca ({formatCurrency(price)})</span>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
