import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  // Chrome 扩展环境用 hash 路由，避免 chrome-extension:// 路径问题
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      redirect: '/api',
    },
    {
      path: '/api',
      name: 'api',
      component: () => import('../views/api/index.vue'),
      meta: { title: 'API 请求' },
    },
    {
      path: '/json',
      name: 'json',
      component: () => import('../views/json/index.vue'),
      meta: { title: 'JSON 格式化' },
    },
  ],
})

export default router
