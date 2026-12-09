export const BLN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']

export const hue = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h }
export const today = () => new Date().toISOString().slice(0, 10)
export const blank = () => ({ id: '', title: '', year: new Date().getFullYear(), director: '', rating: 3.5, liked: false, date: today(), review: '', poster: '' })
export const byDate = a => [...a].sort((x, y) => (y.date || '').localeCompare(x.date || ''))

// poster asli kalau ada, kalau tidak gradasi dari judulnya
export const art = f => f.poster
  ? { backgroundImage: `url(${f.poster})` }
  : { background: `linear-gradient(160deg,hsl(${hue(f.title || 'x')} 40% 42%),hsl(${(hue(f.title || 'x') + 50) % 360} 45% 15%))` }

export const fmt = d => {
  if (!d) return '-'
  const [y, m, dd] = d.split('-')
  return `${+dd} ${BLN[+m - 1].slice(0, 3)} ${y}`
}

// potong gambar ke rasio w:h lalu kecilkan supaya muat di localStorage
export function crop(file, w, h, cb) {
  const r = new FileReader()
  r.onload = () => {
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = w; c.height = h
      const s = Math.max(w / img.width, h / img.height)
      const dw = img.width * s, dh = img.height * s
      c.getContext('2d').drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh)
      cb(c.toDataURL('image/jpeg', 0.82))
    }
    img.src = r.result
  }
  r.readAsDataURL(file)
}
