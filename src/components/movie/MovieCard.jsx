import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Clock, Ticket, ArrowUpRight, Sparkles } from 'lucide-react';
import { formatDuration, formatCurrency } from '../../utils/formatters';

/**
 * MovieCard Component
 * Displays movie from AWS EC2 backend with exact properties:
 * { id, titol, sinopsi, duracio, genere, cartell_url }
 */
export function MovieCard({ movie }) {
  // Extract backend properties with fallback
  const id = movie.id;
  const titol = movie.titol || movie.title;
  const duracio = movie.duracio || movie.duration;
  const cartell_url = movie.cartell_url || movie.posterUrl;
  const rating = movie.rating || movie.puntuacio || 4.8;
  const price = movie.pricePerSeat || 14.50;

  // Render genre tags (from genere string or genres array)
  const genreList = Array.isArray(movie.genres)
    ? movie.genres.slice(0, 2)
    : typeof movie.genere === 'string'
    ? movie.genere.split(',').slice(0, 2).map((g) => g.trim())
    : ['Cinema'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -6 }}
      className="group relative flex flex-col rounded-3xl overflow-hidden bg-white dark:bg-[#0F121A] border border-black/10 dark:border-white/10 shadow-editorial hover:shadow-editorial-hover dark:shadow-none dark:hover:border-amber-400/40 transition-all duration-300"
    >
      {/* Top Curatorial Ribbon */}
      <div className="px-5 py-2.5 bg-[#F5F2EB] dark:bg-black/40 border-b border-black/5 dark:border-white/5 flex items-center justify-between text-[10px] font-mono tracking-wider text-paper-muted dark:text-cinema-muted">
        <span className="flex items-center gap-1.5 font-bold uppercase text-paper-text dark:text-amber-400">
          <Sparkles className="w-3 h-3 text-amber-500" />
          Cartell Oficial
        </span>
        <span>Aforo: 10 Butacas</span>
      </div>

      {/* Poster Image Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-slate-200 dark:bg-slate-900">
        <img
          src={cartell_url}
          alt={titol}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 opacity-80 group-hover:opacity-60 transition-opacity" />

        {/* Floating Badges */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
          <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-white/90 dark:bg-black/80 text-black dark:text-amber-400 backdrop-blur-md shadow-sm border border-white/20">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{rating}</span>
          </span>

          <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-white border border-white/20">
            {movie.ageRating || '+16'}
          </span>
        </div>

        {/* Hall overlay on hover */}
        <div className="absolute bottom-3 left-3 right-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <span className="text-[11px] font-semibold text-white bg-black/85 backdrop-blur-md px-3 py-1.5 rounded-full border border-amber-400/40 flex items-center gap-2 w-fit">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            {movie.hall || 'Sala 1 • Dolby VIP'}
          </span>
        </div>
      </div>

      {/* Card Info Section */}
      <div className="flex flex-col flex-1 p-5 sm:p-6 gap-3 justify-between">
        <div>
          {/* Genre Badges */}
          <div className="flex flex-wrap gap-1.5 mb-2">
            {genreList.map((genre) => (
              <span
                key={genre}
                className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/5 text-paper-muted dark:text-slate-300 border border-black/5 dark:border-white/5"
              >
                {genre}
              </span>
            ))}
          </div>

          {/* Title with Editorial Font */}
          <h3 className="font-display text-lg sm:text-xl font-extrabold text-paper-text dark:text-white tracking-tight line-clamp-1 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
            {titol}
          </h3>

          {/* Duration & Director */}
          <div className="flex items-center gap-2 text-xs text-paper-muted dark:text-cinema-muted mt-1.5 font-medium">
            <span className="flex items-center gap-1 font-mono">
              <Clock className="w-3.5 h-3.5" />
              {formatDuration(duracio)}
            </span>
            <span>•</span>
            <span className="line-clamp-1">{movie.director || 'Direcció Oficial'}</span>
          </div>
        </div>

        {/* Action Bar */}
        <div className="pt-4 border-t border-black/5 dark:border-white/5 flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-wider font-mono text-paper-muted dark:text-cinema-muted">
              Pase VIP
            </span>
            <span className="text-base font-extrabold text-paper-text dark:text-amber-400 font-mono">
              {formatCurrency(price)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/movie/${id}`}
              className="p-2.5 rounded-xl bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10 text-paper-text dark:text-slate-300 transition-colors"
              title="Ver sinopsis y críticas"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            <Link
              to={`/movie/${id}/seats`}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs shadow-sm hover:shadow-glow-amber transition-all duration-200 hover:scale-105 active:scale-95"
            >
              <Ticket className="w-3.5 h-3.5 fill-black" />
              <span>10 Butacas</span>
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
