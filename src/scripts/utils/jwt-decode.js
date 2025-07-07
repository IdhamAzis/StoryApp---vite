export function decodeJwt(token) {
    try {
      const payload = token.split('.')[1];
      const decoded = atob(payload);
      return JSON.parse(decoded);
    } catch (e) {
      console.error('Gagal mendekode token:', e);
      return null;
    }
  }