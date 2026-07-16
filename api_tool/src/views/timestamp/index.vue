<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import '../../styles/tool.css'
import {
  getLocalTimeZone,
  listTimeZones,
  formatInTimeZone,
  msToTs,
  nowDateTimeInZone,
  nowTimestamp,
  parseInTimeZone,
  parseTimestampNumber,
  tsToMs,
  type TimestampUnit,
} from './utils/timestamp'

const { t } = useI18n()

const localZone = getLocalTimeZone()
const timeZones = listTimeZones()

const tsInput = ref(nowTimestamp('s'))
const tsUnit = ref<TimestampUnit>('s')
const tsZone = ref(localZone)
const tsResult = ref('')

const dtInput = ref(nowDateTimeInZone(localZone))
const dtZone = ref(localZone)
const dtUnit = ref<TimestampUnit>('s')
const dtResult = ref('')

const feedback = ref<{ type: 'ok' | 'error'; text: string } | null>(null)

function showFeedback(type: 'ok' | 'error', text: string) {
  feedback.value = { type, text }
}

function convertTsToDate() {
  try {
    const num = parseTimestampNumber(tsInput.value)
    const ms = tsToMs(num, tsUnit.value)
    tsResult.value = formatInTimeZone(ms, tsZone.value)
    showFeedback('ok', t('timestamp.toDateOk'))
  } catch (error) {
    tsResult.value = ''
    showFeedback('error', error instanceof Error ? error.message : t('timestamp.convertFailed'))
  }
}

function convertDateToTs() {
  try {
    const ms = parseInTimeZone(dtInput.value, dtZone.value)
    dtResult.value = msToTs(ms, dtUnit.value)
    showFeedback('ok', t('timestamp.toTsOk'))
  } catch (error) {
    dtResult.value = ''
    showFeedback('error', error instanceof Error ? error.message : t('timestamp.convertFailed'))
  }
}
</script>

<template>
  <section class="tool-panel">
    <header class="tool-toolbar">
      <div class="tool-toolbar-left">
        <h1 class="tool-title">{{ t('timestamp.title') }}</h1>
        <p class="tool-subtitle">{{ t('timestamp.subtitle') }}</p>
      </div>
    </header>

    <div class="tool-body blocks">
      <section class="block">
        <h2 class="block-title">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          {{ t('timestamp.tsToDate') }}
        </h2>
        <div class="row">
          <input
            v-model="tsInput"
            class="field grow"
            :placeholder="t('timestamp.timestamp')"
            @keydown.enter.prevent="convertTsToDate"
          />
          <select v-model="tsUnit" class="field unit">
            <option value="s">{{ t('timestamp.seconds') }}</option>
            <option value="ms">{{ t('timestamp.millis') }}</option>
          </select>
        </div>
        <div class="row">
          <button type="button" class="convert" @click="convertTsToDate">{{ t('timestamp.convert') }}</button>
        </div>
        <div class="row">
          <input
            class="field grow"
            :value="tsResult"
            readonly
            :placeholder="t('timestamp.convertResult')"
          />
          <select v-model="tsZone" class="field zone">
            <option v-for="z in timeZones" :key="z.id" :value="z.id">{{ z.label }}</option>
          </select>
        </div>
      </section>

      <section class="block">
        <h2 class="block-title">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M7 3v2M17 3v2M4 9h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          {{ t('timestamp.dateToTs') }}
        </h2>
        <div class="row">
          <input
            v-model="dtInput"
            class="field grow"
            placeholder="YYYY-MM-DD HH:mm:ss"
            @keydown.enter.prevent="convertDateToTs"
          />
          <select v-model="dtZone" class="field zone">
            <option v-for="z in timeZones" :key="z.id" :value="z.id">{{ z.label }}</option>
          </select>
        </div>
        <div class="row">
          <button type="button" class="convert" @click="convertDateToTs">{{ t('timestamp.convert') }}</button>
        </div>
        <div class="row">
          <input
            class="field grow"
            :value="dtResult"
            readonly
            :placeholder="t('timestamp.convertResult')"
          />
          <select v-model="dtUnit" class="field unit">
            <option value="s">{{ t('timestamp.seconds') }}</option>
            <option value="ms">{{ t('timestamp.millis') }}</option>
          </select>
        </div>
      </section>
    </div>

    <footer class="tool-status">
      <span class="tool-meta">{{ t('timestamp.dateFormat') }}</span>
      <span v-if="feedback" class="tool-toast" :class="feedback.type">{{ feedback.text }}</span>
    </footer>
  </section>
</template>

<style scoped>
.blocks {
  gap: 20px;
}

.block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.block-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 14px;
  font-weight: 650;
  color: var(--text-strong);
}

.block-title svg {
  width: 18px;
  height: 18px;
  color: var(--accent);
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.field {
  height: 36px;
  padding: 0 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  outline: none;
  background: #fff;
  color: var(--text-strong);
  font-size: 13px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.field.grow {
  flex: 1 1 140px;
  min-width: 120px;
}

.field.unit {
  flex: 0 0 auto;
  min-width: 96px;
}

.field.zone {
  flex: 1 1 220px;
  min-width: 180px;
  max-width: 100%;
}

.field:focus {
  border-color: color-mix(in srgb, var(--accent) 45%, var(--border));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 16%, transparent);
}

.field[readonly] {
  background: var(--tool-editor-bg);
  color: var(--text);
}

.convert {
  height: 36px;
  padding: 0 16px;
  border: 0;
  border-radius: 8px;
  background: #1f2937;
  color: #fff;
  font-size: 13px;
  font-weight: 650;
  cursor: pointer;
  flex: 0 0 auto;
}

.convert:hover {
  background: #111827;
}
</style>
