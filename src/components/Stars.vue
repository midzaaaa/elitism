<script setup>
defineProps({ v: { type: Number, default: 0 } })
</script>

<template>
  <span class="stars" :style="{ '--p': (v / 5 * 100) + '%' }">★★★★★</span>
</template>
