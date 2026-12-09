<script setup>
import { reactive } from 'vue'
import { crop } from '../utils'
import { state, ui } from '../store'

const p = reactive({ ...state.profile })
const pickAv = e => {
  const f = e.target.files[0]
  if (f) crop(f, 200, 200, u => { p.avatar = u })
}
function save() {
  Object.assign(state.profile, p)
  ui.pdraft = false
}
</script>

<template>
  <div class="scrim" @click.self="ui.pdraft = false">
    <div class="modal" role="dialog" aria-modal="true">
      <h3>Ubah profil</h3>
      <label>Nama pengguna<input v-model="p.name" type="text" maxlength="24"></label>
      <label>Bio<input v-model="p.bio" type="text" maxlength="90"></label>
      <label>Lokasi<input v-model="p.loc" type="text" maxlength="40"></label>
      <div class="up">
        <div class="av" style="width:64px;height:64px;font-size:24px" :style="p.avatar ? { backgroundImage: 'url(' + p.avatar + ')' } : {}">
          {{ p.avatar ? '' : (p.name || '?')[0] }}
        </div>
        <input type="file" accept="image/*" @change="pickAv">
      </div>
      <div class="row3">
        <button class="btn ghost" @click="ui.pdraft = false">Batal</button>
        <button class="btn" @click="save">Simpan</button>
      </div>
    </div>
  </div>
</template>
