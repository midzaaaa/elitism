<script setup>
import { ref, computed } from 'vue'
import FilmGrid from './FilmGrid.vue'
import { byDate } from '../utils'
import { state } from '../store'

const q = ref('')
const sort = ref('new')
const list = computed(() => {
  const k = q.value.trim().toLowerCase()
  const a = state.films.filter(f => !k || (f.title + ' ' + f.director).toLowerCase().includes(k))
  if (sort.value === 'new') return byDate(a)
  if (sort.value === 'rate') return [...a].sort((x, y) => y.rating - x.rating)
  return [...a].sort((x, y) => x.title.localeCompare(y.title))
})
</script>

<template>
  <div>
    <div class="tools">
      <input v-model="q" type="text" placeholder="Cari judul atau sutradara">
      <select v-model="sort">
        <option value="new">Terbaru ditonton</option>
        <option value="rate">Rating tertinggi</option>
        <option value="az">Judul A–Z</option>
      </select>
    </div>
    <div v-if="!list.length" class="empty-note">Tidak ada film yang cocok.</div>
    <FilmGrid :items="list" />
  </div>
</template>
