import axios from 'axios';

export const spendingClient = axios.create({ baseURL: '/api', timeout: 10000 });
const euros = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });
const dayFormat = new Intl.DateTimeFormat('en-IE', { dateStyle: 'medium', timeZone: 'UTC' });
const monthFormat = new Intl.DateTimeFormat('en-IE', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export const formatMoney = (cents) => euros.format(cents / 100);
export const formatDay = (day) => dayFormat.format(new Date(day + 'T00:00:00Z'));
export const formatMonth = (month) => monthFormat.format(new Date(month + '-01T00:00:00Z'));

export function localDateKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return date.getFullYear() + '-' + month + '-' + day;
}

export function spendingError(error, fallback) {
  return error.response?.data?.message ?? fallback;
}
