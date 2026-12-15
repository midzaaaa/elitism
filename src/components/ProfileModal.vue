<script setup>
import { reactive, ref } from 'vue'
import { crop } from '../utils'
import { state, ui, readBannerFile, setBanner, clearBanner } from '../store'

const p = reactive({ ...state.profile })
const bannerDraft = ref(ui.banner || '')
const bannerCleared = ref(false)

const pickAv = e => {
  const f = e.target.files[0]
  if (f) crop(f, 200, 200, u => { p.avatar = u })
}

async function pickBanner(e) {
  const f = e.target.files?.[0]
  if (!f) return
  try {
    const dataUrl = await readBannerFile(f)
    bannerDraft.value = dataUrl
    bannerCleared.value = false
  } catch (err) {
    console.error('Gagal memuat banner:', err)
    alert('Gagal memuat gambar banner. Coba pilih file gambar lain.')
  } finally {
    e.target.value = ''
  }
}

function removeBannerDraft() {
  bannerDraft.value = ''
  bannerCleared.value = true
}

function save() {
  Object.assign(state.profile, p)
  if (bannerDraft.value) {
    setBanner(bannerDraft.value)
  } else if (bannerCleared.value) {
    clearBanner()
  }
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

      <div class="banner-field">
        <label>Banner profil</label>
        <div
          v-if="bannerDraft"
          class="banner-preview"
          :style="{ backgroundImage: 'url(' + bannerDraft + ')' }"
        ></div>
        <div class="banner-row">
          <input type="file" accept="image/*" @change="pickBanner">
          <button v-if="bannerDraft" type="button" class="btn ghost sm" @click="removeBannerDraft">
            Hapus banner
          </button>
        </div>
      </div>

      <div class="row3">
        <button class="btn ghost" @click="ui.pdraft = false">Batal</button>
        <button class="btn" @click="save">Simpan</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.banner-field {
  display: grid;
  gap: 8px;
  margin-top: 10px;
}

.banner-preview {
  width: 100%;
  height: 76px;
  border-radius: 10px;
  background-size: cover;
  background-position: center;
  border: 1px solid rgba(255, 255, 255, 0.14);
}

.banner-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
</style>