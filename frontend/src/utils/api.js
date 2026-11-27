/**
 * API utility — all requests go through here.
 * Base URL: /api  (proxied to http://localhost:8000 in dev via Vite config)
 */

const BASE_URL = '/api'

// Helper: get auth token from localStorage
function getToken() {
  return localStorage.getItem('cp_token')
}

// Core fetch wrapper
async function request(method, path, body = null, isFormData = false) {
  const token = getToken()
  const headers = {}

  if (token) headers['Authorization'] = `Bearer ${token}`
  if (!isFormData && body) headers['Content-Type'] = 'application/json'

  const config = {
    method,
    headers,
    body: isFormData ? body : (body ? JSON.stringify(body) : null),
  }

  const response = await fetch(`${BASE_URL}${path}`, config)

  if (!response.ok) {
    let errorMsg = `Request failed: ${response.status}`
    try {
      const err = await response.json()
      errorMsg = err.detail || err.message || errorMsg
    } catch (_) {}
    throw new Error(errorMsg)
  }

  // Handle empty response (204 No Content)
  if (response.status === 204) return null

  return response.json()
}

// Convenience methods
export const api = {
  get:    (path)              => request('GET',    path),
  post:   (path, body)       => request('POST',   path, body),
  put:    (path, body)       => request('PUT',    path, body),
  patch:  (path, body)       => request('PATCH',  path, body),
  delete: (path)             => request('DELETE', path),
  upload: (path, formData)   => request('POST',   path, formData, true),
}

export default api
