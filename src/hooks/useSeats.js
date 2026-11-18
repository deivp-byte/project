import { useState, useEffect, useCallback, useMemo } from 'react';
import { api } from '../services/api';

/**
 * Custom Hook: useSeats
 * Strictly manages the 10-seat room state for a given movie.
 * 
 * Logic Requirements:
 * 1. Exactly 10 seats exist per movie.
 * 2. Three distinct states:
 *    - Available (Libre, clickable)
 *    - Selected (Seleccionado, active by user)
 *    - Occupied (Ocupado, disabled)
 * 3. Handles price calculations in real-time.
 */
export function useSeats(movieId, pricePerSeat = 14.50) {
  const [seats, setSeats] = useState([]);
  const [selectedSeatIds, setSelectedSeatIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load the 10 seats for the current movie from the mock API
  const loadSeats = useCallback(async () => {
    if (!movieId) return;
    try {
      setLoading(true);
      setError(null);
      const data = await api.getSeatsByMovieId(movieId);
      setSeats(data);
      // Reset current selection when movie changes
      setSelectedSeatIds([]);
    } catch (err) {
      console.error('[useSeats] Error fetching seats:', err);
      setError('No se pudieron cargar los asientos de la sala.');
    } finally {
      setLoading(false);
    }
  }, [movieId]);

  useEffect(() => {
    loadSeats();
  }, [loadSeats]);

  /**
   * Helper to check if a seat is occupied
   * @param {string} seatId e.g. 'A1'
   * @returns {boolean}
   */
  const isSeatOccupied = useCallback(
    (seatId) => {
      const seat = seats.find((s) => s.id === seatId);
      return Boolean(seat?.isOccupied);
    },
    [seats]
  );

  /**
   * Helper to check if a seat is currently selected
   * @param {string} seatId e.g. 'A1'
   * @returns {boolean}
   */
  const isSeatSelected = useCallback(
    (seatId) => {
      return selectedSeatIds.includes(seatId);
    },
    [selectedSeatIds]
  );

  /**
   * Toggle seat selection:
   * - If occupied: ignored (strictly disabled).
   * - If already selected: unselects it.
   * - If free: adds it to selected list.
   */
  const toggleSeat = useCallback(
    (seatId) => {
      if (isSeatOccupied(seatId)) {
        return; // Guard: Cannot select an occupied seat
      }

      setSelectedSeatIds((prevSelected) => {
        if (prevSelected.includes(seatId)) {
          return prevSelected.filter((id) => id !== seatId);
        } else {
          return [...prevSelected, seatId];
        }
      });
    },
    [isSeatOccupied]
  );

  /**
   * Clear all selected seats
   */
  const clearSelection = useCallback(() => {
    setSelectedSeatIds([]);
  }, []);

  // Financial calculations
  const subtotal = useMemo(() => {
    return selectedSeatIds.length * pricePerSeat;
  }, [selectedSeatIds.length, pricePerSeat]);

  // Service & booking fee ($1.50 flat fee when at least 1 seat is picked)
  const serviceFee = useMemo(() => {
    return selectedSeatIds.length > 0 ? 1.50 : 0;
  }, [selectedSeatIds.length]);

  const totalPrice = useMemo(() => {
    return subtotal + serviceFee;
  }, [subtotal, serviceFee]);

  // Separate seats into Row A and Row B for clean presentation
  const seatsByRow = useMemo(() => {
    return {
      rowA: seats.filter((s) => s.row === 'A'),
      rowB: seats.filter((s) => s.row === 'B'),
    };
  }, [seats]);

  return {
    seats,
    seatsByRow,
    selectedSeatIds,
    loading,
    error,
    toggleSeat,
    clearSelection,
    isSeatOccupied,
    isSeatSelected,
    subtotal,
    serviceFee,
    totalPrice,
    canProceed: selectedSeatIds.length > 0,
    reloadSeats: loadSeats,
  };
}
