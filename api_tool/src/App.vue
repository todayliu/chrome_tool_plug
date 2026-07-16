<script setup lang="ts">
import AppSidebar from './components/AppSidebar.vue'
</script>

<template>
  <div class="app">
    <AppSidebar />
    <main class="main">
      <div class="main-view">
        <RouterView />
      </div>
    </main>
  </div>
</template>
