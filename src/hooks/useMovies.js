import { useState, useEffect, useMemo, useCallback } from 'react';
import { api } from '../services/api';

/**
 * Custom Hook: useMovies
 * Handles real API fetching from AWS EC2 backend, category filtering,
 * and search querying across titol, sinopsi, and genere.
 */
export function useMovies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedGenre, setSelectedGenre] = useState('Todos');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchMoviesData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getMovies();
      setMovies(data);
    } catch (err) {
      console.error('[useMovies] Error loading movies from API:', err);
      setError(err.message || 'Error al conectar con el servidor.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMoviesData();
  }, [fetchMoviesData]);

  // Extract all distinct genres across backend movies
  const availableGenres = useMemo(() => {
    const genresSet = new Set(['Todos']);
    movies.forEach((movie) => {
      // Support both genres array and single genere string
      if (Array.isArray(movie.genres)) {
        movie.genres.forEach((g) => genresSet.add(g));
      } else if (typeof movie.genere === 'string') {
        genresSet.add(movie.genere);
      }
    });
    return Array.from(genresSet);
  }, [movies]);

  // Filter movies based on selected genre and search query
  const filteredMovies = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    return movies.filter((movie) => {
      // 1. Genre filter check
      const matchesGenre =
        selectedGenre === 'Todos' ||
        (Array.isArray(movie.genres) && movie.genres.includes(selectedGenre)) ||
        (typeof movie.genere === 'string' && movie.genere.includes(selectedGenre));

      // 2. Search query check against titol, sinopsi, genere, and director
      const titol = (movie.titol || movie.title || '').toLowerCase();
      const sinopsi = (movie.sinopsi || movie.synopsis || '').toLowerCase();
      const genere = (movie.genere || '').toLowerCase();
      const director = (movie.director || '').toLowerCase();

      const matchesSearch =
        !query ||
        titol.includes(query) ||
        sinopsi.includes(query) ||
        genere.includes(query) ||
        director.includes(query);

      return matchesGenre && matchesSearch;
    });
  }, [movies, selectedGenre, searchQuery]);

  return {
    movies: filteredMovies,
    allMovies: movies,
    loading,
    isLoading: loading, // Explicit alias requested
    error,
    isError: Boolean(error), // Explicit alias requested
    selectedGenre,
    setSelectedGenre,
    availableGenres,
    searchQuery,
    setSearchQuery,
    refetch: fetchMoviesData,
  };
}
