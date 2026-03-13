/**
 * Логирование в консоль для отладки (префикс [HR-DEMO]).
 * В production можно отключить или перенаправить в внешний сервис.
 */
const PREFIX = '[HR-DEMO]';

export const log = {
  info(...args) {
    console.log(PREFIX, ...args);
  },
  warn(...args) {
    console.warn(PREFIX, ...args);
  },
  error(...args) {
    console.error(PREFIX, ...args);
  },
  /** Лог запроса к API и ответа/ошибки */
  api(method, url, { status, error, body } = {}) {
    if (error) {
      console.error(PREFIX, `API ${method} ${url}`, { status, error, body });
    } else {
      console.log(PREFIX, `API ${method} ${url}`, status != null ? `→ ${status}` : '', body ?? '');
    }
  },
};
