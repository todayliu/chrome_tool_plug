<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import '../../styles/tool.css'
import { parseJwt, type JwtParseResult } from './utils/jwt'

const { t } = useI18n()

const token = ref('')
const result = ref<JwtParseResult | null>(null)
const feedback = ref<{ type: 'ok' | 'error'; text: string } | null>(null)

function showFeedback(type: 'ok' | 'error', text: string) {
  feedback.value = { type, text }
}

function runParse() {
  try {
    result.value = parseJwt(token.value)
    const expired = result.value.claims.expired
    if (expired === true) {
      showFeedback('error', t('jwt.okExpired'))
    } else if (expired === false) {
      showFeedback('ok', t('jwt.okValid'))
    } else {
      showFeedback('ok', t('jwt.ok'))
    }
  } catch (error) {
    result.value = null
    showFeedback('error', error instanceof Error ? error.message : t('jwt.parseFailed'))
  }
}

function clearAll() {
  token.value = ''
  result.value = null
  feedback.value = null
}

async function copyText(text: string, label: string) {
  if (!text) {
    showFeedback('error', t('common.nothingToCopy'))
    return
  }
  try {
    await navigator.clipboard.writeText(text)
    showFeedback('ok', t('regex.copiedLabel', { label }))
  } catch {
    showFeedback('error', t('common.copyFailed'))
  }
}
</script>

<template>
  <section class="tool-panel">
    <header class="tool-toolbar">
      <div class="tool-toolbar-left">
        <h1 class="tool-title">{{ t('jwt.title') }}</h1>
        <p class="tool-subtitle">{{ t('jwt.subtitle') }}</p>
      </div>
      <div class="tool-toolbar-right">
        <button type="button" class="tool-btn primary" @click="runParse">{{ t('jwt.parse') }}</button>
        <button type="button" class="tool-btn ghost" @click="clearAll">{{ t('common.clear') }}</button>
      </div>
    </header>

    <div class="tool-body">
      <label class="tool-field">
        <span class="tool-label">{{ t('jwt.token') }}</span>
        <textarea
          v-model="token"
          class="tool-editor token-input"
          spellcheck="false"
          :placeholder="t('jwt.tokenPlaceholder')"
          @keydown.meta.enter.prevent="runParse"
          @keydown.ctrl.enter.prevent="runParse"
        />
      </label>

      <template v-if="result">
        <div class="tool-card">
          <div class="tool-card-head">
            <span class="tool-card-title">{{ t('jwt.claims') }}</span>
          </div>
          <dl class="tool-kv">
            <dt>{{ t('jwt.iat') }}</dt>
            <dd>{{ result.claims.issuedAt || '—' }}</dd>
            <dt>{{ t('jwt.exp') }}</dt>
            <dd>
              {{ result.claims.expiresAt || '—' }}
              <span
                v-if="result.claims.expired !== undefined"
                class="badge"
                :class="result.claims.expired ? 'bad' : 'good'"
              >
                {{ result.claims.expired ? t('jwt.expired') : t('jwt.valid') }}
              </span>
            </dd>
            <dt>{{ t('jwt.nbf') }}</dt>
            <dd>{{ result.claims.notBefore || '—' }}</dd>
            <dt>{{ t('jwt.signature') }}</dt>
            <dd>{{ result.signature || t('jwt.none') }}</dd>
          </dl>
        </div>

        <div class="tool-card">
          <div class="tool-card-head">
            <span class="tool-card-title">{{ t('jwt.header') }}</span>
            <button
              type="button"
              class="tool-btn"
              @click="copyText(result.header.json, t('jwt.header'))"
            >
              {{ t('common.copy') }}
            </button>
          </div>
          <pre class="tool-card-body">{{ result.header.json }}</pre>
        </div>

        <div class="tool-card">
          <div class="tool-card-head">
            <span class="tool-card-title">{{ t('jwt.payload') }}</span>
            <button
              type="button"
              class="tool-btn"
              @click="copyText(result.payload.json, t('jwt.payload'))"
            >
              {{ t('common.copy') }}
            </button>
          </div>
          <pre class="tool-card-body">{{ result.payload.json }}</pre>
        </div>
      </template>
    </div>

    <footer class="tool-status">
      <span class="tool-meta">{{ t('jwt.metaLocal') }}</span>
      <span v-if="feedback" class="tool-toast" :class="feedback.type">{{ feedback.text }}</span>
    </footer>
  </section>
</template>

<style scoped>
.token-input {
  min-height: 100px;
  flex: 0 0 auto;
  height: 110px;
}

.badge {
  display: inline-block;
  margin-left: 8px;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 650;
  font-family:
    'SF Pro Text',
    system-ui,
    -apple-system,
    'Segoe UI',
    sans-serif;
}

.badge.good {
  color: #047857;
  background: #d1fae5;
}

.badge.bad {
  color: #b91c1c;
  background: #fee2e2;
}
</style>
