import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { TicketProvider } from './context/TicketContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { HomePage } from './pages/HomePage';
import { MovieDetailPage } from './pages/MovieDetailPage';
import { SeatSelectionPage } from './pages/SeatSelectionPage';
import { TicketsInboxPage } from './pages/TicketsInboxPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { NotFoundPage } from './pages/NotFoundPage';

/**
 * ScrollToTop helper: scrolls viewport to top when route changes
 */
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return null;
}

export default function App() {
  // Capa global de recollida d'errors no controlats a promeses (evita pantalla blanca)
  useEffect(() => {
    const handleUnhandledRejection = (event) => {
      console.warn('[YourTicket ErrorGuard] Error de xarxa o promesa interceptat:', event.reason);
      event.preventDefault();
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    return () => window.removeEventListener('unhandledrejection', handleUnhandledRejection);
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <TicketProvider>
            <div className="min-h-screen bg-paper text-paper-text dark:bg-cinema dark:text-cinema-text flex flex-col font-sans transition-colors duration-300">
              <ScrollToTop />
              
              {/* Floating navigation bar with Dark/Light mode toggle & Auth controls */}
              <Navbar />

              {/* Main Content View with Routing & Error Boundary */}
              <main className="flex-1">
                <ErrorBoundary>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/movie/:id" element={<MovieDetailPage />} />
                    
                    {/* Protected Seat Reservation Route */}
                    <Route
                      path="/movie/:id/seats"
                      element={
                        <ProtectedRoute
                          title="Reserva de Butaques VIP"
                          fallbackMessage="Per seleccionar i reservar les teves butaques a la sala privada, cal iniciar sessió amb el teu nickname."
                        >
                          <SeatSelectionPage />
                        </ProtectedRoute>
                      }
                    />
                    
                    {/* Protected Mis Entradas / Tickets Routes */}
                    <Route
                      path="/tickets"
                      element={
                        <ProtectedRoute
                          title="Mis Entradas"
                          fallbackMessage="Per consultar les teves reserves actives o en procés, cal iniciar sessió amb el teu nickname."
                        >
                          <TicketsInboxPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/mis-entradas"
                      element={
                        <ProtectedRoute
                          title="Mis Entradas"
                          fallbackMessage="Per consultar les teves reserves actives o en procés, cal iniciar sessió amb el teu nickname."
                        >
                          <TicketsInboxPage />
                        </ProtectedRoute>
                      }
                    />

                    {/* Authentication Routes (Nickname & Contrasenya) */}
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />

                    {/* 404 Fallback */}
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </ErrorBoundary>
              </main>

              {/* Cinema Boutique Footer */}
              <Footer />
            </div>
          </TicketProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
