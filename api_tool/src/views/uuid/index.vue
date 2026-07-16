<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import '../../styles/tool.css'
import {
  createUuids,
  randomStrings,
  type CharsetKey,
} from './utils/random'

const { t } = useI18n()

const tab = ref<'uuid' | 'random'>('uuid')
const uuidCount = ref(5)
const uuidVersion = ref<'v4' | 'nil'>('v4')
const randomCount = ref(5)
const randomLength = ref(16)
const sets = ref<Record<CharsetKey, boolean>>({
  lower: true,
  upper: true,
  num: true,
  hex: false,
  symbol: false,
})
const output = ref('')
const feedback = ref<{ type: 'ok' | 'error'; text: string } | null>(null)

const activeSets = computed(() =>
  (Object.keys(sets.value) as CharsetKey[]).filter((k) => sets.value[k]),
)

function showFeedback(type: 'ok' | 'error', text: string) {
  feedback.value = { type, text }
}

function generate() {
  try {
    if (tab.value === 'uuid') {
      output.value = createUuids(uuidCount.value, uuidVersion.value).join('\n')
      showFeedback('ok', t('uuid.uuidDone', { n: uuidCount.value }))
      return
    }
    if (!activeSets.value.length) {
      showFeedback('error', t('uuid.needCharset'))
      return
    }
    output.value = randomStrings(
      randomCount.value,
      randomLength.value,
      activeSets.value,
    ).join('\n')
    showFeedback('ok', t('uuid.randomDone', { n: randomCount.value }))
  } catch (error) {
    showFeedback('error', error instanceof Error ? error.message : t('uuid.failed'))
  }
}

function clearAll() {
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

generate()
</script>

<template>
  <section class="tool-panel">
    <header class="tool-toolbar">
      <div class="tool-toolbar-left">
        <h1 class="tool-title">{{ t('uuid.title') }}</h1>
        <p class="tool-subtitle">{{ t('uuid.subtitle') }}</p>
      </div>
      <div class="tool-toolbar-right">
        <button type="button" class="tool-btn" :class="{ primary: tab === 'uuid' }" @click="tab = 'uuid'">
          UUID
        </button>
        <button type="button" class="tool-btn" :class="{ primary: tab === 'random' }" @click="tab = 'random'">
          {{ t('uuid.random') }}
        </button>
        <button type="button" class="tool-btn primary" @click="generate">{{ t('uuid.generate') }}</button>
        <button type="button" class="tool-btn" @click="copyOutput">{{ t('common.copy') }}</button>
        <button type="button" class="tool-btn ghost" @click="clearAll">{{ t('common.clear') }}</button>
      </div>
    </header>

    <div class="tool-body">
      <div v-if="tab === 'uuid'" class="controls">
        <label class="tool-field">
          <span class="tool-label">{{ t('uuid.count') }}</span>
          <input v-model.number="uuidCount" class="tool-input" type="number" min="1" max="200" />
        </label>
        <label class="tool-field">
          <span class="tool-label">{{ t('uuid.version') }}</span>
          <select v-model="uuidVersion" class="tool-select wide">
            <option value="v4">UUID v4</option>
            <option value="nil">Nil UUID</option>
          </select>
        </label>
      </div>

      <div v-else class="controls">
        <label class="tool-field">
          <span class="tool-label">{{ t('uuid.count') }}</span>
          <input v-model.number="randomCount" class="tool-input" type="number" min="1" max="200" />
        </label>
        <label class="tool-field">
          <span class="tool-label">{{ t('uuid.length') }}</span>
          <input v-model.number="randomLength" class="tool-input" type="number" min="1" max="1024" />
        </label>
        <div class="sets">
          <label v-for="(on, key) in sets" :key="key" class="set">
            <input v-model="sets[key]" type="checkbox" />
            {{ key }}
          </label>
        </div>
      </div>

      <label class="tool-field grow">
        <span class="tool-label">{{ t('uuid.result') }}</span>
        <textarea v-model="output" class="tool-editor" readonly spellcheck="false" />
      </label>
    </div>

    <footer class="tool-status">
      <span class="tool-meta">{{ t('uuid.metaCrypto') }}</span>
      <span v-if="feedback" class="tool-toast" :class="feedback.type">{{ feedback.text }}</span>
    </footer>
  </section>
</template>

<style scoped>
.controls {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  flex-shrink: 0;
}

.wide {
  width: 100%;
  height: 36px;
}

.sets {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  gap: 10px 14px;
}

.set {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--text);
}

@media (max-width: 720px) {
  .controls {
    grid-template-columns: 1fr;
  }
}
</style>
