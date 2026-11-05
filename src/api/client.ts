import axios from 'axios'

/**
 * Satu-satunya instance axios untuk seluruh aplikasi.
 * Base URL diambil dari environment Vite (VITE_BASEURL_SERVER).
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_BASEURL_SERVER,
})

const authorization = import.meta.env.VITE_AUTHORIZATION
if (authorization) {
  api.defaults.headers.Authorization = authorization
}
