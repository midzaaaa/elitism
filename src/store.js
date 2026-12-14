import { reactive, computed, watch } from 'vue'
import { byDate, blank, BLN } from './utils'
import { hasKey, findPoster, fetchPopularMovies } from './tmdb'

const KEY = 'layar:v1'

const seed = () => ({
  films: [
    { id: 'a1', title: 'In the Mood for Love', year: 2000, director: 'Wong Kar-wai', rating: 5, liked: true, date: '2026-11-02', review: 'Hampir tidak ada yang terjadi, dan justru itu yang bikin sesak. Lorongnya sempit, kamera mengintip dari balik tembok.', poster: '' },
    { id: 'a2', title: 'Past Lives', year: 2023, director: 'Celine Song', rating: 4.5, liked: true, date: '2026-10-14', review: 'Adegan bar itu sendiri sudah cukup. Dua orang yang sama-sama tahu mereka tidak akan bilang apa-apa.', poster: '' },
    { id: 'a3', title: 'Lost in Translation', year: 2003, director: 'Sofia Coppola', rating: 4.5, liked: true, date: '2026-09-20', review: 'Film tentang insomnia yang terasa seperti insomnia. Bisikan terakhir itu tidak perlu kita dengar.', poster: '' },
    { id: 'a4', title: 'Spirited Away', year: 2001, director: 'Hayao Miyazaki', rating: 4, liked: false, date: '2026-08-05', review: 'Bagian kereta di atas air masih jadi favoritku. Tenang dan aneh sekaligus.', poster: '' },
    { id: 'a5', title: 'Parasite', year: 2019, director: 'Bong Joon-ho', rating: 4.5, liked: false, date: '2026-07-11', review: 'Rumah sebagai tangga. Setengah jam terakhir terlalu tegang buat ditonton sambil makan.', poster: '' },
    { id: 'a6', title: 'Perfect Days', year: 2023, director: 'Wim Wenders', rating: 4, liked: true, date: '2026-12-01', review: 'Rutinitas yang diulang sampai terasa seperti doa.', poster: '' }
  ],
  top: ['a1', 'a2', 'a3', 'a5', 'a6'],
  cfg: { title: 'Lima film favoritku', sub: 'sejauh ini', tone: 'mono', tilt: true },
  watchlist: [
    { id: 'w1', title: 'Stalker', year: 1979, director: 'Andrei Tarkovsky' },
    { id: 'w2', title: 'Chungking Express', year: 1994, director: 'Wong Kar-wai' },
    { id: 'w3', title: 'Aftersun', year: 2022, director: 'Charlotte Wells' }
  ],
  lists: [{ id: 'l1', name: 'Film untuk malam hujan', items: ['a1', 'a3', 'a6'] }],
  profile: { name: 'namamu', bio: 'Tulis bio singkatmu di sini', loc: '', avatar: '' }
})

function load() {
  const d = seed()
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (s && s.films && s.top && s.cfg) {
      const r = {
        ...d,
        ...s,
        watchlist: s.watch || s.watchlist || [],
        lists: s.lists || [],
        profile: { ...d.profile, ...(s.profile || {}) }
      }
      delete r.watch
      return r
    }
  } catch (e) {}
  return d
}

function loadBanner() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    return typeof s?.banner === 'string' ? s.banner : ''
  } catch (e) {
    return ''
  }
}

function loadSubject() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    const sub = s?.subject
    if (sub && typeof sub === 'object') {
      return {
        src: typeof sub.src === 'string' ? sub.src : '',
        scale: typeof sub.scale === 'number' ? sub.scale : 1,
        x: typeof sub.x === 'number' ? sub.x : 0,
        y: typeof sub.y === 'number' ? sub.y : 0
      }
    }
  } catch (e) {}
  return { src: '', scale: 1, x: 0, y: 0 }
}

export const state = reactive(load())
export const ui = reactive({
  view: 'profil',
  draft: null,
  pdraft: false,
  confirmId: null,
  loadingTmdb: false,
  banner: loadBanner(),
  subject: loadSubject()
})

function persist() {
  try {
    const payload = {
      films: state.films,
      top: state.top,
      cfg: state.cfg,
      watch: state.watchlist,
      lists: state.lists,
      profile: state.profile
    }
    if (ui.banner) payload.banner = ui.banner
    if (ui.subject?.src) payload.subject = { ...ui.subject }
    localStorage.setItem(KEY, JSON.stringify(payload))
  } catch (e) {}
}

watch([state, () => ui.banner, () => ui.subject], persist, { deep: true })

function readImageToDataUrl(file, maxWidth, quality, preserveAlpha = false) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('File harus berupa gambar'))
      return
    }
    const isAlpha = preserveAlpha && (file.type === 'image/png' || file.type === 'image/webp')
    const mime = isAlpha ? 'image/png' : 'image/jpeg'
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(isAlpha ? canvas.toDataURL(mime) : canvas.toDataURL(mime, quality))
      }
      img.onerror = reject
      img.src = reader.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function readBannerFile(file, maxWidth = 1400, quality = 0.8) {
  return readImageToDataUrl(file, maxWidth, quality, false)
}

export const setBanner = src => {
  ui.banner = src || ''
}

export const clearBanner = () => {
  ui.banner = ''
}

export function readSubjectFile(file, maxWidth = 1200, quality = 0.85) {
  return readImageToDataUrl(file, maxWidth, quality, true)
}

export const setSubjectImage = src => {
  ui.subject.src = src || ''
  if (!src) {
    ui.subject.scale = 1
    ui.subject.x = 0
    ui.subject.y = 0
  }
}

export const clearSubjectImage = () => {
  setSubjectImage('')
}

export const byId = id => state.films.find(f => f.id === id)
export const recent = computed(() => byDate(state.films).slice(0, 6))
export const reviews = computed(() => byDate(state.films.filter(f => f.review && f.review.trim())))
export const likes = computed(() => state.films.filter(f => f.liked))
export const favs = computed(() => state.top.map(byId))
export const diary = computed(() => {
  const g = []
  for (const f of byDate(state.films)) {
    if (!f.date) continue
    const k = f.date.slice(0, 7)
    let x = g.find(i => i.k === k)
    if (!x) {
      x = { k, label: BLN[+k.slice(5) - 1] + ' ' + k.slice(0, 4), items: [] }
      g.push(x)
    }
    x.items.push(f)
  }
  return g
})
export const stats = computed(() => [
  ['Film', state.films.length],
  ['Tahun ini', state.films.filter(f => (f.date || '').startsWith(String(new Date().getFullYear()))).length],
  ['Suka', likes.value.length],
  ['Watchlist', state.watchlist.length]
])
export const hist = computed(() => {
  const c = Array.from({ length: 10 }, (_, i) => ({
    r: (i + 1) / 2,
    n: state.films.filter(f => f.rating === (i + 1) / 2).length
  }))
  const m = Math.max(1, ...c.map(x => x.n))
  return c.map(x => ({ ...x, p: x.n / m * 100 }))
})
export const avg = computed(() => state.films.length
  ? (state.films.reduce((s, f) => s + f.rating, 0) / state.films.length).toFixed(1).replace('.', ',')
  : '-')

// klik pertama minta konfirmasi, klik kedua (dalam 3 detik) menjalankan aksi
function ask(id, fn) {
  if (ui.confirmId !== id) {
    ui.confirmId = id
    setTimeout(() => { if (ui.confirmId === id) ui.confirmId = null }, 3000)
    return
  }
  ui.confirmId = null
  fn()
}

export const openForm = f => { ui.draft = f ? { ...f } : blank() }

export function saveDraft() {
  const d = { ...ui.draft, title: ui.draft.title.trim() }
  const wid = d._w
  delete d._w
  if (d.id) state.films[state.films.findIndex(f => f.id === d.id)] = d
  else {
    d.id = 'f' + Date.now().toString(36)
    state.films.push(d)
  }
  if (wid) state.watchlist = state.watchlist.filter(x => x.id !== wid)
  ui.draft = null
  fillPosters()
}

export const removeFilm = f => ask(f.id, () => {
  state.films = state.films.filter(x => x.id !== f.id)
  state.top = state.top.map(id => (id === f.id ? null : id))
  state.lists.forEach(l => { l.items = l.items.filter(i => i !== f.id) })
  ui.draft = null
})

export function toTop(f) {
  if (state.top.includes(f.id)) return
  let i = state.top.indexOf(null)
  if (i < 0) i = 4
  state.top[i] = f.id
  ui.view = 'kolase'
}

export function addWatch(w) {
  state.watchlist.unshift({ id: 'w' + Date.now().toString(36), ...w })
  fillPosters()
}
export const removeWatch = w => { state.watchlist = state.watchlist.filter(x => x.id !== w.id) }
export const markWatched = w => {
  ui.draft = { ...blank(), title: w.title, year: w.year || new Date().getFullYear(), director: w.director, _w: w.id }
}

export const newList = name => state.lists.unshift({ id: 'l' + Date.now().toString(36), name, items: [] })
export const delList = l => ask(l.id, () => { state.lists = state.lists.filter(x => x.id !== l.id) })

// Mengambil banyak film populer + posternya sekaligus dari TMDB
export async function importPopularFromTmdb(limit = 12, page = 1) {
  if (!hasKey || typeof fetchPopularMovies !== 'function' || ui.loadingTmdb) return []
  ui.loadingTmdb = true
  try {
    const raw = await fetchPopularMovies(page)
    const existing = new Set(state.films.map(f => `${(f.title || '').toLowerCase()}|${f.year || ''}`))
    const today = new Date().toISOString().slice(0, 10)
    const added = []

    for (const m of (raw || []).slice(0, limit)) {
      const title = (m.title || m.name || '').trim()
      const year = +(m.release_date || m.first_air_date || '').slice(0, 4) || new Date().getFullYear()
      const key = `${title.toLowerCase()}|${year}`
      if (!title || existing.has(key)) continue

      const item = {
        id: 't' + m.id + '_' + Date.now().toString(36).slice(-3),
        title,
        year,
        director: m.director || '',
        rating: m.vote_average ? Math.min(5, Math.max(0.5, Math.round((m.vote_average / 2) * 2) / 2)) : 4,
        liked: false,
        date: today,
        review: '',
        poster: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : ''
      }
      state.films.push(item)
      existing.add(key)
      added.push(item)
    }

    await fillPosters()
    return added
  } finally {
    ui.loadingTmdb = false
  }
}

// cari poster otomatis untuk film & watchlist yang belum punya.
// noPoster = sudah dicari tapi tidak ketemu (atau posternya sengaja dihapus), jadi tidak dicari lagi.
let running = false
export async function fillPosters() {
  if (!hasKey || running) return
  running = true
  try {
    for (const item of [...state.films, ...state.watchlist]) {
      if (item.poster || item.noPoster) continue
      try {
        const p = await findPoster(item.title, item.year)
        if (p) item.poster = p
        else item.noPoster = true
      } catch (e) {
        return // jaringan/kunci bermasalah: berhenti, coba lagi nanti
      }
    }
  } finally {
    running = false
  }
}