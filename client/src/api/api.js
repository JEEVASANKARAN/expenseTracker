/**
 * api.js
 * Axios instance + all API helper functions for transactions.
 */

import axios from 'axios';

// Base URL — update if deploying to a different host
const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000,
});

// ─── Transaction API Calls ────────────────────────────────────────────────────

/** Fetch all transactions with optional query filters */
export const fetchTransactions = (filters = {}) => {
  return API.get('/transactions', { params: filters });
};

/** Add a new transaction */
export const addTransaction = (data) => {
  return API.post('/transactions', data);
};

/** Update an existing transaction */
export const updateTransaction = (id, data) => {
  return API.put(`/transactions/${id}`, data);
};

/** Delete a transaction */
export const deleteTransaction = (id) => {
  return API.delete(`/transactions/${id}`);
};

/** Get summary: totals + category breakdown + monthly data */
export const fetchSummary = () => {
  return API.get('/transactions/summary');
};

export default API;
