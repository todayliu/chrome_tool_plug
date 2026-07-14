<script setup lang="ts">
defineProps<{
  title: string
}>()
</script>

<template>
  <section class="page">
    <h1>{{ title }}</h1>
    <p>功能开发中</p>
  </section>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 6px;
  color: var(--text-muted);
}

.page h1 {
  margin: 0;
  font-size: 15px;
  font-weight: 650;
  color: var(--text-strong);
}

.page p {
  margin: 0;
  font-size: 12px;
}
</style>
