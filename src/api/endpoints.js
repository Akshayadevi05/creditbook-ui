
import client from './client'

const data = (response) => response.data

// ---- auth ----
export const login = (email, password) =>
  client.post('/auth/login', { email, password }).then(data)

// ---- branches ----
export const getBranches = () => client.get('/branches').then(data)
export const createBranch = (body) => client.post('/branches', body).then(data)

// ---- customers ----
export const getCustomers = () => client.get('/customers').then(data)
export const getCustomer = (id) => client.get(`/customers/${id}`).then(data)
export const createCustomer = (body) => client.post('/customers', body).then(data)
export const updateCustomer = (id, body) => client.put(`/customers/${id}`, body).then(data)
export const getLedger = (id) => client.get(`/customers/${id}/transactions`).then(data)

// ---- transactions ----
export const addTransaction = (body) => client.post('/transactions', body).then(data)

// ---- dashboard (owner) ----
export const getSummary = () => client.get('/dashboard/summary').then(data)
export const getOverview = () => client.get('/dashboard/overview').then(data)

// ---- staff logins (owner) ----
export const getUsers = () => client.get('/users').then(data)
export const createStaff = (body) => client.post('/users', body).then(data)
export const setUserActive = (id, active) =>
  client.put(`/users/${id}/status`, null, { params: { active } }).then(data)

// ---- settings ----
export const getSettings = () => client.get('/settings').then(data)
export const updateSettings = (body) => client.put('/settings', body).then(data)

// ---- reports (owner) ----
export const getMonthlyReport = (params) => client.get('/reports/monthly', { params }).then(data)
export const downloadReport = (kind, params) =>
  client.get(`/reports/monthly/${kind}`, { params, responseType: 'blob' }).then(data)
