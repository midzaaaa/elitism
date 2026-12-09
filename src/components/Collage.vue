<script setup>
import { ref } from 'vue'
import { toBlob } from 'html-to-image'
import Stars from './Stars.vue'
import { art } from '../utils'
import { state, byId } from '../store'

const tones = [
  ['mono', 'Hitam putih'],
  ['sepia', 'Sepia'],
  ['biru', 'Biru malam'],
  ['merah', 'Merah bata'],
  ['warna', 'Warna asli']
]

const collageRef = ref(null)
const isDownloading = ref(false)

async function downloadCollage() {
  if (!collageRef.value || isDownloading.value) return
  isDownloading.value = true

  try {
    await document.fonts.ready

    const blob = await toBlob(collageRef.value, {
      pixelRatio: 3,
      cacheBust: true,
      fontEmbedCSS: '',
    })

    if (!blob) throw new Error('Blob kosong')

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.download = `elitism-top5-${Date.now()}.png`
    link.href = url
    document.body.appendChild(link)
    link.click()
    link.remove()

    setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch (err) {
    console.error('Gagal mengunduh kolase:', err)
    alert('Gagal menyimpan gambar ke PNG. Coba refresh halaman lalu ulangi.')
  } finally {
    isDownloading.value = false
  }
}
</script>

<template>
  <div class="split">
    <div
      ref="collageRef"
      class="canvas"
      :data-tone="state.cfg.tone"
      :class="{ flat: !state.cfg.tilt }"
    >
      <div class="mid"><p>{{ state.cfg.sub }}</p><h2>{{ state.cfg.title }}</h2></div>
      <template v-for="(id, i) in state.top" :key="i">
        <article v-if="byId(id)" class="card" :class="'s' + (i + 1)">
          <div class="art" :style="art(byId(id))"><span v-if="!byId(id).poster">{{ byId(id).title }}</span></div>
          <div class="meta">
            <div>
              <b>{{ byId(id).title }}</b>
              <small>{{ byId(id).director }}{{ byId(id).director && byId(id).year ? ', ' : '' }}{{ byId(id).year }}</small>
            </div>
            <span class="heart" :class="{ on: byId(id).liked }">{{ byId(id).liked ? '♥' : '♡' }}</span>
          </div>
          <div class="bar"><span>{{ byId(id).rating }}</span><u :style="{ '--p': byId(id).rating / 5 * 100 + '%' }"></u><span>5</span></div>
          <Stars :v="byId(id).rating" />
        </article>
        <div v-else class="card empty" :class="'s' + (i + 1)">Slot {{ i + 1 }} kosong</div>
      </template>
      <div class="brand"><i></i>elitism</div>
    </div>

    <section class="panel">
      <h3>Atur Top 5</h3>
      <label>Judul di tengah<input v-model="state.cfg.title" type="text" maxlength="40"></label>
      <label>Teks kecil di atasnya<input v-model="state.cfg.sub" type="text" maxlength="50"></label>
      <div>
        <label>Warna</label>
        <div class="chips" style="margin-top:6px">
          <button v-for="t in tones" :key="t[0]" type="button" :class="{ on: state.cfg.tone === t[0] }" @click="state.cfg.tone = t[0]">{{ t[1] }}</button>
        </div>
      </div>
      <label class="chk"><input v-model="state.cfg.tilt" type="checkbox"> Kartu miring</label>
      <div style="display:grid;gap:8px">
        <label>Film pilihanmu (juga tampil sebagai film favorit)</label>
        <div v-for="(id, i) in state.top" :key="i" class="slot">
          <span>{{ i + 1 }}</span>
          <select v-model="state.top[i]">
            <option :value="null">Kosong</option>
            <option v-for="f in state.films" :key="f.id" :value="f.id" :disabled="state.top.includes(f.id) && state.top[i] !== f.id">{{ f.title }} ({{ f.year || '?' }})</option>
          </select>
        </div>
      </div>
      <p class="hint">Untuk wallpaper, download kolase PNG di bawah. Rasionya 9:16.</p>
      <button
        type="button"
        class="btn-download"
        :disabled="isDownloading"
        @click="downloadCollage"
      >
        {{ isDownloading ? 'Menyimpan...' : 'Download ke Galeri (PNG)' }}
      </button>
    </section>
  </div>
</template>

<style scoped>
.btn-download {
  margin-top: 12px;
  width: 100%;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: #ffffff;
  color: #111111;
  font-weight: 600;
  font-size: 0.88rem;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.1s;
}

.btn-download:hover:not(:disabled) {
  opacity: 0.9;
}

.btn-download:active:not(:disabled) {
  transform: scale(0.99);
}

.btn-download:disabled {
  opacity: 0.5;
  cursor: wait;
}
</style>