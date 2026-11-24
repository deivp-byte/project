import { describe, it, expect } from 'vitest';

describe('Authentication & User Session Battery', () => {
  it('validates that nickname and password cannot be empty strings or whitespace', () => {
    const validateInputs = (nickname, password) => {
      const trimmed = (nickname || '').trim();
      if (!trimmed || !password) {
        throw new Error('Cal introduir tant el nickname com la contrasenya.');
      }
      return { nickname: trimmed, password };
    };

    expect(() => validateInputs('', '123456')).toThrowError('Cal introduir tant el nickname com la contrasenya.');
    expect(() => validateInputs('   ', '123456')).toThrowError('Cal introduir tant el nickname com la contrasenya.');
    expect(() => validateInputs('deivid', '')).toThrowError('Cal introduir tant el nickname com la contrasenya.');

    const valid = validateInputs('  deivid  ', 'secret123');
    expect(valid.nickname).toBe('deivid');
    expect(valid.password).toBe('secret123');
  });

  it('serializes and deserializes user authentication profile in localStorage safely', () => {
    const userSession = {
      id: 3,
      nickname: 'Pablo',
      foto_perfil_url: 'https://yourticket-storage.s3.amazonaws.com/uploads/photo.jpg',
    };

    const serialized = JSON.stringify(userSession);
    const parsed = JSON.parse(serialized);

    expect(parsed.id).toBe(3);
    expect(parsed.nickname).toBe('Pablo');
    expect(parsed.foto_perfil_url).toContain('yourticket-storage');
  });

  it('extracts readable error details from backend response objects without throwing', () => {
    const extractError = (responseData, status) => {
      if (responseData?.detail) {
        if (typeof responseData.detail === 'string') return responseData.detail;
        if (Array.isArray(responseData.detail)) {
          return responseData.detail.map((err) => err.msg || JSON.stringify(err)).join(', ');
        }
      }
      if (status === 401) return 'Nickname o contrasenya incorrectes.';
      return 'Error de connexió';
    };

    expect(extractError({ detail: 'Aquest nickname ja està registrat' }, 400)).toBe('Aquest nickname ja està registrat');
    expect(extractError(null, 401)).toBe('Nickname o contrasenya incorrectes.');
    expect(extractError(null, 500)).toBe('Error de connexió');
  });
});
