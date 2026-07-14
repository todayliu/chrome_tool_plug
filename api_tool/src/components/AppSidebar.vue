<script setup lang="ts">
import { NAV_ITEMS, type NavKey } from '../types/nav'

const logoUrl = '/icons/icon48.png'

const iconPaths: Record<NavKey, string> = {
  api: 'M4 7h6M14 7h6M7 4v6M17 4v6M4 17h6M14 17h6M7 14v6M17 14v6',
  json: 'M8 6H5.5A1.5 1.5 0 0 0 4 7.5v9A1.5 1.5 0 0 0 5.5 18H8M16 6h2.5A1.5 1.5 0 0 1 20 7.5v9a1.5 1.5 0 0 1-1.5 1.5H16M9.5 12h5',
  base64: 'M4 8h4M4 12h6M4 16h3M12 7.5h8v9h-8z',
  url: 'M10 14a5 5 0 0 1 0-7l1.5-1.5a5 5 0 0 1 7 7L17 14M14 10a5 5 0 0 1 0 7L12.5 18.5a5 5 0 0 1-7-7L7 10',
  timestamp: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  jwt: 'M12 3l7 4v5c0 4.5-3 8.2-7 9.5C8 20.2 5 16.5 5 12V7l7-4z',
}
</script>

<template>
  <aside class="sidebar">
    <div class="brand">
      <img class="brand-logo" :src="logoUrl" alt="" />
      <div class="brand-text">
        <span class="brand-name">API Tool</span>
        <span class="brand-sub">开发者工具</span>
      </div>
    </div>

    <nav class="nav" aria-label="功能导航">
      <RouterLink
        v-for="item in NAV_ITEMS"
        :key="item.key"
        :to="item.to"
        class="nav-item"
        active-class="active"
      >
        <span class="nav-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              :d="iconPaths[item.key]"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </span>
        <span class="nav-copy">
          <span class="nav-label">{{ item.label }}</span>
          <span class="nav-desc">{{ item.description }}</span>
        </span>
      </RouterLink>
    </nav>
  </aside>
</template>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  width: 220px;
  flex-shrink: 0;
  height: 100%;
  padding: 16px 12px;
  border-right: 1px solid var(--border);
  background: var(--sidebar-bg);
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 8px 18px;
  flex-shrink: 0;
}

.brand-logo {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
}

.brand-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.brand-name {
  font-size: 15px;
  font-weight: 650;
  color: var(--text-strong);
  letter-spacing: -0.02em;
}

.brand-sub {
  font-size: 11px;
  color: var(--text-muted);
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow-y: auto;
  min-height: 0;
  padding-bottom: 8px;
}

.nav-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  padding: 10px 10px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--text);
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition:
    background 0.15s ease,
    color 0.15s ease;
}

.nav-item:hover {
  background: var(--nav-hover);
}

.nav-item.active {
  background: var(--nav-active-bg);
  color: var(--accent);
}

.nav-icon {
  display: inline-flex;
  width: 20px;
  height: 20px;
  margin-top: 1px;
  flex-shrink: 0;
}

.nav-icon svg {
  width: 100%;
  height: 100%;
}

.nav-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.nav-label {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.3;
  color: inherit;
}

.nav-desc {
  font-size: 11px;
  line-height: 1.35;
  color: var(--text-muted);
}

.nav-item.active .nav-desc {
  color: color-mix(in srgb, var(--accent) 70%, var(--text-muted));
}
</style>
