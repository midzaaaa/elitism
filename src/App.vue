<script setup>
import { onMounted } from 'vue'
import ProfileHeader from './components/ProfileHeader.vue'
import ProfileView from './components/ProfileView.vue'
import Collage from './components/Collage.vue'
import FilmsView from './components/FilmsView.vue'
import DiaryView from './components/DiaryView.vue'
import ReviewsView from './components/ReviewsView.vue'
import WatchlistView from './components/WatchlistView.vue'
import ListsView from './components/ListsView.vue'
import LikesView from './components/LikesView.vue'
import FilmModal from './components/FilmModal.vue'
import ProfileModal from './components/ProfileModal.vue'
import { state, ui, openForm, fillPosters, importPopularFromTmdb } from './store'
import { hasKey } from './tmdb'

onMounted(async () => {
  await fillPosters()
  if (hasKey && state.films.length === 0) {
    await importPopularFromTmdb(12, 1)
  }
})

const tabs = [
  ['profil', 'Profil', ProfileView], ['kolase', 'Top 5', Collage], ['film', 'Film', FilmsView],
  ['diary', 'Diary', DiaryView], ['ulasan', 'Ulasan', ReviewsView], ['watch', 'Watchlist', WatchlistView],
  ['daftar', 'Daftar', ListsView], ['suka', 'Suka', LikesView]
]
</script>

<template>
  <header>
    <div class="logo">elitism</div>
    <button class="btn" @click="openForm()">+ Log film</button>
  </header>
  <main>
    <ProfileHeader />
    <nav class="tabs">
      <button v-for="t in tabs" :key="t[0]" :class="{ on: ui.view === t[0] }" @click="ui.view = t[0]">{{ t[1] }}</button>
    </nav>
    <component :is="tabs.find(t => t[0] === ui.view)[2]" />
  </main>
  <footer v-if="hasKey" class="tm">Data film dan poster dari TMDB. Aplikasi ini memakai API TMDB tetapi tidak didukung atau disertifikasi oleh TMDB.</footer>
  <FilmModal v-if="ui.draft" />
  <ProfileModal v-if="ui.pdraft" />
</template>