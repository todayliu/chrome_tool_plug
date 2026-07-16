import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import { i18n, initLocale } from './i18n'

async function bootstrap() {
  const locale = await initLocale()
  document.documentElement.lang = locale

  createApp(App).use(i18n).use(router).mount('#app')
}

void bootstrap()
