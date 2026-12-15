<script setup>
import { computed } from 'vue'
import { state, ui, stats } from '../store'

const initial = computed(() => (state.profile.name || '?')[0].toUpperCase())

const profStyle = computed(() => {
  if (!ui.banner) return {}
  return {
    backgroundImage: `linear-gradient(to top, rgba(13, 15, 18, 0.94), rgba(13, 15, 18, 0.45)), url("${ui.banner}")`,
    backgroundSize: 'cover',
    backgroundPosition: 'center'
  }
})
</script>

<template>
  <section class="prof has-banner" :class="{ 'with-img': !!ui.banner }" :style="profStyle">
    <div class="av" :style="state.profile.avatar ? { backgroundImage: 'url(' + state.profile.avatar + ')' } : {}">
      {{ state.profile.avatar ? '' : initial }}
    </div>
    <div class="pinfo">
      <h1>{{ state.profile.name }}</h1>
      <button type="button" class="btn ghost sm" @click="ui.pdraft = true">Ubah profil</button>
      <p>{{ state.profile.bio }}</p>
      <p v-if="state.profile.loc" class="mut">{{ state.profile.loc }}</p>
    </div>
    <div class="stats">
      <div v-for="s in stats" :key="s[0]">
        <b>{{ s[1] }}</b>
        <small>{{ s[0] }}</small>
      </div>
    </div>
  </section>
</template>

<style scoped>
.prof.has-banner {
  position: relative;
  border-radius: 14px;
  padding: 24px;
  background-color: rgba(255, 255, 255, 0.02);
  overflow: hidden;
}

.prof.with-img .av,
.prof.with-img .pinfo,
.prof.with-img .stats {
  position: relative;
  z-index: 1;
}
</style>