<script setup>
import Stars from './Stars.vue'
import { art } from '../utils'
import { state, diary, openForm } from '../store'
</script>

<template>
  <div>
    <div v-if="!state.films.length" class="empty-note">Diary masih kosong. Catat film pertamamu.</div>
    <section v-for="g in diary" :key="g.k">
      <div class="mon">{{ g.label }}</div>
      <button v-for="f in g.items" :key="f.id" class="dr" @click="openForm(f)">
        <span class="d">{{ +f.date.slice(8) }}</span>
        <span class="thumb" :style="art(f)"></span>
        <span><b>{{ f.title }}</b> <span class="sub">{{ f.year }}</span></span>
        <Stars :v="f.rating" />
        <span style="color:var(--ac)">{{ f.liked ? '♥' : '' }}</span>
      </button>
    </section>
  </div>
</template>
