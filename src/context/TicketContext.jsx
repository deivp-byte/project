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

  // Carrega les reserves per a l'usuari connectat mitjançant GET /reserves/{usuari_id}
  const loadTickets = useCallback(async (silent = false) => {
    if (!user || !user.id) {
      setTickets([]);
      if (!silent) setLoading(false);
      return;
    }

    try {
      if (!silent) setLoading(true);
      const data = await api.getUserTickets(user.id, user.nickname);

      setTickets((prev) => {
        const wasProcessingMap = new Map(prev.map((t) => [t.id, t.status]));
        let becameAvailable = false;

        const merged = data.map((item) => {
          const prevStatus = wasProcessingMap.get(item.id);
          if (prevStatus === 'PROCESSING' && item.status === 'AVAILABLE') {
            becameAvailable = true;
          }
          return item;
        });

        if (becameAvailable) {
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
        }

        return merged;
      });
    } catch (err) {
      console.error('[TicketContext] Error carregant reserves:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  // Polling actiu: mentre hi hagi entrades en estat PROCESSING, consulta l'API cada 3s fins que el backend les posi disponibles
  useEffect(() => {
    const hasProcessing = tickets.some((t) => t.status === 'PROCESSING');
    if (!hasProcessing || !user?.id) return;

    const intervalId = setInterval(() => {
      loadTickets(true);
    }, 3000);

    return () => clearInterval(intervalId);
  }, [tickets, user, loadTickets]);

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

    // Consultem ràpidament el backend per tenir la informació actualitzada
    setTimeout(() => {
      loadTickets(true);
    }, 1500);

    return newTicket;
  };

  /**
   * Cancel·la una reserva d'entrada i allibera les seves butaques
   */
  const cancelTicket = async (ticket) => {
    if (!ticket) return;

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
