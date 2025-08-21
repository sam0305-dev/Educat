import axios from 'axios'

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true
})

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common['Authorization'] = 'Bearer ' + token
  } else {
    delete api.defaults.headers.common['Authorization']
  }
}

// initialize from localStorage if present
try {
  const t = localStorage.getItem('token')
  if (t) setAuthToken(t)
} catch {}


