import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';
import confetti from 'canvas-confetti';

const TicketContext = createContext(null);

/**
 * TicketProvider
 * Gestiona les reserves de l'usuari connectat mitjançant GET /reserves/{usuari_id}
 */
export function TicketProvider({ children }) {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicketForPdf, setSelectedTicketForPdf] = useState(null);

  const activeTimers = useRef(new Map());

  // Carrega les reserves per a l'usuari connectat mitjançant GET /reserves/{usuari_id}
  const loadTickets = useCallback(async () => {
    if (!user || !user.id) {
      setTickets([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await api.getUserTickets(user.id, user.nickname);
      setTickets(data);
    } catch (err) {
      console.error('[TicketContext] Error carregant reserves:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    // Netegem qualsevol temporitzador actiu de l'usuari anterior en canviar de sessió
    activeTimers.current.forEach((intervalId) => clearInterval(intervalId));
    activeTimers.current.clear();
    loadTickets();
  }, [loadTickets]);

  /**
   * Simulació del cicle de vida de generació del PDF (7 segons)
   */
  const startProcessingSimulation = useCallback((ticketId) => {
    if (activeTimers.current.has(ticketId)) return;

    const DURATION_SECONDS = 7;
    let secondsLeft = DURATION_SECONDS;

    const interval = setInterval(async () => {
      secondsLeft -= 1;

      if (secondsLeft <= 0) {
        clearInterval(interval);
        activeTimers.current.delete(ticketId);

        await api.updateTicketStatus(ticketId, 'AVAILABLE');

        setTickets((prev) =>
          prev.map((t) =>
            t.id === ticketId
              ? { ...t, status: 'AVAILABLE', processingSecondsRemaining: 0 }
              : t
          )
        );

        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#F5A623', '#00F2FE', '#7928CA', '#ffffff'],
          });
        } catch {
          // Canvas not ready
        }
      } else {
        setTickets((prev) =>
          prev.map((t) =>
            t.id === ticketId
              ? { ...t, processingSecondsRemaining: secondsLeft }
              : t
          )
        );
      }
    }, 1000);

    activeTimers.current.set(ticketId, interval);
  }, []);

  // Monitoritza tiquets en estat PROCESSING
  useEffect(() => {
    tickets.forEach((ticket) => {
      if (ticket.status === 'PROCESSING' && !activeTimers.current.has(ticket.id)) {
        startProcessingSimulation(ticket.id);
      }
    });

    return () => {
      activeTimers.current.forEach((intervalId) => clearInterval(intervalId));
    };
  }, [tickets, startProcessingSimulation]);

  /**
   * Crear una nova reserva mitjançant POST /reserves
   */
  const handleTicketPurchase = async (reservationData) => {
    const finalData = {
      ...reservationData,
      usuariId: user?.id,
      customerName: reservationData.customerName || user?.nickname || 'Usuari VIP',
    };

    const newTicket = await api.createTicketReservation(finalData);
    setTickets((prev) => [newTicket, ...prev]);

    startProcessingSimulation(newTicket.id);
    return newTicket;
  };

  /**
   * Cancel·la una reserva d'entrada i allibera les seves butaques
   */
  const cancelTicket = async (ticket) => {
    if (!ticket) return;

    // Si tenia un temporitzador en marxa, el netegem
    if (activeTimers.current.has(ticket.id)) {
      clearInterval(activeTimers.current.get(ticket.id));
      activeTimers.current.delete(ticket.id);
    }

    await api.cancelTicketReservation(ticket);
    setTickets((prev) => prev.filter((t) => t.id !== ticket.id));
  };

  const processingCount = tickets.filter((t) => t.status === 'PROCESSING').length;

  return (
    <TicketContext.Provider
      value={{
        tickets,
        loading,
        processingCount,
        handleTicketPurchase,
        cancelTicket,
        refreshTickets: loadTickets,
        selectedTicketForPdf,
        setSelectedTicketForPdf,
      }}
    >
      {children}
    </TicketContext.Provider>
  );
}

export function useTickets() {
  const context = useContext(TicketContext);
  if (!context) {
    throw new Error('useTickets must be used within a TicketProvider');
  }
  return context;
}
