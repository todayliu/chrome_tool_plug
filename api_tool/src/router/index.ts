import { createRouter, createWebHashHistory } from 'vue-router'
import type { Component } from 'vue'
import { NAV_ITEMS } from '../types/nav'

/** 预加载全部工具页，避免 Chrome 扩展环境下变量动态 import 失败导致右侧空白 */
const viewModules = import.meta.glob<{ default: Component }>('../views/*/index.vue', {
  eager: true,
})

const router = createRouter({
  // Chrome 扩展环境用 hash 路由，避免 chrome-extension:// 路径问题
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      redirect: '/api',
    },
    ...NAV_ITEMS.map((item) => {
      const mod = viewModules[`../views/${item.key}/index.vue`]
      if (!mod?.default) {
        throw new Error(`[DevKit] missing view: ${item.key}`)
      }
      return {
        path: item.to,
        name: item.key,
        component: mod.default,
        meta: { titleKey: `nav.${item.key}` },
      }
    }),
  ],
})

export default router
