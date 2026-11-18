/**
 * ============================================================================
 * YOURTICKET API SERVICE — REAL AWS EC2 FASTAPI BACKEND INTEGRATION
 * ============================================================================
 * 
 * Endpoints Oficials FastAPI:
 * - GET  /peliculas              -> Catàleg oficial de pel·lícules
 * - GET  /peliculas/{id}         -> Detall d'una pel·lícula
 * - POST /register               -> Body: { nickname, password }
 * - POST /login                  -> Body: { nickname, password }
 * - POST /reserves               -> Body: { pelicula_id, usuari_id, seient_numero }
 * - GET  /reserves/{usuari_id}   -> Llistat de reserves de l'usuari connectat
 */

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '');

const STORAGE_KEYS = {
  SEATS: 'yourticket_seats_v1',
  TICKETS: 'yourticket_tickets_v1',
  CANCELLED: 'yourticket_cancelled_reserves_v1',
  AUTH_TOKEN: 'yourticket_auth_token',
  AUTH_USER: 'yourticket_auth_user',
};

function getLocalItem(key, defaultValue) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch (error) {
    console.warn(`[YourTicket API] Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
}

function setLocalItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`[YourTicket API] Error writing ${key} to localStorage:`, error);
  }
}

/**
 * Mapeig bidireccional de seients entre el mapa de sala (A1..B5) i els nombres de l'API (1..10)
 */
export function seatNumberToLabel(num) {
  const n = Number(num);
  const mapping = {
    1: 'A1', 2: 'A2', 3: 'A3', 4: 'A4', 5: 'A5',
    6: 'B1', 7: 'B2', 8: 'B3', 9: 'B4', 10: 'B5',
  };
  return mapping[n] || (isNaN(n) ? String(num) : `Butaca ${n}`);
}

export function seatLabelToNumber(label) {
  if (typeof label === 'number') return label;
  const str = String(label).toUpperCase().trim();
  const mapping = {
    'A1': 1, 'A2': 2, 'A3': 3, 'A4': 4, 'A5': 5,
    'B1': 6, 'B2': 7, 'B3': 8, 'B4': 9, 'B5': 10,
  };
  if (mapping[str] !== undefined) return mapping[str];
  const parsed = parseInt(str.replace(/\D/g, ''), 10);
  return isNaN(parsed) ? 1 : Math.max(1, Math.min(10, parsed));
}

/**
 * Mapper: Normalizes backend movie properties
 */
export function mapBackendMovie(raw) {
  if (!raw) return null;

  const id = String(raw.id ?? '');
  const titol = raw.titol || raw.title || 'Pel·lícula Sense Títol';
  const sinopsi = raw.sinopsi || raw.synopsis || 'Sinopsi no disponible.';
  const duracio = Number(raw.duracio || raw.duration) || 120;
  const cartell_url = raw.cartell_url || raw.posterUrl || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80';

  let genere = raw.genere || raw.genre || 'Cinema';
  let genresArray = ['General'];
  if (Array.isArray(genere)) {
    genresArray = genere;
    genere = genere.join(', ');
  } else if (typeof genere === 'string' && genere.trim()) {
    genresArray = genere.includes(',')
      ? genere.split(',').map((g) => g.trim())
      : [genere.trim()];
  }

  return {
    id,
    titol,
    sinopsi,
    duracio,
    genere,
    cartell_url,

    title: titol,
    synopsis: sinopsi,
    duration: duracio,
    genres: genresArray,
    posterUrl: cartell_url,
    backdropUrl: raw.backdrop_url || raw.backdropUrl || cartell_url,
    director: raw.director || 'Direcció Oficial',
    rating: Number(raw.puntuacio || raw.rating) || 4.8,
    voteCount: raw.voteCount || 920,
    hall: raw.sala || raw.hall || 'Sala 1 • Dolby Cinema VIP',
    pricePerSeat: Number(raw.preu || raw.pricePerSeat) || 14.50,
    showtimes: raw.horaris || raw.showtimes || ['18:00', '20:30', '22:45'],
    ageRating: raw.ageRating || '+16',
    audio: raw.audio || 'Dolby Atmos 7.1.4 — V.O.S.E.',
    tagline: raw.tagline || 'Projecció exclusiva en Sala Boutique.',
    comments: raw.comentaris || raw.comments || [],
  };
}

/**
 * Generate 10 seats for any movie (Strict 10-seats rule)
 */
const generateInitialSeats = (movieId) => {
  return [
    { id: 'A1', row: 'A', number: 1, label: 'A1', isOccupied: false, type: 'VIP Armchair' },
    { id: 'A2', row: 'A', number: 2, label: 'A2', isOccupied: false, type: 'VIP Armchair' },
    { id: 'A3', row: 'A', number: 3, label: 'A3', isOccupied: false, type: 'VIP Armchair (Center)' },
    { id: 'A4', row: 'A', number: 4, label: 'A4', isOccupied: false, type: 'VIP Armchair (Center)' },
    { id: 'A5', row: 'A', number: 5, label: 'A5', isOccupied: false, type: 'VIP Armchair' },
    
    { id: 'B1', row: 'B', number: 1, label: 'B1', isOccupied: false, type: 'VIP Suite Lounger' },
    { id: 'B2', row: 'B', number: 2, label: 'B2', isOccupied: false, type: 'VIP Suite Lounger' },
    { id: 'B3', row: 'B', number: 3, label: 'B3', isOccupied: false, type: 'VIP Suite Lounger (Prime)' },
    { id: 'B4', row: 'B', number: 4, label: 'B4', isOccupied: false, type: 'VIP Suite Lounger (Prime)' },
    { id: 'B5', row: 'B', number: 5, label: 'B5', isOccupied: false, type: 'VIP Suite Lounger' },
  ];
};

/**
 * Extreu missatges d'error llegibles de la resposta FastAPI
 */
function extractErrorDetail(responseData, status, statusText) {
  if (responseData?.detail) {
    if (typeof responseData.detail === 'string') {
      return responseData.detail;
    }
    if (Array.isArray(responseData.detail)) {
      return responseData.detail.map((err) => err.msg || JSON.stringify(err)).join(', ');
    }
    return JSON.stringify(responseData.detail);
  }
  if (responseData?.message) return responseData.message;
  if (status === 401) return 'Nickname o contrasenya incorrectes.';
  if (status === 422) return 'Format de dades no vàlid per al servidor (422).';
  return `Error del servidor (${status}): ${statusText || 'Petició fallida'}`;
}

export const api = {
  /**
   * Fetch all movies from real AWS EC2 API
   * Endpoint: GET ${VITE_API_BASE_URL}/peliculas
   */
  async getMovies() {
    const endpoint = `${API_BASE_URL}/peliculas`;

    try {
      const response = await fetch(endpoint, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`Error en el servidor (${response.status}): ${response.statusText}`);
      }

      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error('El backend no retornó una lista de películas válida.');
      }

      return data.map(mapBackendMovie);
    } catch (error) {
      console.error(`[YourTicket API] Error conectando a ${endpoint}:`, error);
      throw error;
    }
  },

  /**
   * Fetch a single movie by ID
   */
  async getMovieById(movieId) {
    try {
      const directEndpoint = `${API_BASE_URL}/peliculas/${movieId}`;
      const response = await fetch(directEndpoint, {
        headers: { 'Accept': 'application/json' },
      });

      if (response.ok) {
        const item = await response.json();
        return mapBackendMovie(item);
      }
    } catch {
      // Fall through to all movies
    }

    const allMovies = await this.getMovies();
    const movie = allMovies.find((m) => String(m.id) === String(movieId));
    if (!movie) {
      throw new Error(`Película con id '${movieId}' no encontrada en el catálogo.`);
    }
    return movie;
  },

  /**
   * ============================================================================
   * 1. AUTHENTICATION: LOGIN & REGISTER
   * ============================================================================
   */

  /**
   * POST /login
   * Cos JSON exacte: { nickname, password }
   * 
   * STRICT BEHAVIOR:
   * NO crea comptes automàticament.
   * Si l'usuari no existeix o la contrasenya és incorrecta, captura 'detail' (401)
   * i bloqueja l'accés llançant l'error.
   */
  async login({ nickname, password }) {
    const trimmedNick = (nickname || '').trim();
    if (!trimmedNick || !password) {
      throw new Error('Cal introduir tant el nickname com la contrasenya.');
    }

    const endpoint = `${API_BASE_URL}/login`;

    let response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          nickname: trimmedNick,
          password: password,
        }),
      });
    } catch (netErr) {
      console.error(`[YourTicket Auth] Error de xarxa en connectar a ${endpoint}:`, netErr);
      throw new Error(`No s'ha pogut establir connexió amb el servidor (${API_BASE_URL}). Assegura't que l'API estigui activa.`);
    }

    const responseData = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMessage = extractErrorDetail(responseData, response.status, response.statusText);
      // BLOQUEIG STRICTE: Llença l'error de forma transparent sense cap creació d'usuari
      throw new Error(errorMessage);
    }

    // Extracció d'id i nickname retornats pel backend de FastAPI
    const userId = responseData?.id ?? responseData?.usuari_id ?? responseData?.user?.id ?? responseData?.usuari?.id;
    if (userId === undefined || userId === null) {
      throw new Error("Resposta de login invàlida: el servidor no ha retornat l'ID de l'usuari.");
    }

    const userNickname = responseData?.nickname ?? responseData?.user?.nickname ?? trimmedNick;
    const token = responseData?.token || responseData?.access_token || `session-${userId}-${Date.now()}`;

    const user = {
      id: userId,
      nickname: userNickname,
      ...responseData,
    };

    return { user, token };
  },

  /**
   * POST /register
   * Cos JSON exacte: { nickname, password }
   */
  async register({ nickname, password }) {
    const trimmedNick = (nickname || '').trim();
    if (!trimmedNick || !password) {
      throw new Error('Cal introduir tant el nickname com la contrasenya.');
    }

    const endpoint = `${API_BASE_URL}/register`;

    let response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          nickname: trimmedNick,
          password: password,
        }),
      });
    } catch (netErr) {
      console.error(`[YourTicket Auth] Error de xarxa en connectar a ${endpoint}:`, netErr);
      throw new Error(`No s'ha pogut establir connexió amb el servidor (${API_BASE_URL}).`);
    }

    const responseData = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMessage = extractErrorDetail(responseData, response.status, response.statusText);
      throw new Error(errorMessage);
    }

    const userId = responseData?.id ?? responseData?.usuari_id ?? responseData?.user?.id ?? responseData?.usuari?.id;
    const userNickname = responseData?.nickname ?? trimmedNick;
    const token = responseData?.token || responseData?.access_token || null;

    return {
      success: true,
      user: {
        id: userId,
        nickname: userNickname,
        ...responseData,
      },
      token,
      message: responseData?.message || 'Compte registrat correctament.',
    };
  },

  /**
   * ============================================================================
   * 2. RESERVES: POST /reserves i GET /reserves/{usuari_id}
   * ============================================================================
   */

  /**
   * GET /reserves/{usuari_id}
   * Obté el llistat oficial de reserves exclusivament de l'usuari connectat
   */
  async getUserTickets(usuariId, userNickname) {
    if (!usuariId) {
      return [];
    }

    const endpoint = `${API_BASE_URL}/reserves/${usuariId}`;
    let backendReservations = null;
    let backendRespondedOk = false;

    try {
      const response = await fetch(endpoint, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
      });

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          backendReservations = data;
          backendRespondedOk = true;
        }
      }
    } catch (err) {
      console.warn(`[YourTicket API] Avís: Error al consultar ${endpoint}:`, err);
    }

    // Filtrem estrictament els tiquets locals per aquest usuari_id
    const localTickets = getLocalItem(STORAGE_KEYS.TICKETS, []).filter(
      (t) => t.usuari_id !== undefined && t.usuari_id !== null && String(t.usuari_id) === String(usuariId)
    );

    if (backendRespondedOk) {
      const cancelledIds = new Set(getLocalItem(STORAGE_KEYS.CANCELLED, []).map(String));
      const activeBackendReservations = backendReservations.filter(
        (r) => !cancelledIds.has(String(r.id))
      );

      if (activeBackendReservations.length === 0) {
        return [];
      }

      // Descarreguem la llista de pel·lícules per omplir títol, cartell i detalls visuals
      const moviesMap = new Map();
      try {
        const movies = await this.getMovies();
        movies.forEach((m) => moviesMap.set(String(m.id), m));
      } catch {
        // Ignorar si el catàleg falla
      }

      return activeBackendReservations.map((reserva) => {
        const movieIdStr = String(reserva.pelicula_id ?? '1');
        const movie = moviesMap.get(movieIdStr);
        const seatLabel = seatNumberToLabel(reserva.seient_numero);
        const ticketId = `YT-${reserva.id}`;

        const matchedLocal = localTickets.find(
          (t) =>
            (t.reserva_ids && t.reserva_ids.includes(reserva.id)) ||
            (String(t.movieId) === movieIdStr && t.seats?.includes(seatLabel))
        );

        const rawEstat = String(reserva.estat || '').toLowerCase();
        const isBackendReady = Boolean(reserva.ruta_entrada_s3) || rawEstat === 'disponible' || rawEstat === 'completada' || rawEstat === 'generada';
        const status = isBackendReady
          ? 'AVAILABLE'
          : (matchedLocal?.status || (rawEstat === 'processant' ? 'PROCESSING' : 'AVAILABLE'));

        const createdDate = reserva.creada_a || reserva.created_at || matchedLocal?.purchasedAt || new Date().toISOString();

        return {
          id: matchedLocal?.id || ticketId,
          reserva_id: reserva.id,
          usuari_id: usuariId,
          movieId: movieIdStr,
          movieTitle: movie?.title || reserva.pelicula_titol || `Pel·lícula #${movieIdStr}`,
          posterUrl: movie?.posterUrl || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80',
          backdropUrl: movie?.backdropUrl || movie?.posterUrl,
          hall: movie?.hall || 'Sala VIP Premiere',
          showtime: movie?.showtimes?.[0] || '20:30',
          showDate: createdDate.split('T')[0],
          seats: [seatLabel],
          totalAmount: movie?.pricePerSeat || 14.50,
          purchasedAt: createdDate,
          status,
          ruta_entrada_s3: reserva.ruta_entrada_s3 || null,
          qrCodeSeed: `${ticketId}-${movieIdStr}-${seatLabel}`,
          customerName: userNickname || 'Usuari VIP',
          processingSecondsRemaining: status === 'PROCESSING' ? (matchedLocal?.processingSecondsRemaining ?? 7) : 0,
        };
      });
    }

    // Només en cas que el backend no estigui disponible, retornem els tiquets locals propis d'aquest usuariId
    return localTickets;
  },

  /**
   * POST /reserves
   * Cos JSON exacte: { pelicula_id, usuari_id, seient_numero }
   * 
   * Envia la petició oficial al backend de FastAPI i marca la butaca com ocupada per a tots els usuaris.
   */
  async createTicketReservation({ movieId, usuariId, movieTitle, posterUrl, backdropUrl, hall, showtime, showDate, selectedSeatIds, pricePerSeat, customerName }) {
    if (!usuariId) {
      throw new Error('Cal iniciar sessió per poder fer una reserva.');
    }

    const endpoint = `${API_BASE_URL}/reserves`;

    // 1. Per cada seient triat (ex: 'A1', 'A2'), enviem POST /reserves amb seient_numero (1-10)
    const createdReservaIds = [];
    for (const seatId of selectedSeatIds) {
      const seientNumero = seatLabelToNumber(seatId);
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          pelicula_id: Number(movieId),
          usuari_id: Number(usuariId),
          seient_numero: Number(seientNumero),
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        // Si el seient ja està ocupat al backend, actualitzem el mapa local perquè reflecteixi que està ocupat
        if (response.status === 400) {
          const seatsDatabase = getLocalItem(STORAGE_KEYS.SEATS, {});
          if (seatsDatabase[movieId]) {
            seatsDatabase[movieId] = seatsDatabase[movieId].map((s) =>
              s.id === seatId ? { ...s, isOccupied: true } : s
            );
            setLocalItem(STORAGE_KEYS.SEATS, seatsDatabase);
          }
        }
        const errorDetail = extractErrorDetail(data, response.status, response.statusText);
        throw new Error(errorDetail);
      }

      if (data?.reserva_id) {
        createdReservaIds.push(data.reserva_id);
      }
    }

    // 2. Actualitzem el mapa de seients compartit (aquestes butaques queden ocupades per a tots els usuaris)
    const seatsDatabase = getLocalItem(STORAGE_KEYS.SEATS, {});
    if (!seatsDatabase[movieId]) {
      seatsDatabase[movieId] = generateInitialSeats(movieId);
    }
    seatsDatabase[movieId] = seatsDatabase[movieId].map((seat) => {
      if (selectedSeatIds.includes(seat.id)) {
        return { ...seat, isOccupied: true };
      }
      return seat;
    });
    setLocalItem(STORAGE_KEYS.SEATS, seatsDatabase);

    // 3. Creem el tiquet associat exclusivament a aquest usuariId
    const ticketId = createdReservaIds.length === 1
      ? `YT-${createdReservaIds[0]}`
      : `YT-${Math.floor(10000 + Math.random() * 90000)}`;
    const totalAmount = selectedSeatIds.length * pricePerSeat;

    const newTicket = {
      id: ticketId,
      reserva_ids: createdReservaIds,
      usuari_id: usuariId,
      movieId: String(movieId),
      movieTitle,
      posterUrl,
      backdropUrl,
      hall: hall || 'Sala VIP Premiere',
      showtime: showtime || '20:30',
      showDate: showDate || new Date().toISOString().split('T')[0],
      seats: selectedSeatIds,
      totalAmount,
      purchasedAt: new Date().toISOString(),
      status: 'PROCESSING',
      qrCodeSeed: `${ticketId}-${movieId}-${selectedSeatIds.join('')}`,
      customerName: customerName || 'Usuari VIP',
      processingSecondsRemaining: 7,
    };

    // 4. Guardem a localStorage associat al seu usuari_id
    const existingTickets = getLocalItem(STORAGE_KEYS.TICKETS, []);
    setLocalItem(STORAGE_KEYS.TICKETS, [newTicket, ...existingTickets]);

    return newTicket;
  },

  /**
   * Actualitza l'estat del tiquet (PROCESSING -> AVAILABLE)
   */
  async updateTicketStatus(ticketId, newStatus) {
    const tickets = getLocalItem(STORAGE_KEYS.TICKETS, []);
    const updated = tickets.map((t) => (t.id === ticketId ? { ...t, status: newStatus } : t));
    setLocalItem(STORAGE_KEYS.TICKETS, updated);
    return updated.find((t) => t.id === ticketId);
  },

  /**
   * Cancel·la una reserva d'entrada i allibera les butaques associades
   */
  async cancelTicketReservation(ticket) {
    if (!ticket) return false;

    const reservaIds = [];
    if (ticket.reserva_id) reservaIds.push(ticket.reserva_id);
    if (Array.isArray(ticket.reserva_ids)) {
      ticket.reserva_ids.forEach((rid) => {
        if (!reservaIds.includes(rid)) reservaIds.push(rid);
      });
    }

    // 1. Intentem cancel·lar al backend (DELETE /reserves/{id})
    for (const rid of reservaIds) {
      try {
        await fetch(`${API_BASE_URL}/reserves/${rid}`, {
          method: 'DELETE',
          headers: { 'Accept': 'application/json' },
        });
      } catch (err) {
        console.warn(`[YourTicket API] Avís en cancel·lar reserva #${rid}:`, err);
      }
    }

    // 2. Registrem l'ID com a cancel·lat localment per coherència si el backend no té DELETE
    if (reservaIds.length > 0) {
      const cancelled = getLocalItem(STORAGE_KEYS.CANCELLED, []);
      const updatedCancelled = Array.from(new Set([...cancelled, ...reservaIds.map(String)]));
      setLocalItem(STORAGE_KEYS.CANCELLED, updatedCancelled);
    }

    // 3. Alliberem les butaques associades al mapa de seients de la pel·lícula
    if (ticket.movieId && Array.isArray(ticket.seats) && ticket.seats.length > 0) {
      const seatsDatabase = getLocalItem(STORAGE_KEYS.SEATS, {});
      if (seatsDatabase[ticket.movieId]) {
        seatsDatabase[ticket.movieId] = seatsDatabase[ticket.movieId].map((seat) => {
          if (ticket.seats.includes(seat.id)) {
            return { ...seat, isOccupied: false };
          }
          return seat;
        });
        setLocalItem(STORAGE_KEYS.SEATS, seatsDatabase);
      }
    }

    // 4. Eliminem el tiquet de la llista local de tiquets
    const existingTickets = getLocalItem(STORAGE_KEYS.TICKETS, []);
    const remainingTickets = existingTickets.filter((t) => t.id !== ticket.id);
    setLocalItem(STORAGE_KEYS.TICKETS, remainingTickets);

    return true;
  },

  /**
   * Fetch 10 seats for a specific movie
   */
  async getSeatsByMovieId(movieId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const seatsDatabase = getLocalItem(STORAGE_KEYS.SEATS, {});
        if (!seatsDatabase[movieId]) {
          seatsDatabase[movieId] = generateInitialSeats(movieId);
          setLocalItem(STORAGE_KEYS.SEATS, seatsDatabase);
        }
        resolve(seatsDatabase[movieId]);
      }, 100);
    });
  },

  /**
   * ============================================================================
   * 3. PERFIL D'USUARI (FOTO A AWS S3) I RESSENYES
   * ============================================================================
   */

  /**
   * POST /usuaris/{usuari_id}/foto-perfil
   * Puja un fitxer d'imatge binari (FormData 'file') a AWS S3 i retorna foto_perfil_url
   */
  async uploadProfilePhoto(usuariId, file) {
    if (!usuariId) {
      throw new Error('Cal iniciar sessió per actualitzar la foto de perfil.');
    }
    if (!file) {
      throw new Error('Cal seleccionar una imatge vàlida.');
    }

    const endpoint = `${API_BASE_URL}/usuaris/${usuariId}/foto-perfil`;
    const formData = new FormData();
    formData.append('file', file);

    let response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
        },
        body: formData,
      });
    } catch (netErr) {
      console.error(`[YourTicket API] Error de xarxa pujant foto de perfil a ${endpoint}:`, netErr);
      throw new Error(`No s'ha pogut connectar amb el servidor (${API_BASE_URL}) per pujar la imatge.`);
    }

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const errorDetail = extractErrorDetail(data, response.status, response.statusText);
      throw new Error(errorDetail);
    }

    return {
      missatge: data?.missatge || 'Foto de perfil actualitzada amb èxit',
      foto_perfil_url: data?.foto_perfil_url || data?.url || null,
    };
  },

  /**
   * GET /peliculas/{pelicula_id}/resenes
   * Retorna el llistat de ressenyes associades a una pel·lícula
   */
  async getMovieReviews(peliculaId) {
    if (!peliculaId) return [];

    const endpoint = `${API_BASE_URL}/peliculas/${peliculaId}/resenes`;

    try {
      const response = await fetch(endpoint, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
      });

      if (!response.ok) {
        return [];
      }

      const data = await response.json();
      if (!Array.isArray(data)) return [];

      return data
        .map((r) => ({
          id: String(r.id),
          pelicula_id: r.pelicula_id,
          usuari_id: r.usuari_id,
          author: r.nickname || r.usuari_nickname || r.autor || (r.usuari_id ? `Membre #${r.usuari_id}` : 'Espectador VIP'),
          avatar: r.foto_perfil_url || r.foto_perfil || r.avatar || null,
          rating: Number(r.calificacion) || 5,
          content: r.texto || '',
          imageUrl: r.imagen_url || r.imagen || r.image_url || r.url || null,
          date: r.creada_a || r.created_at || new Date().toISOString(),
        }))
        .sort((a, b) => new Date(b.date) - new Date(a.date));
    } catch (err) {
      console.warn(`[YourTicket API] Error carregant ressenyes des de ${endpoint}:`, err);
      return [];
    }
  },

  /**
   * POST /resenes
   * Publica una nova ressenya o comentari amb imatge opcional a AWS S3 (multipart/form-data)
   */
  async createReview({ peliculaId, usuariId, calificacion, texto, file, authorName, authorAvatar }) {
    if (!usuariId) {
      throw new Error('Cal iniciar sessió per publicar una ressenya.');
    }
    if (!texto || !texto.trim()) {
      throw new Error('El text de la ressenya no pot estar buit.');
    }

    const endpoint = `${API_BASE_URL}/resenes`;
    const formData = new FormData();
    formData.append('pelicula_id', String(Number(peliculaId)));
    formData.append('usuari_id', String(Number(usuariId)));
    formData.append('calificacion', String(Number(calificacion)));
    formData.append('texto', texto.trim());

    if (file) {
      formData.append('file', file);
    }

    let response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
        },
        body: formData,
      });
    } catch (netErr) {
      console.error(`[YourTicket API] Error de xarxa publicant ressenya a ${endpoint}:`, netErr);
      throw new Error(`No s'ha pogut connectar amb el servidor (${API_BASE_URL}) per publicar la ressenya.`);
    }

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const errorDetail = extractErrorDetail(data, response.status, response.statusText);
      throw new Error(errorDetail);
    }

    return {
      id: String(data?.resena_id || `resena-${Date.now()}`),
      pelicula_id: Number(peliculaId),
      usuari_id: Number(usuariId),
      author: authorName || `Membre #${usuariId}`,
      avatar: authorAvatar || null,
      rating: Number(calificacion),
      date: new Date().toISOString(),
      content: texto.trim(),
      imageUrl: data?.imagen_url || null,
      missatge: data?.missatge || 'Ressenya publicada amb èxit',
    };
  },
};
