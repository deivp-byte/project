import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Ticket, AlertCircle, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { useSeats } from '../hooks/useSeats';
import { useTickets } from '../context/TicketContext';
import { useAuth } from '../context/AuthContext';
import { SeatMap } from '../components/seats/SeatMap';
import { ReservationSummary } from '../components/seats/ReservationSummary';

/**
 * SeatSelectionPage Component
 * 
 * STRICT LOGIC:
 * Interactive 2D Seat Map with EXACTLY 10 seats per movie.
 * Handles the selection flow and routes to the user inbox with an initial 'PROCESSING' state.
 */
export function SeatSelectionPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [loadingMovie, setLoadingMovie] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [purchaseError, setPurchaseError] = useState(null);

  const { handleTicketPurchase } = useTickets();
  const { user } = useAuth();

  useEffect(() => {
    async function loadMovie() {
      try {
        setLoadingMovie(true);
        const data = await api.getMovieById(id);
        setMovie(data);
      } catch (err) {
        console.error('[SeatSelectionPage] Error loading movie:', err);
      } finally {
        setLoadingMovie(false);
      }
    }
    loadMovie();
  }, [id]);

  const {
    seatsByRow,
    selectedSeatIds,
    loading: loadingSeats,
    toggleSeat,
    clearSelection,
    isSeatSelected,
    subtotal,
    serviceFee,
    totalPrice,
    canProceed,
  } = useSeats(id, movie?.pricePerSeat || 14.50);

  const handleConfirmReservation = async ({ customerName }) => {
    if (!canProceed || isSubmitting) return;

    try {
      setIsSubmitting(true);
      setPurchaseError(null);

      await handleTicketPurchase({
        movieId: movie.id,
        usuariId: user?.id,
        movieTitle: movie.title,
        posterUrl: movie.posterUrl,
        backdropUrl: movie.backdropUrl,
        hall: movie.hall,
        showtime: movie.showtimes?.[0] || '20:30',
        selectedSeatIds,
        pricePerSeat: movie.pricePerSeat,
        customerName: customerName || user?.nickname || 'Usuari VIP',
      });

      navigate('/tickets');
    } catch (err) {
      console.error('[SeatSelectionPage] Error creating reservation:', err);
      setPurchaseError(err?.message || 'Error al procesar la reserva. Por favor intenta nuevamente.');
      setIsSubmitting(false);
    }
  };

  if (loadingMovie || loadingSeats) {
    return (
      <div className="min-h-screen pt-32 flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-amber-400 border-t-transparent animate-spin" />
        <p className="text-sm font-mono text-paper-muted dark:text-slate-400">
          Preparando sala privada de 10 butacas...
        </p>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen pt-36 px-4 text-center max-w-md mx-auto space-y-4">
        <h2 className="font-display text-xl font-bold text-paper-text dark:text-white">Película no encontrada</h2>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 text-black font-extrabold text-xs shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a la Cartelera</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto transition-colors duration-300">
      
      {/* Back button */}
      <div className="mb-6">
        <Link
          to={`/movie/${movie.id}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-paper-muted dark:text-slate-400 hover:text-black dark:hover:text-white transition-colors px-3.5 py-2 rounded-full bg-white dark:bg-white/5 border border-black/10 dark:border-white/10 shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver al Detalle de la Película</span>
        </Link>
      </div>

      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs uppercase font-mono tracking-widest text-amber-600 dark:text-amber-400 font-bold">
            Selección Interactiva • Aforo 10 Butacas
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-paper-text dark:text-white tracking-tight mt-1">
            {movie.title}
          </h1>
          <p className="text-xs text-paper-muted dark:text-slate-400 mt-1 font-mono">
            {movie.hall} • Proyección privada exclusiva
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-paper-text dark:text-slate-300 bg-white dark:bg-white/5 px-4 py-2 rounded-2xl border border-black/10 dark:border-white/10 shadow-sm">
          <Ticket className="w-4 h-4 text-amber-500" />
          <span>Sesión Programada: <strong className="text-paper-text dark:text-white">{movie.showtimes?.[0] || '20:30'}</strong></span>
        </div>
      </div>

      {/* Error alert */}
      {purchaseError && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
          <span>{purchaseError}</span>
        </div>
      )}

      {/* 2D Interactive Seating Map and Billing Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: 10 Seats Map */}
        <div className="lg:col-span-7">
          <SeatMap
            seatsByRow={seatsByRow}
            isSeatSelected={isSeatSelected}
            onToggleSeat={toggleSeat}
          />
        </div>

        {/* Right Column: Billing Summary & CTA */}
        <div className="lg:col-span-5">
          <ReservationSummary
            movie={movie}
            selectedSeatIds={selectedSeatIds}
            pricePerSeat={movie.pricePerSeat}
            subtotal={subtotal}
            serviceFee={serviceFee}
            totalPrice={totalPrice}
            canProceed={canProceed}
            onClearSelection={clearSelection}
            onConfirmPurchase={handleConfirmReservation}
            isSubmitting={isSubmitting}
          />
        </div>

      </div>

    </div>
  );
}
