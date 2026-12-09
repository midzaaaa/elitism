<script setup>
import FilmGrid from './FilmGrid.vue'
import { likes } from '../store'
</script>

<template>
  <div>
    <div v-if="!likes.length" class="empty-note">Belum ada film yang disuka. Centang “Suka film ini” saat mencatat.</div>
    <FilmGrid :items="likes" />
  </div>
</template>
