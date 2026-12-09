<script setup>
import FilmGrid from './FilmGrid.vue'
import { art } from '../utils'
import { state, ui, favs, recent, hist, avg, openForm } from '../store'
</script>

<template>
  <div class="cols">
    <div>
      <div class="block">
        <h3 class="sec">Film favorit <button class="lnk" @click="ui.view = 'kolase'">Atur</button></h3>
        <div class="favs">
          <template v-for="(f, i) in favs" :key="i">
            <button v-if="f" class="thumb" :style="art(f)" :title="f.title" @click="openForm(f)">
              <span v-if="!f.poster">{{ f.title }}</span>
            </button>
            <div v-else class="thumb ph"></div>
          </template>
        </div>
      </div>
      <div class="block">
        <h3 class="sec">Baru ditonton <button class="lnk" @click="ui.view = 'diary'">Diary</button></h3>
        <div v-if="!recent.length" class="mut">Belum ada film dicatat.</div>
        <FilmGrid :items="recent" />
      </div>
    </div>
    <aside>
      <div class="block">
        <h3 class="sec">Watchlist <span class="mut" style="font:400 15px Figtree">{{ state.watchlist.length }}</span></h3>
        <div class="grid sm">
          <div v-for="w in state.watchlist.slice(0, 3)" :key="w.id" class="thumb" :style="art(w)" :title="w.title"><span>{{ w.title }}</span></div>
        </div>
        <button class="lnk" style="margin-top:8px" @click="ui.view = 'watch'">Lihat semua</button>
      </div>
      <div class="block">
        <h3 class="sec">Rating</h3>
        <div class="hist">
          <div v-for="h in hist" :key="h.r" :title="h.r + ' bintang: ' + h.n + ' film'"><i :style="{ height: h.p + '%' }"></i></div>
        </div>
        <div class="hl"><span>0,5</span><span>{{ avg }} rata-rata</span><span>5</span></div>
      </div>
    </aside>
  </div>
</template>
