<script setup>
import Stars from './Stars.vue'
import { art } from '../utils'
import { openForm } from '../store'
defineProps({ items: Array })
</script>

<template>
  <div class="grid">
    <button v-for="f in items" :key="f.id" class="gi" :title="f.title" @click="openForm(f)">
      <div class="thumb" :style="art(f)"><span v-if="!f.poster">{{ f.title }}</span></div>
      <div class="gm"><Stars :v="f.rating" /><span v-if="f.liked">♥</span></div>
    </button>
  </div>
</template>
