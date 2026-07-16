<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import '../../styles/tool.css'
import { hashText, hmacText, type HashAlgo } from './utils/hash'

const { t } = useI18n()

const mode = ref<'hash' | 'hmac'>('hash')
const algo = ref<HashAlgo>('SHA-256')
const input = ref('')
const secret = ref('')
const output = ref('')
const feedback = ref<{ type: 'ok' | 'error'; text: string } | null>(null)

function showFeedback(type: 'ok' | 'error', text: string) {
  feedback.value = { type, text }
}

async function run() {
  if (!input.value) {
    showFeedback('error', t('hash.needInput'))
    return
  }
  try {
    if (mode.value === 'hash') {
      output.value = await hashText(algo.value, input.value)
      showFeedback('ok', t('hash.hashDone', { algo: algo.value }))
      return
    }
    if (algo.value === 'MD5') {
      showFeedback('error', t('hash.md5NotForHmac'))
      return
    }
    if (!secret.value) {
      showFeedback('error', t('hash.needSecret'))
      return
    }
    output.value = await hmacText(algo.value, secret.value, input.value)
    showFeedback('ok', t('hash.hmacDone', { algo: algo.value }))
  } catch (error) {
    showFeedback('error', error instanceof Error ? error.message : t('hash.failed'))
  }
}

function clearAll() {
  input.value = ''
  secret.value = ''
  output.value = ''
  feedback.value = null
}

async function copyOutput() {
  if (!output.value) {
    showFeedback('error', t('common.nothingToCopy'))
    return
  }
  try {
    await navigator.clipboard.writeText(output.value)
    showFeedback('ok', t('common.copied'))
  } catch {
    showFeedback('error', t('common.copyFailed'))
  }
}
</script>

<template>
  <section class="tool-panel">
    <header class="tool-toolbar">
      <div class="tool-toolbar-left">
        <h1 class="tool-title">{{ t('hash.title') }}</h1>
        <p class="tool-subtitle">{{ t('hash.subtitle') }}</p>
      </div>
      <div class="tool-toolbar-right">
        <select v-model="mode" class="tool-select">
          <option value="hash">Hash</option>
          <option value="hmac">HMAC</option>
        </select>
        <select v-model="algo" class="tool-select">
          <option value="MD5">MD5</option>
          <option value="SHA-1">SHA-1</option>
          <option value="SHA-256">SHA-256</option>
        </select>
        <button type="button" class="tool-btn primary" @click="run">{{ t('hash.compute') }}</button>
        <button type="button" class="tool-btn" @click="copyOutput">{{ t('common.copy') }}</button>
        <button type="button" class="tool-btn ghost" @click="clearAll">{{ t('common.clear') }}</button>
      </div>
    </header>

    <div class="tool-body">
      <label v-if="mode === 'hmac'" class="tool-field">
        <span class="tool-label">{{ t('hash.secret') }}</span>
        <input v-model="secret" class="tool-input" :placeholder="t('hash.secretPlaceholder')" spellcheck="false" />
      </label>
      <label class="tool-field grow">
        <span class="tool-label">{{ t('common.input') }}</span>
        <textarea v-model="input" class="tool-editor" spellcheck="false" :placeholder="t('hash.inputPlaceholder')" />
      </label>
      <label class="tool-field">
        <span class="tool-label">{{ t('hash.resultHex') }}</span>
        <textarea v-model="output" class="tool-editor result" readonly spellcheck="false" :placeholder="t('hash.resultPlaceholder')" />
      </label>
    </div>

    <footer class="tool-status">
      <span class="tool-meta">{{ t('hash.metaHmac') }}</span>
      <span v-if="feedback" class="tool-toast" :class="feedback.type">{{ feedback.text }}</span>
    </footer>
  </section>
</template>

<style scoped>
.result {
  min-height: 72px;
  height: 88px;
  flex: none;
}
</style>
