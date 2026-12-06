const env = (import.meta && import.meta.env) || {};

export const API_URL = env.VITE_API_URL || 'http://localhost:8080/api/v1';
