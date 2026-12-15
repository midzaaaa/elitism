<script setup>
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import { removeBackground } from '@imgly/background-removal'
import { toBlob } from 'html-to-image'
import Stars from './Stars.vue'
import { art } from '../utils'
import {
  state,
  ui,
  byId,
  readSubjectFile,
  setSubjectImage,
  clearSubjectImage
} from '../store'

const tones = [
  ['mono', 'Hitam putih'],
  ['sepia', 'Sepia'],
  ['biru', 'Biru malam'],
  ['merah', 'Merah bata'],
  ['warna', 'Warna asli']
]

const defaultRotations = [-5, 2, 5, 4, -4]

const collageRef = ref(null)
const subjectInput = ref(null)
const isDownloading = ref(false)
const isRemovingBg = ref(false)
const originalSubjectSrc = ref('')
const cutoutSubjectSrc = ref('')
const usingOriginal = ref(false)
const activeSlot = ref(0)

const cardTransforms = reactive([
  { dx: 0, dy: 0, rot: defaultRotations[0] },
  { dx: 0, dy: 0, rot: defaultRotations[1] },
  { dx: 0, dy: 0, rot: defaultRotations[2] },
  { dx: 0, dy: 0, rot: defaultRotations[3] },
  { dx: 0, dy: 0, rot: defaultRotations[4] }
])

let dragSession = null

const subjectStyle = computed(() => {
  if (!ui.subject?.src) return {}
  return {
    transform: `translate(calc(-50% + ${ui.subject.x}px), calc(-50% + ${ui.subject.y}px)) scale(${ui.subject.scale})`
  }
})

function getCardStyle(index) {
  const t = cardTransforms[index] || { dx: 0, dy: 0, rot: 0 }
  const angle = state.cfg.tilt ? t.rot : 0
  return {
    transform: `translate3d(${t.dx}px, ${t.dy}px, 0) rotate(${angle}deg)`
  }
}

function startCardDrag(index, e) {
  if (e.button !== undefined && e.button !== 0) return
  if (e.target.closest('.rot-handle')) return

  activeSlot.value = index
  const t = cardTransforms[index]

  dragSession = {
    mode: 'move',
    index,
    startX: e.clientX,
    startY: e.clientY,
    originDx: t.dx,
    originDy: t.dy
  }

  window.addEventListener('pointermove', onPointerMove, { passive: false })
  window.addEventListener('pointerup', stopPointerSession)
  window.addEventListener('pointercancel', stopPointerSession)
}

function startCardRotate(index, e) {
  if (e.button !== undefined && e.button !== 0) return
  e.preventDefault()
  e.stopPropagation()

  const cardEl = e.currentTarget.closest('.card')
  if (!cardEl) return

  activeSlot.value = index
  if (!state.cfg.tilt) {
    state.cfg.tilt = true
  }

  const rect = cardEl.getBoundingClientRect()
  const centerX = rect.left + rect.width / 2
  const centerY = rect.top + rect.height / 2
  const startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI)

  dragSession = {
    mode: 'rotate',
    index,
    centerX,
    centerY,
    startAngle,
    originRot: cardTransforms[index].rot
  }

  window.addEventListener('pointermove', onPointerMove, { passive: false })
  window.addEventListener('pointerup', stopPointerSession)
  window.addEventListener('pointercancel', stopPointerSession)
}

function onPointerMove(e) {
  if (!dragSession) return
  e.preventDefault()
  const t = cardTransforms[dragSession.index]
  if (!t) return

  if (dragSession.mode === 'move') {
    t.dx = Math.round(dragSession.originDx + (e.clientX - dragSession.startX))
    t.dy = Math.round(dragSession.originDy + (e.clientY - dragSession.startY))
  } else if (dragSession.mode === 'rotate') {
    const currentAngle =
      Math.atan2(e.clientY - dragSession.centerY, e.clientX - dragSession.centerX) * (180 / Math.PI)
    const delta = currentAngle - dragSession.startAngle
    t.rot = Math.round(dragSession.originRot + delta)
  }
}

function stopPointerSession() {
  dragSession = null
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', stopPointerSession)
  window.removeEventListener('pointercancel', stopPointerSession)
}

function onCardWheel(index, e) {
  if (!state.cfg.tilt) {
    state.cfg.tilt = true
  }
  activeSlot.value = index
  const step = e.shiftKey ? 1 : 3
  const dir = e.deltaY > 0 ? 1 : -1
  cardTransforms[index].rot = Math.max(-180, Math.min(180, cardTransforms[index].rot + dir * step))
}

function nudgeRotation(index, delta) {
  if (!state.cfg.tilt) {
    state.cfg.tilt = true
  }
  activeSlot.value = index
  cardTransforms[index].rot = Math.max(-180, Math.min(180, cardTransforms[index].rot + delta))
}

function resetCardsTransform() {
  cardTransforms.forEach((t, idx) => {
    t.dx = 0
    t.dy = 0
    t.rot = defaultRotations[idx] ?? 0
  })
}

onBeforeUnmount(() => {
  stopPointerSession()
})

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

function triggerSubjectPick() {
  if (isRemovingBg.value) return
  subjectInput.value?.click()
}

async function onSubjectChange(e) {
  const file = e.target.files?.[0]
  if (!file) return

  isRemovingBg.value = true
  usingOriginal.value = false

  try {
    const rawDataUrl = await readSubjectFile(file)
    originalSubjectSrc.value = rawDataUrl
    cutoutSubjectSrc.value = ''

    const cutBlob = await removeBackground(rawDataUrl)
    const cutDataUrl = await blobToDataUrl(cutBlob)
    cutoutSubjectSrc.value = cutDataUrl
    setSubjectImage(cutDataUrl)
    ui.subject.scale = 0.85
    ui.subject.x = 0
    ui.subject.y = 0
  } catch (err) {
    console.error('Gagal remove bg otomatis:', err)
    if (originalSubjectSrc.value) {
      usingOriginal.value = true
      setSubjectImage(originalSubjectSrc.value)
    }
    alert('Remove bg otomatis gagal, foto asli dipakai sementara.')
  } finally {
    isRemovingBg.value = false
    e.target.value = ''
  }
}

function toggleOriginalBg() {
  if (!originalSubjectSrc.value || !cutoutSubjectSrc.value || isRemovingBg.value) return
  usingOriginal.value = !usingOriginal.value
  setSubjectImage(usingOriginal.value ? originalSubjectSrc.value : cutoutSubjectSrc.value)
}

function handleClearSubject() {
  originalSubjectSrc.value = ''
  cutoutSubjectSrc.value = ''
  usingOriginal.value = false
  clearSubjectImage()
}

function resetSubjectTransform() {
  ui.subject.scale = 0.85
  ui.subject.x = 0
  ui.subject.y = 0
}

async function downloadCollage() {
  if (!collageRef.value || isDownloading.value || isRemovingBg.value) return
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
      <template v-for="(id, i) in state.top" :key="i">
        <article
          v-if="byId(id)"
          class="card draggable-card"
          :class="['s' + (i + 1), { selected: activeSlot === i }]"
          :style="getCardStyle(i)"
          @pointerdown="startCardDrag(i, $event)"
          @wheel.prevent="onCardWheel(i, $event)"
        >
          <button
            type="button"
            class="rot-handle"
            title="Tarik untuk memutar kartu"
            aria-label="Putar kartu"
            @pointerdown="startCardRotate(i, $event)"
          >↻</button>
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
        <div
          v-else
          class="card empty draggable-card"
          :class="['s' + (i + 1), { selected: activeSlot === i }]"
          :style="getCardStyle(i)"
          @pointerdown="startCardDrag(i, $event)"
          @wheel.prevent="onCardWheel(i, $event)"
        >
          <button
            type="button"
            class="rot-handle"
            title="Tarik untuk memutar kartu"
            aria-label="Putar kartu"
            @pointerdown="startCardRotate(i, $event)"
          >↻</button>
          Slot {{ i + 1 }} kosong
        </div>
      </template>

      <img
        v-if="ui.subject?.src"
        :src="ui.subject.src"
        alt="Foto subjek kolase"
        class="subject-overlay"
        :style="subjectStyle"
      />

      <div class="mid"><p>{{ state.cfg.sub }}</p><h2>{{ state.cfg.title }}</h2></div>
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

      <div class="card-controls">
        <div class="card-controls-head">
          <label class="chk" style="margin:0"><input v-model="state.cfg.tilt" type="checkbox"> Kartu miring</label>
          <button type="button" class="btn ghost sm" @click="resetCardsTransform">Reset kartu</button>
        </div>
        <p class="hint">Klik & geser kartu di canvas, atau pilih kartu di bawah lalu putar.</p>
        <div class="slot-picker">
          <button
            v-for="(_, idx) in state.top"
            :key="idx"
            type="button"
            class="btn ghost sm"
            :class="{ 'is-active-slot': activeSlot === idx }"
            @click="activeSlot = idx"
          >
            #{{ idx + 1 }}
          </button>
        </div>
        <label class="slider-row">
          <span>Rotasi kartu #{{ activeSlot + 1 }} ({{ cardTransforms[activeSlot].rot }}°)</span>
          <input
            v-model.number="cardTransforms[activeSlot].rot"
            type="range"
            min="-45"
            max="45"
            step="1"
            @input="state.cfg.tilt = true"
          >
        </label>
        <div class="rot-nudge-btns">
          <button type="button" class="btn ghost sm" @click="nudgeRotation(activeSlot, -5)">-5°</button>
          <button type="button" class="btn ghost sm" @click="nudgeRotation(activeSlot, 5)">+5°</button>
        </div>
      </div>

      <div class="subject-box">
        <label>Foto subjek / objek di depan kartu</label>
        <input
          ref="subjectInput"
          type="file"
          accept="image/*"
          class="sr-only"
          :disabled="isRemovingBg"
          @change="onSubjectChange"
        />
        <div class="subject-btns">
          <button
            type="button"
            class="btn ghost sm"
            :disabled="isRemovingBg"
            @click="triggerSubjectPick"
          >
            {{ isRemovingBg ? 'Menghapus BG...' : (ui.subject?.src ? 'Ganti dari galeri' : 'Pilih dari galeri') }}
          </button>
          <button
            v-if="originalSubjectSrc && cutoutSubjectSrc"
            type="button"
            class="btn ghost sm"
            :disabled="isRemovingBg"
            @click="toggleOriginalBg"
          >
            {{ usingOriginal ? 'Pakai hasil hapus BG' : 'Lihat foto asli' }}
          </button>
          <button
            v-if="ui.subject?.src"
            type="button"
            class="btn ghost sm"
            :disabled="isRemovingBg"
            @click="handleClearSubject"
          >
            Hapus
          </button>
          <button
            v-if="ui.subject?.src"
            type="button"
            class="btn ghost sm"
            :disabled="isRemovingBg"
            @click="resetSubjectTransform"
          >
            Reset posisi
          </button>
        </div>

        <p v-if="isRemovingBg" class="hint">
          Sedang memproses remove BG otomatis di browser (unduhan model pertama kali bisa memakan waktu beberapa detik)...
        </p>

        <template v-if="ui.subject?.src">
          <label class="slider-row">
            <span>Ukuran ({{ Math.round(ui.subject.scale * 100) }}%)</span>
            <input v-model.number="ui.subject.scale" type="range" min="0.4" max="2" step="0.05">
          </label>
          <label class="slider-row">
            <span>Geser kiri / kanan ({{ ui.subject.x }}px)</span>
            <input v-model.number="ui.subject.x" type="range" min="-220" max="220" step="2">
          </label>
          <label class="slider-row">
            <span>Geser atas / bawah ({{ ui.subject.y }}px)</span>
            <input v-model.number="ui.subject.y" type="range" min="-220" max="220" step="2">
          </label>
        </template>
      </div>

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
        :disabled="isDownloading || isRemovingBg"
        @click="downloadCollage"
      >
        {{ isDownloading ? 'Menyimpan...' : 'Download ke Galeri (PNG)' }}
      </button>
    </section>
  </div>
</template>

<style scoped>
.draggable-card {
  cursor: grab;
  touch-action: none;
  user-select: none;
  will-change: transform;
}

.draggable-card * {
  user-select: none;
  -webkit-user-drag: none;
}

.draggable-card:active {
  cursor: grabbing;
}

.draggable-card.selected {
  outline: 2px solid rgba(106, 169, 201, 0.85);
  outline-offset: 2px;
}

.rot-handle {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: rgba(20, 21, 25, 0.92);
  color: #ffffff;
  font-size: 13px;
  line-height: 1;
  display: grid;
  place-items: center;
  cursor: grab;
  z-index: 25;
  opacity: 0.9;
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.rot-handle:active {
  cursor: grabbing;
  transform: scale(1.08);
}

.card-controls {
  display: grid;
  gap: 8px;
  padding-top: 4px;
}

.card-controls-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.slot-picker,
.rot-nudge-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.is-active-slot {
  border-color: var(--ac, #6aa9c9);
  color: var(--ac, #6aa9c9);
}

.subject-overlay {
  position: absolute;
  top: 50%;
  left: 50%;
  max-width: 55%;
  max-height: 50%;
  width: auto;
  height: auto;
  object-fit: contain;
  pointer-events: none;
  z-index: 5;
  filter: drop-shadow(0 16px 28px rgba(0, 0, 0, 0.55));
}

.subject-box {
  display: grid;
  gap: 8px;
  padding: 10px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.subject-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.slider-row {
  display: grid;
  gap: 4px;
  font-size: 0.82rem;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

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