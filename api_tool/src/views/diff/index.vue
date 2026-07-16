<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import '../../styles/tool.css'
import { diffLines, summarizeDiff } from './utils/diff'

const { t } = useI18n()

const left = ref('')
const right = ref('')

const lines = computed(() => diffLines(left.value, right.value))
const summary = computed(() => summarizeDiff(lines.value))

function swap() {
  const tmp = left.value
  left.value = right.value
  right.value = tmp
}

function clearAll() {
  left.value = ''
  right.value = ''
}
</script>

<template>
  <section class="tool-panel">
    <header class="tool-toolbar">
      <div class="tool-toolbar-left">
        <h1 class="tool-title">{{ t('diff.title') }}</h1>
        <p class="tool-subtitle">{{ t('diff.subtitle') }}</p>
      </div>
      <div class="tool-toolbar-right">
        <button type="button" class="tool-btn" @click="swap">{{ t('diff.swap') }}</button>
        <button type="button" class="tool-btn ghost" @click="clearAll">{{ t('common.clear') }}</button>
      </div>
    </header>

    <div class="tool-body">
      <div class="editors">
        <label class="tool-field">
          <span class="tool-label">{{ t('diff.left') }}</span>
          <textarea v-model="left" class="tool-editor editor" spellcheck="false" />
        </label>
        <label class="tool-field">
          <span class="tool-label">{{ t('diff.right') }}</span>
          <textarea v-model="right" class="tool-editor editor" spellcheck="false" />
        </label>
      </div>

      <div class="tool-card">
        <div class="tool-card-head">
          <span class="tool-card-title">{{ t('diff.result') }}</span>
          <span class="summary">
            <span class="add">+{{ summary.add }}</span>
            <span class="remove">-{{ summary.remove }}</span>
            <span class="equal">={{ summary.equal }}</span>
          </span>
        </div>
        <div class="diff-list">
          <div
            v-for="(line, idx) in lines"
            :key="idx"
            class="diff-line"
            :class="line.kind"
          >
            <span class="no">{{ line.leftNo ?? '' }}</span>
            <span class="no">{{ line.rightNo ?? '' }}</span>
            <span class="sign">{{ line.kind === 'add' ? '+' : line.kind === 'remove' ? '-' : ' ' }}</span>
            <code>{{ line.text || ' ' }}</code>
          </div>
        </div>
      </div>
    </div>

    <footer class="tool-status">
      <span class="tool-meta">{{ t('diff.metaLegend') }}</span>
    </footer>
  </section>
</template>

<style scoped>
.editors {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex-shrink: 0;
}

.editor {
  height: 120px;
  min-height: 120px;
  flex: none;
}

.summary {
  display: inline-flex;
  gap: 10px;
  font-size: 12px;
  font-weight: 700;
}

.summary .add { color: #059669; }
.summary .remove { color: #dc2626; }
.summary .equal { color: var(--text-muted); }

.diff-list {
  max-height: none;
  overflow: visible;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
}

.diff-line {
  display: grid;
  grid-template-columns: 36px 36px 16px 1fr;
  gap: 6px;
  padding: 3px 10px;
  line-height: 1.45;
  white-space: pre-wrap;
  word-break: break-word;
}

.diff-line.equal { background: #fff; color: var(--text); }
.diff-line.add { background: #ecfdf5; color: #047857; }
.diff-line.remove { background: #fef2f2; color: #b91c1c; }

.no {
  color: var(--text-muted);
  text-align: right;
}

.sign {
  font-weight: 700;
}

code {
  font: inherit;
  color: inherit;
}
</style>
