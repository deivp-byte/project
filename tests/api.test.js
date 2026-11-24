import { describe, it, expect } from 'vitest';
import { seatNumberToLabel, seatLabelToNumber, mapBackendMovie } from '../src/services/api';

describe('API Services & Mappers Battery', () => {
  describe('Seat Number to Label (1..10 -> A1..B5)', () => {
    it('correctly maps Row A numbers 1 to 5', () => {
      expect(seatNumberToLabel(1)).toBe('A1');
      expect(seatNumberToLabel(2)).toBe('A2');
      expect(seatNumberToLabel(3)).toBe('A3');
      expect(seatNumberToLabel(4)).toBe('A4');
      expect(seatNumberToLabel(5)).toBe('A5');
    });

    it('correctly maps Row B numbers 6 to 10', () => {
      expect(seatNumberToLabel(6)).toBe('B1');
      expect(seatNumberToLabel(7)).toBe('B2');
      expect(seatNumberToLabel(8)).toBe('B3');
      expect(seatNumberToLabel(9)).toBe('B4');
      expect(seatNumberToLabel(10)).toBe('B5');
    });

    it('handles numeric string inputs correctly', () => {
      expect(seatNumberToLabel('1')).toBe('A1');
      expect(seatNumberToLabel('10')).toBe('B5');
    });

    it('returns fallback for out of bounds numbers', () => {
      expect(seatNumberToLabel(99)).toBe('Butaca 99');
    });
  });

  describe('Seat Label to Number (A1..B5 -> 1..10)', () => {
    it('correctly maps A1..A5 to numbers 1..5', () => {
      expect(seatLabelToNumber('A1')).toBe(1);
      expect(seatLabelToNumber('A2')).toBe(2);
      expect(seatLabelToNumber('A3')).toBe(3);
      expect(seatLabelToNumber('A4')).toBe(4);
      expect(seatLabelToNumber('A5')).toBe(5);
    });

    it('correctly maps B1..B5 to numbers 6..10', () => {
      expect(seatLabelToNumber('B1')).toBe(6);
      expect(seatLabelToNumber('B2')).toBe(7);
      expect(seatLabelToNumber('B3')).toBe(8);
      expect(seatLabelToNumber('B4')).toBe(9);
      expect(seatLabelToNumber('B5')).toBe(10);
    });

    it('handles lowercase seat letters gracefully', () => {
      expect(seatLabelToNumber('a1')).toBe(1);
      expect(seatLabelToNumber('b5')).toBe(10);
    });

    it('returns numbers when passed directly', () => {
      expect(seatLabelToNumber(7)).toBe(7);
    });
  });

  describe('Movie Backend Mapper', () => {
    it('normalizes FastAPI raw movie payload into SPA format', () => {
      const rawMovie = {
        id: 1,
        titol: 'El Padrino',
        sinopsi: 'Obra mestra del cinema.',
        duracio: 175,
        genere: 'Drama, Crim',
        cartell_url: 'https://images.unsplash.com/photo-example',
      };

      const mapped = mapBackendMovie(rawMovie);

      expect(mapped).toBeTruthy();
      expect(mapped.id).toBe('1');
      expect(mapped.title).toBe('El Padrino');
      expect(mapped.synopsis).toBe('Obra mestra del cinema.');
      expect(mapped.duration).toBe(175);
      expect(mapped.posterUrl).toBe('https://images.unsplash.com/photo-example');
      expect(Array.isArray(mapped.genres)).toBe(true);
      expect(mapped.genres).toContain('Drama');
      expect(mapped.genres).toContain('Crim');
    });

    it('handles null or undefined payload safely', () => {
      expect(mapBackendMovie(null)).toBeNull();
      expect(mapBackendMovie(undefined)).toBeNull();
    });
  });
});
