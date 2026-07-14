import { createRouter, createWebHashHistory } from 'vue-router'
import { NAV_ITEMS } from '../types/nav'

const router = createRouter({
  // Chrome 扩展环境用 hash 路由，避免 chrome-extension:// 路径问题
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      redirect: '/api',
    },
    ...NAV_ITEMS.map((item) => ({
      path: item.to,
      name: item.key,
      component: () => import(`../views/${item.key}/index.vue`),
      meta: { title: item.label },
    })),
  ],
})

export default router
