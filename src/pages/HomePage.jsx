import React from 'react';
import { motion } from 'framer-motion';
import { Search, Film, Sparkles, SlidersHorizontal, RotateCcw, AlertTriangle, Server } from 'lucide-react';
import { useMovies } from '../hooks/useMovies';
import { MovieHero } from '../components/movie/MovieHero';
import { MovieCard } from '../components/movie/MovieCard';
import { api } from '../services/api';

/**
 * HomePage Component (Cartelera)
 * Real AWS EC2 catalog integration with search, genre filters, and fluid loading states.
 */
export function HomePage() {
  const {
    movies,
    allMovies,
    loading,
    isLoading,
    error,
    isError,
    selectedGenre,
    setSelectedGenre,
    availableGenres,
    searchQuery,
    setSearchQuery,
    refetch,
  } = useMovies();

  // Featured hero movie (first movie from the real API)
  const heroMovie = allMovies[0];

  const handleResetData = async () => {
    if (window.confirm('¿Deseas recargar la cartelera desde la API de AWS EC2?')) {
      await api.resetDatabase();
      refetch();
    }
  };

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
            className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs shadow-sm transition-all"
          >
            Reintentar Conexión
          </button>
        </div>
      )}

      {/* 3. Success State: Display Hero and Catalog */}
      {!isLoading && !loading && !isError && !error && (
        <>
          {/* Featured Spotlight Hero */}
          {heroMovie && !searchQuery && selectedGenre === 'Todos' && (
            <MovieHero movie={heroMovie} />
          )}

          {/* Section Header & Search */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 pt-2">
            <div>
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-xs font-mono font-bold uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Catálogo en Vivo • AWS EC2</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-black text-paper-text dark:text-white tracking-tight mt-1">
                Cartelera Oficial
              </h2>
            </div>

            {/* Search Input & Reset Button */}
            <div className="flex items-center gap-3">
              <div className="relative w-full md:w-72">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por título, género..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white dark:bg-white/[0.05] border border-black/10 dark:border-white/10 text-paper-text dark:text-white placeholder-slate-400 text-xs focus:outline-none focus:border-amber-500 transition-all shadow-sm"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3.5 top-2.5 text-xs text-slate-400 hover:text-black dark:hover:text-white"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Refresh / Re-fetch Button */}
              <button
                onClick={handleResetData}
                title="Sincronizar de nuevo con AWS EC2"
                className="p-2.5 rounded-full bg-white dark:bg-white/5 hover:bg-black/5 dark:hover:bg-white/10 text-paper-muted dark:text-slate-400 hover:text-black dark:hover:text-white transition-colors border border-black/10 dark:border-white/10 shadow-sm"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Genre Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
            <SlidersHorizontal className="w-4 h-4 text-paper-muted dark:text-slate-500 flex-shrink-0 mr-1" />
            {availableGenres.map((genre) => (
              <button
                key={genre}
                onClick={() => setSelectedGenre(genre)}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                  selectedGenre === genre
                    ? 'bg-amber-400 text-black font-extrabold shadow-sm'
                    : 'bg-white dark:bg-white/5 text-paper-muted dark:text-slate-400 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 border border-black/5 dark:border-white/5 shadow-sm'
                }`}
              >
                {genre}
              </button>
            ))}
          </div>

          {/* Movie Catalog Grid */}
          {movies.length === 0 ? (
            <div className="p-16 rounded-3xl bg-white dark:bg-[#0F121A] border border-black/10 dark:border-white/10 text-center max-w-md mx-auto space-y-3 shadow-sm">
              <Film className="w-10 h-10 text-slate-400 mx-auto" />
              <h3 className="font-display text-base font-bold text-paper-text dark:text-white">
                No se encontraron películas
              </h3>
              <p className="text-xs text-paper-muted dark:text-slate-500">
                No hay coincidencias para "{searchQuery}". Intenta con otro término o limpia los filtros.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedGenre('Todos');
                }}
                className="px-4 py-2 rounded-xl bg-amber-400/20 text-amber-800 dark:text-amber-400 border border-amber-400/40 text-xs font-semibold hover:bg-amber-400/30 transition-colors"
              >
                Restablecer filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {movies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          )}
        </>
      )}

    </div>
  );
}
