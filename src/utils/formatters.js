/**
 * Format a number as currency (USD)
 * @param {number} amount 
 * @returns {string} e.g. "$12.50"
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

/**
 * Format an ISO date string or timestamp into readable text
 * @param {string|number|Date} dateInput 
 * @returns {string} e.g. "Nov 3, 2026, 8:30 PM"
 */
export function formatDateTime(dateInput) {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/**
 * Format minutes into "Xh Ym"
 * @param {number} minutes 
 * @returns {string} e.g. "2h 45m"
 */
export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
}
