<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import '../../styles/tool.css'
import { decodeBase64, encodeBase64 } from './utils/base64'

const { t } = useI18n()

const input = ref('')
const output = ref('')
const feedback = ref<{ type: 'ok' | 'error'; text: string } | null>(null)

const charCount = computed(() => input.value.length)

function showFeedback(type: 'ok' | 'error', text: string) {
  feedback.value = { type, text }
}

function runEncode() {
  if (!input.value) {
    showFeedback('error', t('base64.needText'))
    return
  }
  try {
    output.value = encodeBase64(input.value)
    showFeedback('ok', t('base64.encoded'))
  } catch (error) {
    showFeedback('error', error instanceof Error ? error.message : t('base64.encodeFailed'))
  }
}

function runDecode() {
  try {
    output.value = decodeBase64(input.value)
    showFeedback('ok', t('base64.decoded'))
  } catch (error) {
    showFeedback('error', error instanceof Error ? error.message : t('base64.decodeFailed'))
  }
}

function swap() {
  if (!output.value) {
    showFeedback('error', t('base64.nothingToSwap'))
    return
  }
  input.value = output.value
  output.value = ''
  feedback.value = null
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
        <h1 class="tool-title">{{ t('base64.title') }}</h1>
        <p class="tool-subtitle">{{ t('base64.subtitle') }}</p>
      </div>
      <div class="tool-toolbar-right">
        <button type="button" class="tool-btn primary" @click="runEncode">{{ t('base64.encode') }}</button>
        <button type="button" class="tool-btn" @click="runDecode">{{ t('base64.decode') }}</button>
        <button type="button" class="tool-btn" @click="swap">{{ t('base64.resultToInput') }}</button>
        <button type="button" class="tool-btn" @click="copyOutput">{{ t('base64.copyResult') }}</button>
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
            :placeholder="t('base64.inputPlaceholder')"
          />
        </label>
        <label class="tool-field grow">
          <span class="tool-label">{{ t('common.output') }}</span>
          <textarea
            v-model="output"
            class="tool-editor"
            spellcheck="false"
            readonly
            :placeholder="t('base64.outputPlaceholder')"
          />
        </label>
      </div>
    </div>

    <footer class="tool-status">
      <span class="tool-meta">{{ t('base64.inputChars', { n: charCount }) }}</span>
      <span v-if="feedback" class="tool-toast" :class="feedback.type">{{ feedback.text }}</span>
    </footer>
  </section>
</template>
