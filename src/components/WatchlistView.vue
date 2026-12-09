<script setup>
import { reactive } from 'vue'
import { art } from '../utils'
import { state, addWatch, removeWatch, markWatched } from '../store'

const wf = reactive({ title: '', year: null, director: '' })
function add() {
  if (!wf.title.trim()) return
  addWatch({ title: wf.title.trim(), year: wf.year || '', director: wf.director.trim() })
  wf.title = ''; wf.year = null; wf.director = ''
}
</script>

<template>
  <div>
    <form class="wadd" @submit.prevent="add">
      <input v-model="wf.title" type="text" placeholder="Film yang mau ditonton" required>
      <input v-model.number="wf.year" type="number" placeholder="Tahun">
      <input v-model="wf.director" type="text" placeholder="Sutradara">
      <button class="btn">Tambah</button>
    </form>
    <div v-if="!state.watchlist.length" class="empty-note">Watchlist kosong. Catat film yang ingin kamu tonton nanti.</div>
    <div class="grid">
      <div v-for="w in state.watchlist" :key="w.id" class="wi">
        <div class="thumb" :style="art(w)"><span>{{ w.title }} <small>{{ w.year }}</small></span></div>
        <div class="acts">
          <button @click="markWatched(w)">Sudah ditonton</button>
          <button @click="removeWatch(w)">Hapus</button>
        </div>
      </div>
    </div>
  </div>
</template>
