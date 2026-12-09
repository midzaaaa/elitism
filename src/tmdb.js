// Poster & data film dari TMDB (https://www.themoviedb.org). Kunci API dibaca dari file .env
const KEY = (import.meta.env.VITE_TMDB_KEY || '').trim()
export const hasKey = !!KEY

const API = 'https://api.themoviedb.org/3'
const IMG = 'https://image.tmdb.org/t/p/w342'

async function get(path, params = {}) {
  const url = new URL(API + path)
  const headers = {}
  // kunci v3 itu pendek (32 karakter), token v4 itu panjang
  if (KEY.length > 40) headers.Authorization = 'Bearer ' + KEY
  else url.searchParams.set('api_key', KEY)
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
  const r = await fetch(url, { headers })
  if (!r.ok) throw new Error('TMDB ' + r.status)
  return r.json()
}

const shape = m => ({
  id: m.id,
  title: m.title,
  year: (m.release_date || '').slice(0, 4),
  poster: m.poster_path ? IMG + m.poster_path : ''
})

export async function searchMovies(q) {
  const d = await get('/search/movie', { query: q, include_adult: 'false' })
  return (d.results || []).map(shape).slice(0, 6)
}

// ambil poster paling cocok; utamakan yang tahunnya sama
export async function findPoster(title, year) {
  const withPoster = (await searchMovies(title)).filter(m => m.poster)
  const match = year && withPoster.find(m => String(m.year) === String(year))
  return (match || withPoster[0] || {}).poster || ''
}

export async function getDirector(id) {
  const d = await get(`/movie/${id}/credits`)
  const x = (d.crew || []).find(c => c.job === 'Director')
  return x ? x.name : ''
}
export async function fetchPopularMovies(page = 1) {
  const key = import.meta.env.VITE_TMDB_KEY || ''
  if (!key) return []
  const res = await fetch(`https://api.themoviedb.org/3/movie/popular?api_key=${key}&page=${page}`)
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`)
  const data = await res.json()
  return data.results || []
}