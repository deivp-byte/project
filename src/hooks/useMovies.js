import { useState, useEffect, useMemo, useCallback } from 'react';
import { api } from '../services/api';

/**
 * Custom Hook: useMovies
 * Handles real API fetching from AWS EC2 backend, multi-genre checkbox filtering,
 * flexible combination modes (OR/AND), sorting orders, and search querying.
 */
export function useMovies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Multi-genre checkbox selection (empty array means all genres / "Todos")
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [genreMatchMode, setGenreMatchMode] = useState('OR'); // 'OR' (algún género) o 'AND' (todos los géneros)
  
  // Sorting order
  const [sortBy, setSortBy] = useState('default'); // 'default', 'title_asc', 'title_desc', 'duration_asc', 'duration_desc', 'rating_desc'
  
  // Search query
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

  // Extract all distinct individual genres across backend movies sorted alphabetically
  const availableGenres = useMemo(() => {
    const genresSet = new Set();
    movies.forEach((movie) => {
      if (Array.isArray(movie.genres)) {
        movie.genres.forEach((g) => {
          if (g && g !== 'General') genresSet.add(g);
        });
      } else if (typeof movie.genere === 'string') {
        genresSet.add(movie.genere);
      }
    });
    return Array.from(genresSet).sort((a, b) => a.localeCompare(b, 'es'));
  }, [movies]);

  // Compute how many movies belong to each genre
  const genreCounts = useMemo(() => {
    const counts = {};
    availableGenres.forEach((genre) => {
      counts[genre] = movies.filter((m) =>
        Array.isArray(m.genres) ? m.genres.includes(genre) : (m.genere || '').includes(genre)
      ).length;
    });
    return counts;
  }, [movies, availableGenres]);

  // Toggle single genre in or out of selectedGenres
  const toggleGenre = useCallback((genre) => {
    if (genre === 'Todos') {
      setSelectedGenres([]);
      return;
    }
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  }, []);

  const clearGenres = useCallback(() => {
    setSelectedGenres([]);
  }, []);

  const selectAllGenres = useCallback(() => {
    setSelectedGenres([...availableGenres]);
  }, [availableGenres]);

  // Reset all filters and sorting
  const resetAllFilters = useCallback(() => {
    setSelectedGenres([]);
    setSearchQuery('');
    setSortBy('default');
    setGenreMatchMode('OR');
  }, []);

  // Filter and sort movies based on combined active criteria
  const filteredAndSortedMovies = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    // 1. Filter phase
    const filtered = movies.filter((movie) => {
      // A. Genre match logic
      let matchesGenre = true;
      if (selectedGenres.length > 0) {
        const movieGenres = Array.isArray(movie.genres) ? movie.genres : [movie.genere || ''];
        if (genreMatchMode === 'AND') {
          // Must include ALL selected genres
          matchesGenre = selectedGenres.every((sg) =>
            movieGenres.some((mg) => mg.toLowerCase() === sg.toLowerCase())
          );
        } else {
          // Default OR: Must include AT LEAST ONE selected genre
          matchesGenre = selectedGenres.some((sg) =>
            movieGenres.some((mg) => mg.toLowerCase() === sg.toLowerCase())
          );
        }
      }

      // B. Search query match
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

    // 2. Sort phase
    return filtered.slice().sort((a, b) => {
      switch (sortBy) {
        case 'title_asc':
          return (a.title || a.titol || '').localeCompare(b.title || b.titol || '', 'es');
        case 'title_desc':
          return (b.title || b.titol || '').localeCompare(a.title || a.titol || '', 'es');
        case 'duration_asc':
          return (Number(a.duration || a.duracio) || 0) - (Number(b.duration || b.duracio) || 0);
        case 'duration_desc':
          return (Number(b.duration || b.duracio) || 0) - (Number(a.duration || a.duracio) || 0);
        case 'rating_desc':
          return (Number(b.rating) || 0) - (Number(a.rating) || 0);
        case 'default':
        default:
          return (Number(a.id) || 0) - (Number(b.id) || 0);
      }
    });
  }, [movies, selectedGenres, genreMatchMode, searchQuery, sortBy]);

  // Backward compatibility alias: selectedGenre string
  const selectedGenre = selectedGenres.length === 0 ? 'Todos' : selectedGenres[0];
  const setSelectedGenre = useCallback((g) => {
    if (g === 'Todos') {
      setSelectedGenres([]);
    } else {
      setSelectedGenres([g]);
    }
  }, []);

  return {
    movies: filteredAndSortedMovies,
    allMovies: movies,
    totalMoviesCount: movies.length,
    filteredCount: filteredAndSortedMovies.length,
    loading,
    isLoading: loading,
    error,
    isError: Boolean(error),
    
    // Checkbox Genre Filters
    selectedGenres,
    setSelectedGenres,
    toggleGenre,
    clearGenres,
    selectAllGenres,
    availableGenres,
    genreCounts,
    genreMatchMode,
    setGenreMatchMode,

    // Sorting
    sortBy,
    setSortBy,

    // Search & Control
    searchQuery,
    setSearchQuery,
    resetAllFilters,
    refetch: fetchMoviesData,

    // Backwards compatibility
    selectedGenre,
    setSelectedGenre,
  };
}
