<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import '../../styles/tool.css'
import {
  decodeUrl,
  encodeUrl,
  parseQuery,
  type UrlEncodeMode,
} from './utils/url'

const { t } = useI18n()

const input = ref('')
const output = ref('')
const mode = ref<UrlEncodeMode>('component')
const feedback = ref<{ type: 'ok' | 'error'; text: string } | null>(null)

const queryPairs = computed(() => parseQuery(input.value))

function showFeedback(type: 'ok' | 'error', text: string) {
  feedback.value = { type, text }
}

function runEncode() {
  if (!input.value) {
    showFeedback('error', t('url.needInput'))
    return
  }
  output.value = encodeUrl(input.value, mode.value)
  showFeedback('ok', mode.value === 'uri' ? t('url.encodedUri') : t('url.encodedComponent'))
}

function runDecode() {
  try {
    output.value = decodeUrl(input.value, mode.value)
    showFeedback('ok', mode.value === 'uri' ? t('url.decodedUri') : t('url.decodedComponent'))
  } catch (error) {
    showFeedback('error', error instanceof Error ? error.message : t('url.decodeFailed'))
  }
}

function clearAll() {
  input.value = ''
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
        <h1 class="tool-title">{{ t('url.title') }}</h1>
        <p class="tool-subtitle">{{ t('url.subtitle') }}</p>
      </div>
      <div class="tool-toolbar-right">
        <select v-model="mode" class="tool-select" :title="t('common.convert')">
          <option value="component">encodeURIComponent</option>
          <option value="uri">encodeURI</option>
        </select>
        <button type="button" class="tool-btn primary" @click="runEncode">{{ t('url.encode') }}</button>
        <button type="button" class="tool-btn" @click="runDecode">{{ t('url.decode') }}</button>
        <button type="button" class="tool-btn" @click="copyOutput">{{ t('url.copyResult') }}</button>
        <button type="button" class="tool-btn ghost" @click="clearAll">{{ t('common.clear') }}</button>
      </div>
    </header>

    <div class="tool-body">
      <div class="tool-split">
        <label class="tool-field grow">
          <span class="tool-label">{{ t('common.input') }}</span>
          <textarea
            v-model="input"
            class="tool-editor"
            spellcheck="false"
            :placeholder="t('url.inputPlaceholder')"
          />
        </label>
        <label class="tool-field grow">
          <span class="tool-label">{{ t('common.output') }}</span>
          <textarea
            v-model="output"
            class="tool-editor"
            spellcheck="false"
            readonly
            :placeholder="t('url.outputPlaceholder')"
          />
        </label>
      </div>

      <div v-if="queryPairs.length" class="tool-card">
        <div class="tool-card-head">
          <span class="tool-card-title">{{ t('url.queryTitle', { n: queryPairs.length }) }}</span>
        </div>
        <dl class="tool-kv">
          <template v-for="(pair, index) in queryPairs" :key="`${pair.key}-${index}`">
            <dt>{{ pair.key || t('url.emptyKey') }}</dt>
            <dd>{{ pair.value }}</dd>
          </template>
        </dl>
      </div>
    </div>

    <footer class="tool-status">
      <span class="tool-meta">{{ mode === 'uri' ? t('url.modeUri') : t('url.modeComponent') }}</span>
      <span v-if="feedback" class="tool-toast" :class="feedback.type">{{ feedback.text }}</span>
    </footer>
  </section>
</template>
