<script setup>
import { computed } from 'vue'
import { state, ui, stats } from '../store'
const initial = computed(() => (state.profile.name || '?')[0].toUpperCase())
</script>

<template>
  <section class="prof">
    <div class="av" :style="state.profile.avatar ? { backgroundImage: 'url(' + state.profile.avatar + ')' } : {}">
      {{ state.profile.avatar ? '' : initial }}
    </div>
    <div class="pinfo">
      <h1>{{ state.profile.name }}</h1>
      <button class="btn ghost sm" @click="ui.pdraft = true">Ubah profil</button>
      <p>{{ state.profile.bio }}</p>
      <p v-if="state.profile.loc" class="mut">{{ state.profile.loc }}</p>
    </div>
    <div class="stats">
      <div v-for="s in stats" :key="s[0]"><b>{{ s[1] }}</b><small>{{ s[0] }}</small></div>
    </div>
  </section>
</template>
