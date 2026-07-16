<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import '../../styles/tool.css'
import { testRegex, type RegexFlags } from './utils/regex'

const { t } = useI18n()

const pattern = ref('')
const text = ref('')
const replacement = ref('')
const flags = ref<RegexFlags>({ g: true, i: false, m: false, s: false, u: false })
const feedback = ref<{ type: 'ok' | 'error'; text: string } | null>(null)

const result = computed(() =>
  testRegex(pattern.value, text.value, flags.value, replacement.value),
)

watch(result, (value) => {
  if (!pattern.value.trim()) {
    feedback.value = null
    return
  }
  if (!value.ok) {
    feedback.value = { type: 'error', text: value.message }
    return
  }
  feedback.value = {
    type: 'ok',
    text: t('regex.matchCount', { n: value.matches.length }),
  }
})

async function copyText(value: string, label: string) {
  if (!value) return
  try {
    await navigator.clipboard.writeText(value)
    feedback.value = { type: 'ok', text: t('regex.copiedLabel', { label }) }
  } catch {
    feedback.value = { type: 'error', text: t('common.copyFailed') }
  }
}

function clearAll() {
  pattern.value = ''
  text.value = ''
  replacement.value = ''
}
</script>

<template>
  <section class="tool-panel">
    <header class="tool-toolbar">
      <div class="tool-toolbar-left">
        <h1 class="tool-title">{{ t('regex.title') }}</h1>
        <p class="tool-subtitle">{{ t('regex.subtitle') }}</p>
      </div>
      <div class="tool-toolbar-right">
        <label v-for="(on, key) in flags" :key="key" class="flag">
          <input v-model="flags[key]" type="checkbox" />
          {{ key }}
        </label>
        <button type="button" class="tool-btn ghost" @click="clearAll">{{ t('common.clear') }}</button>
      </div>
    </header>

    <div class="tool-body">
      <label class="tool-field">
        <span class="tool-label">{{ t('regex.pattern') }}</span>
        <input v-model="pattern" class="tool-input" spellcheck="false" :placeholder="t('regex.patternPlaceholder')" />
      </label>
      <label class="tool-field">
        <span class="tool-label">{{ t('regex.replaceWith') }}</span>
        <input v-model="replacement" class="tool-input" spellcheck="false" :placeholder="t('regex.replacePlaceholder')" />
      </label>
      <label class="tool-field grow">
        <span class="tool-label">{{ t('regex.testText') }}</span>
        <textarea v-model="text" class="tool-editor" spellcheck="false" />
      </label>

      <div v-if="result.ok" class="tool-card">
        <div class="tool-card-head">
          <span class="tool-card-title">{{ t('regex.matchesTitle', { n: result.matches.length }) }}</span>
        </div>
        <div v-if="!result.matches.length" class="empty">{{ t('regex.noMatch') }}</div>
        <div v-else class="matches">
          <div v-for="(item, idx) in result.matches" :key="`${item.index}-${idx}`" class="match">
            <div class="match-top">
              <span>#{{ idx + 1 }} @{{ item.index }}</span>
              <code>{{ item.match }}</code>
            </div>
            <div v-if="item.groups.length" class="groups">
              <div v-for="(g, gi) in item.groups" :key="gi">${{ gi + 1 }} = {{ g }}</div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="result.ok" class="tool-card">
        <div class="tool-card-head">
          <span class="tool-card-title">{{ t('regex.replacePreview') }}</span>
          <button type="button" class="tool-btn" @click="copyText(result.replaced, t('regex.replacePreview'))">
            {{ t('common.copy') }}
          </button>
        </div>
        <pre class="tool-card-body">{{ result.replaced }}</pre>
      </div>
    </div>

    <footer class="tool-status">
      <span class="tool-meta">{{ t('regex.metaLive') }}</span>
      <span v-if="feedback" class="tool-toast" :class="feedback.type">{{ feedback.text }}</span>
    </footer>
  </section>
</template>

<style scoped>
.flag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--text-muted);
  text-transform: uppercase;
}

.matches {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
}

.match {
  padding: 8px 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--tool-editor-bg);
}

.match-top {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  font-size: 12px;
  color: var(--text-muted);
}

.match-top code {
  color: var(--text-strong);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.groups {
  margin-top: 6px;
  font-size: 12px;
  color: var(--text);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.empty {
  padding: 12px;
  font-size: 12px;
  color: var(--text-muted);
}
</style>
