import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Film,
  Sparkles,
  SlidersHorizontal,
  RotateCcw,
  Server,
  ArrowUpDown,
  Check,
  X,
  Filter,
  ChevronDown,
} from 'lucide-react';
import { useMovies } from '../hooks/useMovies';
import { MovieHero } from '../components/movie/MovieHero';
import { MovieCard } from '../components/movie/MovieCard';
import { api } from '../services/api';

/**
 * HomePage Component (Cartelera)
 * Real AWS EC2 catalog integration with a clean genre dropdown popover,
 * combination modes (OR/AND), multiple sorting orders, and fluid states.
 */
export function HomePage() {
  const {
    movies,
    allMovies,
    totalMoviesCount,
    filteredCount,
    loading,
    isLoading,
    error,
    isError,
    selectedGenres,
    toggleGenre,
    clearGenres,
    selectAllGenres,
    availableGenres,
    genreCounts,
    genreMatchMode,
    setGenreMatchMode,
    sortBy,
    setSortBy,
    searchQuery,
    setSearchQuery,
    resetAllFilters,
    refetch,
  } = useMovies();

  // Dropdown state for genre filter (closed by default)
  const [isGenreDropdownOpen, setIsGenreDropdownOpen] = useState(false);
  const genreDropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (genreDropdownRef.current && !genreDropdownRef.current.contains(event.target)) {
        setIsGenreDropdownOpen(false);
      }
    }
    if (isGenreDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isGenreDropdownOpen]);

  // Featured hero movie (first movie from the real API)
  const heroMovie = allMovies[0];

  const handleResetData = async () => {
    if (window.confirm('¿Deseas recargar la cartelera desde la API de AWS EC2?')) {
      await api.resetDatabase();
      refetch();
    }
  };

  const hasActiveFilters = selectedGenres.length > 0 || Boolean(searchQuery.trim()) || sortBy !== 'default';

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto transition-colors duration-300">
      
      {/* 1. Loading State (isLoading) */}
      {(isLoading || loading) && (
        <div className="flex flex-col items-center justify-center min-h-[440px] gap-4">
          <div className="relative">
            <div className="w-14 h-14 rounded-full border-4 border-black/10 dark:border-white/10" />
            <div className="w-14 h-14 rounded-full border-4 border-amber-400 border-t-transparent animate-spin absolute inset-0" />
          </div>
          <div className="text-center space-y-1">
            <p className="text-sm font-display font-bold text-paper-text dark:text-white">
              Conectando con AWS EC2...
            </p>
            <p className="text-xs font-mono text-paper-muted dark:text-slate-400">
              Cargando catálogo en tiempo real desde /peliculas
            </p>
          </div>
        </div>
      )}

      {/* 2. Error State (isError) */}
      {(isError || error) && !isLoading && !loading && (
        <div className="p-8 sm:p-10 rounded-3xl bg-white dark:bg-[#0F121A] border border-rose-500/30 text-center max-w-xl mx-auto shadow-editorial dark:shadow-2xl space-y-4 my-10">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-500 mx-auto">
            <Server className="w-7 h-7" />
          </div>
          
          <div className="space-y-1.5">
            <h3 className="font-display text-xl font-bold text-paper-text dark:text-white">
              Error de Conexión con la API
            </h3>
            <p className="text-xs text-rose-600 dark:text-rose-400 font-mono leading-relaxed">
              {error}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-paper-elevated dark:bg-black/40 border border-black/5 dark:border-white/5 text-left text-xs font-mono text-paper-muted dark:text-slate-400 space-y-1">
            <p className="font-bold text-paper-text dark:text-slate-200">Pasos para conectar:</p>
            <p>1. Abre el archivo <code className="text-amber-500 font-bold">.env</code> en la raíz.</p>
            <p>2. Actualiza <code className="text-amber-500">VITE_API_BASE_URL=http://&lt;TU_IP_PUBLICA_EC2&gt;:8000</code>.</p>
            <p>3. Verifica que el Security Group de EC2 permita tráfico inbound en el puerto 8000.</p>
          </div>

          <button
            onClick={refetch}
            className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs shadow-sm transition-all cursor-pointer"
          >
            Reintentar Conexión
          </button>
        </div>
      )}

      {/* 3. Success State: Display Hero, Floating Filters Dropdown and Catalog */}
      {!isLoading && !loading && !isError && !error && (
        <>
          {/* Featured Spotlight Hero (Visible when no filters active) */}
          {heroMovie && !searchQuery && selectedGenres.length === 0 && (
            <MovieHero movie={heroMovie} />
          )}

          {/* Section Header & Main Search / Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6 pt-2">
            <div>
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-xs font-mono font-bold uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Catálogo en Vivo • AWS EC2</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-black text-paper-text dark:text-white tracking-tight mt-1">
                Cartelera Oficial
              </h2>
            </div>

            {/* Search Input, Sort Selector & Filter Dropdown Trigger */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Search Field */}
              <div className="relative flex-1 sm:w-64 md:w-72">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por título, sinopsis..."
                  className="w-full pl-10 pr-8 py-2.5 rounded-2xl bg-white dark:bg-white/[0.05] border border-black/10 dark:border-white/10 text-paper-text dark:text-white placeholder-slate-400 text-xs focus:outline-none focus:border-amber-500 transition-all shadow-sm"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-black dark:hover:text-white cursor-pointer"
                    title="Limpiar búsqueda"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Sort Dropdown Selector */}
              <div className="relative flex items-center">
                <div className="flex items-center gap-1.5 px-3 py-2.5 rounded-2xl bg-white dark:bg-white/[0.05] border border-black/10 dark:border-white/10 text-xs font-mono shadow-sm">
                  <ArrowUpDown className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                  <span className="text-[11px] text-paper-muted dark:text-slate-400 hidden sm:inline">Orden:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-transparent text-paper-text dark:text-white text-xs font-semibold focus:outline-none cursor-pointer pr-1"
                  >
                    <option value="default" className="dark:bg-[#0F121A]">Por Defecto</option>
                    <option value="title_asc" className="dark:bg-[#0F121A]">Título (A → Z)</option>
                    <option value="title_desc" className="dark:bg-[#0F121A]">Título (Z → A)</option>
                    <option value="duration_asc" className="dark:bg-[#0F121A]">Duración (Más cortas)</option>
                    <option value="duration_desc" className="dark:bg-[#0F121A]">Duración (Más largas)</option>
                    <option value="rating_desc" className="dark:bg-[#0F121A]">Puntuación (Mayor)</option>
                  </select>
                </div>
              </div>

              {/* Genre Filter Dropdown Trigger & Popover */}
              <div className="relative" ref={genreDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsGenreDropdownOpen((prev) => !prev)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-mono font-semibold transition-all border cursor-pointer select-none ${
                    selectedGenres.length > 0 || isGenreDropdownOpen
                      ? 'bg-amber-400 text-black border-amber-400 shadow-sm font-bold'
                      : 'bg-white dark:bg-white/[0.05] border-black/10 dark:border-white/10 text-paper-text dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                  title="Desplegar filtro de géneros"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Filtrar Géneros</span>
                  {selectedGenres.length > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-black text-amber-400 text-[10px] font-mono font-bold">
                      {selectedGenres.length}
                    </span>
                  )}
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      isGenreDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* Floating Dropdown Popover */}
                <AnimatePresence>
                  {isGenreDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="absolute right-0 top-full mt-2 w-[320px] sm:w-[460px] rounded-3xl bg-white dark:bg-[#0D1017] border border-black/15 dark:border-amber-500/35 shadow-2xl z-50 p-5 space-y-4 text-left"
                    >
                      {/* Dropdown Header */}
                      <div className="flex items-center justify-between pb-3 border-b border-black/5 dark:border-white/10">
                        <div className="flex items-center gap-2">
                          <Filter className="w-4 h-4 text-amber-500" />
                          <h4 className="font-display text-sm font-black text-paper-text dark:text-white uppercase tracking-wider">
                            Seleccionar Géneros
                          </h4>
                        </div>

                        {/* Quick Selection Actions */}
                        <div className="flex items-center gap-2 text-xs font-mono">
                          {selectedGenres.length > 0 ? (
                            <button
                              type="button"
                              onClick={clearGenres}
                              className="text-[11px] text-rose-600 dark:text-rose-400 hover:underline cursor-pointer font-semibold"
                            >
                              Desmarcar todos
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={selectAllGenres}
                              className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline cursor-pointer font-semibold"
                            >
                              Marcar todos
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Combination Mode Switch (OR vs AND) */}
                      <div className="flex items-center justify-between gap-2 p-2 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/5 dark:border-white/5 text-xs font-mono">
                        <span className="text-[11px] text-paper-muted dark:text-slate-400">Coincidencia:</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setGenreMatchMode('OR')}
                            className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                              genreMatchMode === 'OR'
                                ? 'bg-amber-400 text-black shadow-xs font-extrabold'
                                : 'text-paper-muted dark:text-slate-400 hover:text-black dark:hover:text-white'
                            }`}
                            title="Películas con al menos uno de los géneros seleccionados"
                          >
                            Cualquiera (OR)
                          </button>
                          <button
                            type="button"
                            onClick={() => setGenreMatchMode('AND')}
                            className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                              genreMatchMode === 'AND'
                                ? 'bg-amber-400 text-black shadow-xs font-extrabold'
                                : 'text-paper-muted dark:text-slate-400 hover:text-black dark:hover:text-white'
                            }`}
                            title="Películas que tengan todos los géneros seleccionados a la vez"
                          >
                            Todos (AND)
                          </button>
                        </div>
                      </div>

                      {/* Scrollable Checkbox Grid */}
                      <div className="max-h-64 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {availableGenres.map((genre) => {
                          const isChecked = selectedGenres.includes(genre);
                          const count = genreCounts[genre] || 0;

                          return (
                            <button
                              type="button"
                              key={genre}
                              onClick={() => toggleGenre(genre)}
                              role="checkbox"
                              aria-checked={isChecked}
                              className={`flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-xl text-xs font-mono transition-all text-left border cursor-pointer select-none ${
                                isChecked
                                  ? 'bg-amber-400/20 border-amber-400/60 text-paper-text dark:text-amber-300 font-bold shadow-xs'
                                  : 'bg-black/[0.02] dark:bg-white/[0.03] border-black/10 dark:border-white/10 text-paper-muted dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <div
                                  className={`w-3.5 h-3.5 rounded-md flex items-center justify-center flex-shrink-0 transition-colors border ${
                                    isChecked
                                      ? 'bg-amber-400 border-amber-500 text-black'
                                      : 'border-slate-400/60 dark:border-slate-600 bg-transparent'
                                  }`}
                                >
                                  {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                                </div>
                                <span className="truncate text-[11px]">{genre}</span>
                              </div>

                              <span
                                className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold flex-shrink-0 ${
                                  isChecked
                                    ? 'bg-amber-400 text-black'
                                    : 'bg-black/5 dark:bg-white/10 text-paper-muted dark:text-slate-400'
                                }`}
                              >
                                {count}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Dropdown Footer */}
                      <div className="flex items-center justify-between pt-3 border-t border-black/5 dark:border-white/10 text-xs font-mono">
                        <span className="text-[11px] text-paper-muted dark:text-slate-400">
                          {filteredCount} {filteredCount === 1 ? 'película coincide' : 'películas coinciden'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsGenreDropdownOpen(false)}
                          className="px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs shadow-xs transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                        >
                          Cerrar
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Refresh Button */}
              <button
                type="button"
                onClick={handleResetData}
                title="Sincronizar de nuevo con AWS EC2"
                className="p-2.5 rounded-2xl bg-white dark:bg-white/5 hover:bg-black/5 dark:hover:bg-white/10 text-paper-muted dark:text-slate-400 hover:text-black dark:hover:text-white transition-colors border border-black/10 dark:border-white/10 shadow-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Active Filters Summary Strip (Shown when any filter or query is active) */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-3 border-b border-black/5 dark:border-white/5 text-xs font-mono">
            {/* Left: Active Filter Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-paper-muted dark:text-slate-400">
                Mostrando <strong className="text-paper-text dark:text-white font-extrabold">{filteredCount}</strong> de {totalMoviesCount} películas
              </span>

              {/* Active Search Badge */}
              {searchQuery && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-800 dark:text-amber-300 text-[11px]">
                  <span>Búsqueda: "{searchQuery}"</span>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="hover:text-black dark:hover:text-white cursor-pointer"
                    title="Quitar búsqueda"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {/* Active Genres Badges with individual quick-remove (x) */}
              {selectedGenres.map((g) => (
                <span
                  key={g}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-800 dark:text-amber-300 text-[11px]"
                >
                  <span>{g}</span>
                  <button
                    type="button"
                    onClick={() => toggleGenre(g)}
                    className="hover:text-black dark:hover:text-white cursor-pointer"
                    title={`Quitar género ${g}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}

              {/* Active Sort Order Badge */}
              {sortBy !== 'default' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/5 dark:bg-white/10 text-paper-text dark:text-slate-300 text-[11px]">
                  <span>Orden activo</span>
                  <button
                    type="button"
                    onClick={() => setSortBy('default')}
                    className="hover:text-amber-500 cursor-pointer ml-1"
                    title="Restablecer orden"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {/* Reset All Filters Button */}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline cursor-pointer ml-1 font-bold"
                >
                  Limpiar todo
                </button>
              )}
            </div>

            {/* Right: Quick Combination Hint when multiple genres are checked */}
            {selectedGenres.length > 1 && (
              <span className="text-[11px] text-paper-muted dark:text-slate-400 italic">
                {genreMatchMode === 'OR'
                  ? 'Coincide con al menos uno de los géneros seleccionados (OR)'
                  : 'Deben coincidir todos los géneros seleccionados simultáneamente (AND)'}
              </span>
            )}
          </div>

          {/* Movie Catalog Grid */}
          {movies.length === 0 ? (
            <div className="p-16 rounded-3xl bg-white dark:bg-[#0F121A] border border-black/10 dark:border-white/10 text-center max-w-md mx-auto space-y-4 shadow-sm my-6">
              <Film className="w-12 h-12 text-slate-400 mx-auto stroke-[1.5]" />
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-paper-text dark:text-white">
                  No se encontraron películas
                </h3>
                <p className="text-xs text-paper-muted dark:text-slate-400 font-mono leading-relaxed">
                  Ninguna película cumple con la combinación actual de filtros seleccionados.
                </p>
              </div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs shadow-sm hover:scale-105 transition-all cursor-pointer"
              >
                Restablecer todos los filtros
              </button>
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              <AnimatePresence>
                {movies.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </>
      )}

    </div>
  );
}
