<script setup>
import Stars from './Stars.vue'
import { art, fmt } from '../utils'
import { state, ui, reviews, openForm, toTop, removeFilm } from '../store'
</script>

<template>
  <div>
    <div v-if="!reviews.length" class="empty-note">Belum ada ulasan. Tulis ulasan saat mencatat film.</div>
    <article v-for="f in reviews" :key="f.id" class="entry">
      <div class="thumb" :style="art(f)"><span v-if="!f.poster">{{ f.title }}</span></div>
      <div>
        <h4>{{ f.title }} <span class="sub">{{ f.year }}</span></h4>
        <div class="sub">{{ f.director }}<span v-if="f.director"> – </span>ditonton {{ fmt(f.date) }}</div>
        <div><Stars :v="f.rating" /> <span v-if="f.liked" style="color:var(--ac)">♥</span></div>
        <p>{{ f.review }}</p>
      </div>
      <div class="acts">
        <button @click="openForm(f)">Ubah</button>
        <button @click="toTop(f)">{{ state.top.includes(f.id) ? 'Sudah di Top 5' : 'Masuk Top 5' }}</button>
        <button @click="removeFilm(f)">{{ ui.confirmId === f.id ? 'Yakin hapus?' : 'Hapus' }}</button>
      </div>
    </article>
  </div>
</template>
