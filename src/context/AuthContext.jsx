import React, { createContext, useContext, useState, useCallback } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

const STORAGE_KEYS = {
  TOKEN: 'yourticket_auth_token',
  USER: 'yourticket_auth_user',
};

export function AuthProvider({ children }) {
  // Inicialment en obrir la web (nova sessió) entrem en mode invitat (null).
  // Utilitzem sessionStorage per mantenir la sessió només mentre l'usuari ha iniciat sessió activament.
  const [user, setUser] = useState(() => {
    try {
      // Netegem possibles sessions antigues de localStorage perquè no s'autologegin en obrir
      localStorage.removeItem(STORAGE_KEYS.USER);
      localStorage.removeItem(STORAGE_KEYS.TOKEN);

      const savedUser = sessionStorage.getItem(STORAGE_KEYS.USER);
      if (!savedUser) return null;
      const parsed = JSON.parse(savedUser);
      if (parsed && parsed.id !== undefined && parsed.id !== null && parsed.nickname) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEYS.TOKEN) || null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  const clearError = useCallback(() => setAuthError(null), []);

  /**
   * Guarda o elimina la sessió a sessionStorage
   */
  const saveSession = useCallback((authToken, authUser) => {
    setToken(authToken);
    setUser(authUser);
    try {
      if (authToken) {
        sessionStorage.setItem(STORAGE_KEYS.TOKEN, authToken);
      } else {
        sessionStorage.removeItem(STORAGE_KEYS.TOKEN);
      }

      if (authUser) {
        sessionStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(authUser));
      } else {
        sessionStorage.removeItem(STORAGE_KEYS.USER);
      }
    } catch (e) {
      console.warn('[AuthContext] Error guardant l\'estat de sessió:', e);
    }
  }, []);

  /**
   * POST /login
   * Cos JSON: { nickname, password }
   * 
   * STRICT: Si les credencials són incorrectes o l'usuari no existeix,
   * bloqueja l'accés, guarda null i llança l'error amb el missatge 'detail'.
   */
  const login = useCallback(async ({ nickname, password }) => {
    setLoading(true);
    setAuthError(null);
    try {
      const result = await api.login({ nickname, password });
      
      // Desa id i nickname de l'usuari autenticat
      saveSession(result.token, result.user);
      return result;
    } catch (err) {
      const errorMessage = err?.message || 'Error en iniciar la sessió';
      setAuthError(errorMessage);
      // Neteja qualsevol credencial prèvia per seguretat
      saveSession(null, null);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [saveSession]);

  /**
   * POST /register
   * Cos JSON: { nickname, password }
   */
  const register = useCallback(async ({ nickname, password }) => {
    setLoading(true);
    setAuthError(null);
    try {
      const result = await api.register({ nickname, password });
      return result;
    } catch (err) {
      const errorMessage = err?.message || 'Error en registrar el compte';
      setAuthError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Actualitza la foto de perfil de l'usuari a AWS S3 (POST /usuaris/{usuari_id}/foto-perfil)
   */
  const updateProfilePhoto = useCallback(async (file) => {
    if (!user?.id) {
      throw new Error('Cal iniciar sessió per actualitzar la foto de perfil.');
    }

    const result = await api.uploadProfilePhoto(user.id, file);
    if (result?.foto_perfil_url) {
      const updatedUser = { ...user, foto_perfil_url: result.foto_perfil_url };
      saveSession(token, updatedUser);
    }
    return result;
  }, [user, token, saveSession]);

  /**
   * Logout
   */
  const logout = useCallback(() => {
    saveSession(null, null);
    setAuthError(null);
  }, [saveSession]);

  const isAuthenticated = Boolean(user && user.id !== undefined && user.id !== null && user.nickname);

  const value = {
    user,
    userId: user?.id,
    token,
    isAuthenticated,
    isGuest: !isAuthenticated,
    loading,
    authError,
    clearError,
    register,
    login,
    logout,
    updateProfilePhoto,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
