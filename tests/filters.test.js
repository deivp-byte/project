import { describe, it, expect } from 'vitest';

describe('Advanced Filters & Sorting Battery', () => {
  const sampleMovies = [
    { id: 1, title: 'El Padrino', genres: ['Drama', 'Crimen'], duration: 175, rating: 4.9 },
    { id: 2, title: 'Interstellar', genres: ['Ciencia Ficción'], duration: 169, rating: 4.8 },
    { id: 3, title: 'Origen', genres: ['Ciencia Ficción', 'Acción'], duration: 148, rating: 4.8 },
    { id: 4, title: 'El Caballero Oscuro', genres: ['Acción', 'Thriller'], duration: 152, rating: 4.9 },
    { id: 5, title: 'Pulp Fiction', genres: ['Crimen', 'Comedia Negra'], duration: 154, rating: 4.7 },
  ];

  describe('Multi-Genre Checkbox Filtering (OR Combination)', () => {
    it('returns all movies when no genres are selected', () => {
      const selectedGenres = [];
      const filtered = sampleMovies.filter((m) =>
        selectedGenres.length === 0 || selectedGenres.some((sg) => m.genres.includes(sg))
      );
      expect(filtered.length).toBe(5);
    });

    it('filters movies matching any of the selected checkboxes (OR)', () => {
      const selectedGenres = ['Drama', 'Acción'];
      const filtered = sampleMovies.filter((m) =>
        selectedGenres.some((sg) => m.genres.includes(sg))
      );

      // El Padrino (Drama), Origen (Acción), El Caballero Oscuro (Acción)
      expect(filtered.length).toBe(3);
      expect(filtered.map((m) => m.title)).toEqual(['El Padrino', 'Origen', 'El Caballero Oscuro']);
    });
  });

  describe('Multi-Genre Checkbox Filtering (AND Combination)', () => {
    it('filters movies containing ALL selected genres simultaneously', () => {
      const selectedGenres = ['Ciencia Ficción', 'Acción'];
      const filtered = sampleMovies.filter((m) =>
        selectedGenres.every((sg) => m.genres.includes(sg))
      );

      // Only Origen has both Ciencia Ficción AND Acción
      expect(filtered.length).toBe(1);
      expect(filtered[0].title).toBe('Origen');
    });

    it('returns empty array when no movie satisfies all selected genres', () => {
      const selectedGenres = ['Drama', 'Ciencia Ficción'];
      const filtered = sampleMovies.filter((m) =>
        selectedGenres.every((sg) => m.genres.includes(sg))
      );

      expect(filtered.length).toBe(0);
    });
  });

  describe('Sorting Orders', () => {
    it('sorts alphabetically by title ascending (A-Z)', () => {
      const sorted = [...sampleMovies].sort((a, b) => a.title.localeCompare(b.title, 'es'));
      expect(sorted[0].title).toBe('El Caballero Oscuro');
      expect(sorted[sorted.length - 1].title).toBe('Pulp Fiction');
    });

    it('sorts alphabetically by title descending (Z-A)', () => {
      const sorted = [...sampleMovies].sort((a, b) => b.title.localeCompare(a.title, 'es'));
      expect(sorted[0].title).toBe('Pulp Fiction');
      expect(sorted[sorted.length - 1].title).toBe('El Caballero Oscuro');
    });

    it('sorts by duration ascending (shortest first)', () => {
      const sorted = [...sampleMovies].sort((a, b) => a.duration - b.duration);
      expect(sorted[0].title).toBe('Origen'); // 148m
      expect(sorted[sorted.length - 1].title).toBe('El Padrino'); // 175m
    });

    it('sorts by duration descending (longest first)', () => {
      const sorted = [...sampleMovies].sort((a, b) => b.duration - a.duration);
      expect(sorted[0].title).toBe('El Padrino'); // 175m
      expect(sorted[sorted.length - 1].title).toBe('Origen'); // 148m
    });
  });

  describe('Combined Filters & Search & Sort', () => {
    it('combines text search with genre checkboxes and sorting', () => {
      const query = 'el';
      const selectedGenres = ['Drama', 'Thriller']; // El Padrino (Drama), El Caballero Oscuro (Thriller)
      const sortBy = 'duration_asc';

      const filtered = sampleMovies.filter((m) => {
        const matchesQuery = m.title.toLowerCase().includes(query);
        const matchesGenre = selectedGenres.some((sg) => m.genres.includes(sg));
        return matchesQuery && matchesGenre;
      });

      const sorted = [...filtered].sort((a, b) => a.duration - b.duration);

      expect(sorted.length).toBe(2);
      expect(sorted[0].title).toBe('El Caballero Oscuro'); // 152m
      expect(sorted[1].title).toBe('El Padrino'); // 175m
    });
  });
});
