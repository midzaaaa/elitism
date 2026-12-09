<script setup>
import { ref } from 'vue'
import { art } from '../utils'
import { state, ui, byId, newList, delList } from '../store'

const name = ref('')
function create() {
  if (!name.value.trim()) return
  newList(name.value.trim())
  name.value = ''
}
function add(l, e) {
  if (e.target.value) l.items.push(e.target.value)
  e.target.value = ''
}
</script>

<template>
  <div>
    <form class="wadd" @submit.prevent="create">
      <input v-model="name" type="text" placeholder="Nama daftar baru, misalnya Film untuk malam hujan" required style="flex:1;min-width:220px">
      <button class="btn">Buat daftar</button>
    </form>
    <div v-if="!state.lists.length" class="empty-note">Belum ada daftar. Kelompokkan filmmu sesuai tema.</div>
    <section v-for="l in state.lists" :key="l.id" class="lst">
      <div class="top">
        <h4>{{ l.name }}</h4>
        <span class="mut">{{ l.items.length }} film</span>
        <select @change="add(l, $event)">
          <option value="">Tambah film</option>
          <option v-for="f in state.films.filter(x => !l.items.includes(x.id))" :key="f.id" :value="f.id">{{ f.title }}</option>
        </select>
        <button class="btn danger sm" @click="delList(l)">{{ ui.confirmId === l.id ? 'Yakin?' : 'Hapus' }}</button>
      </div>
      <div class="grid sm">
        <div v-for="id in l.items.filter(byId)" :key="id" class="li">
          <div class="thumb" :style="art(byId(id))" :title="byId(id).title"><span v-if="!byId(id).poster">{{ byId(id).title }}</span></div>
          <button class="x" aria-label="Keluarkan dari daftar" @click="l.items = l.items.filter(x => x !== id)">×</button>
        </div>
      </div>
    </section>
  </div>
</template>
