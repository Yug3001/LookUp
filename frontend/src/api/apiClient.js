/**
 * apiClient.js
 * Centralized axios instance + all backend API functions.
 * Automatically attaches Authorization: Bearer <token> from localStorage on every request.
 */

import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || ''
const TOKEN_KEY = 'lookup_jwt'

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
})

// ─── Request interceptor — attach JWT token ────────────────────────────────
client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers['Authorization'] = `Bearer ${token}`
  return config
})

// ─── Response interceptor — unified error shape ────────────────────────────
client.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.detail ||
      err.response?.data?.message ||
      err.message ||
      'Something went wrong'
    return Promise.reject(new Error(message))
  }
)


// ─── AUTH ──────────────────────────────────────────────────────────────────

export async function registerUser(username, email, password) {
  const res = await client.post('/api/auth/register', { username, email, password })
  return res.data
}

export async function loginUser(email, password) {
  const res = await client.post('/api/auth/login', { email, password })
  return res.data
}

export async function getMe() {
  const res = await client.get('/api/auth/me')
  return res.data
}

export async function updateProfile({ username, current_password, new_password }) {
  const res = await client.patch('/api/auth/me', { username, current_password, new_password })
  return res.data
}

export async function getMyAuditLog() {
  const res = await client.get('/api/auth/me/audit')
  return res.data
}


// ─── VERIFICATION ─────────────────────────────────────────────────────────

export async function uploadAndVerify(file) {
  const formData = new FormData()
  formData.append('file', file)
  const res = await client.post('/api/verify', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}


// ─── UPLOAD HISTORY ───────────────────────────────────────────────────────

export async function getUploadHistory(skip = 0, limit = 20) {
  const res = await client.get('/api/users/me/history', { params: { skip, limit } })
  return res.data
}


// ─── REVIEW QUEUE ─────────────────────────────────────────────────────────

export async function getReviewQueue(skip = 0, limit = 20) {
  const res = await client.get('/api/review/queue', { params: { skip, limit } })
  return res.data
}

export async function submitReviewDecision(matchEventId, decision, comments = '') {
  const res = await client.post(`/api/review/${matchEventId}/decide`, {
    reviewer_decision: decision,
    comments,
    reviewer_id: null,
  })
  return res.data
}


// ─── GALLERY / ENROLLMENT ─────────────────────────────────────────────────

export async function enrollIdentity(personName, files) {
  const formData = new FormData()
  formData.append('person_name', personName)
  files.forEach((f) => formData.append('files', f))
  const res = await client.post('/api/gallery/enroll', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export async function addReferencePhoto(identityId, file) {
  const formData = new FormData()
  formData.append('file', file)
  const res = await client.post(`/api/gallery/${identityId}/add-photo`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export async function getGalleryIdentities() {
  const res = await client.get('/api/gallery')
  return res.data
}

export async function deleteGalleryIdentity(identityId) {
  const res = await client.delete(`/api/gallery/${identityId}`)
  return res.data
}

export async function getGalleryStats() {
  const res = await client.get('/api/gallery/stats')
  return res.data
}
