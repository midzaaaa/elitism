<script setup>
import { ref, watch } from 'vue'
import Stars from './Stars.vue'
import { art, crop } from '../utils'
import { ui, saveDraft, removeFilm } from '../store'
import { hasKey, searchMovies, getDirector } from '../tmdb'

const d = ui.draft
const sugg = ref([])
let timer
let skip = false

// saran judul dari TMDB saat mengetik
watch(() => d.title, v => {
  clearTimeout(timer)
  if (skip) { skip = false; return }
  if (!hasKey || v.trim().length < 2) { sugg.value = []; return }
  timer = setTimeout(async () => {
    try { sugg.value = await searchMovies(v) } catch (e) { sugg.value = [] }
  }, 350)
})

function choose(m) {
  skip = true
  d.title = m.title
  d.year = Number(m.year) || d.year
  d.poster = m.poster
  d.noPoster = false
  sugg.value = []
  getDirector(m.id).then(n => { if (n && !d.director) d.director = n }).catch(() => {})
}

const pick = e => {
  const f = e.target.files[0]
  if (f) crop(f, 320, 384, u => { d.poster = u; d.noPoster = false })
}
</script>

<template>
  <div class="scrim" @click.self="ui.draft = null">
    <div class="modal" role="dialog" aria-modal="true">
      <h3>{{ d.id ? 'Ubah film' : 'Catat film' }}</h3>
      <div class="row2">
        <label>Judul<input v-model="d.title" type="text" autocomplete="off"></label>
        <label>Tahun<input v-model.number="d.year" type="number" min="1888" max="2100"></label>
      </div>
      <div v-if="sugg.length" class="sg">
        <button v-for="m in sugg" :key="m.id" @click="choose(m)">
          <img v-if="m.poster" :src="m.poster" alt=""><i v-else></i>
          <span>{{ m.title }} <span class="sub">{{ m.year }}</span></span>
        </button>
      </div>
      <p v-if="!hasKey" class="hint">Poster otomatis belum aktif. Isi kunci TMDB di file .env (langkahnya ada di README).</p>
      <div class="row2">
        <label>Sutradara<input v-model="d.director" type="text"></label>
        <label>Ditonton<input v-model="d.date" type="date"></label>
      </div>
      <label>Rating
        <div class="rate">
          <input v-model.number="d.rating" type="range" min="0.5" max="5" step="0.5">
          <Stars :v="d.rating" /><span>{{ d.rating }}</span>
        </div>
      </label>
      <label>Ulasan<textarea v-model="d.review" placeholder="Tulis apa yang kamu rasakan setelah nonton"></textarea></label>
      <div class="up">
        <div class="thumb" :style="art(d)"></div>
        <div style="display:grid;gap:6px">
          <input type="file" accept="image/*" @change="pick">
          <span class="hint">Poster terisi otomatis dari TMDB. Unggah sendiri kalau mau menggantinya.</span>
          <button v-if="d.poster" class="btn danger sm" style="justify-self:start" @click="d.poster = ''; d.noPoster = true">Hapus poster</button>
        </div>
      </div>
      <label class="chk"><input v-model="d.liked" type="checkbox"> Suka film ini</label>
      <div class="row3">
        <button v-if="d.id" class="btn danger" @click="removeFilm(d)">{{ ui.confirmId === d.id ? 'Yakin hapus?' : 'Hapus film' }}</button>
        <span style="flex:1"></span>
        <button class="btn ghost" @click="ui.draft = null">Batal</button>
        <button class="btn" :disabled="!d.title.trim()" @click="saveDraft">Simpan</button>
      </div>
    </div>
  </div>
</template>
