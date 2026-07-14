<script setup lang="ts">
import type { NavItem } from '../types/nav'

const logoUrl = '/icons/icon48.png'

const items: NavItem[] = [
  {
    key: 'api',
    to: '/api',
    label: 'API 请求',
    description: '发送与调试接口',
  },
  {
    key: 'json',
    to: '/json',
    label: 'JSON 格式化',
    description: '美化与压缩 JSON',
  },
]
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
        v-for="item in items"
        :key="item.key"
        :to="item.to"
        class="nav-item"
        active-class="active"
      >
        <span class="nav-icon" aria-hidden="true">
          <svg v-if="item.key === 'api'" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 7h6M14 7h6M7 4v6M17 4v6M4 17h6M14 17h6M7 14v6M17 14v6"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="none">
            <path
              d="M8 6H5.5A1.5 1.5 0 0 0 4 7.5v9A1.5 1.5 0 0 0 5.5 18H8M16 6h2.5A1.5 1.5 0 0 1 20 7.5v9a1.5 1.5 0 0 1-1.5 1.5H16M9.5 12h5"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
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
