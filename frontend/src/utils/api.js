/**
 * Базовый URL API. В разработке (npm start) пустой — запросы идут через proxy на localhost:5001.
 * Для собранного фронта (build) задайте REACT_APP_API_URL, например: http://localhost:5001
 */
export const API_BASE = process.env.REACT_APP_API_URL || '';

export function apiUrl(path) {
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE}${p}`;
}
