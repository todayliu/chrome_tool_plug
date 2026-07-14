<script setup lang="ts">
import { computed, ref } from 'vue'
import { compressJson, formatJson, tryParseJson } from './utils/json'

const source = ref('')
const indent = ref(2)
const feedback = ref<{ type: 'ok' | 'error'; text: string } | null>(null)

const charCount = computed(() => source.value.length)
const lineCount = computed(() => (source.value ? source.value.split(/\r\n|\r|\n/).length : 0))

function showFeedback(type: 'ok' | 'error', text: string) {
  // 提示常驻，直到下一次操作（格式化/压缩/复制/清空）再覆盖或清除
  feedback.value = { type, text }
}

function runFormat() {
  const result = tryParseJson(source.value)
  if (!result.ok) {
    showFeedback('error', result.message)
    return
  }
  try {
    source.value = formatJson(source.value.trim(), indent.value)
    showFeedback('ok', '已格式化')
  } catch (error) {
    showFeedback('error', error instanceof Error ? error.message : '格式化失败')
  }
}

function runCompress() {
  const result = tryParseJson(source.value)
  if (!result.ok) {
    showFeedback('error', result.message)
    return
  }
  try {
    source.value = compressJson(source.value.trim())
    showFeedback('ok', '已压缩')
  } catch (error) {
    showFeedback('error', error instanceof Error ? error.message : '压缩失败')
  }
}

function clearAll() {
  source.value = ''
  feedback.value = null
}

async function copyResult() {
  if (!source.value.trim()) {
    showFeedback('error', '没有可复制的内容')
    return
  }
  try {
    await navigator.clipboard.writeText(source.value)
    showFeedback('ok', '已复制到剪贴板')
  } catch {
    showFeedback('error', '复制失败，请手动选择复制')
  }
}
</script>

<template>
  <section class="json-panel">
    <header class="toolbar">
      <div class="toolbar-left">
        <h1 class="title">JSON 格式化</h1>
        <p class="subtitle">粘贴 JSON，一键美化或压缩</p>
      </div>
      <div class="toolbar-right">
        <label class="indent">
          <span>缩进</span>
          <select v-model.number="indent">
            <option :value="2">2 空格</option>
            <option :value="4">4 空格</option>
          </select>
        </label>
        <button type="button" class="btn primary" @click="runFormat">格式化</button>
        <button type="button" class="btn" @click="runCompress">压缩</button>
        <button type="button" class="btn" @click="copyResult">复制</button>
        <button type="button" class="btn ghost" @click="clearAll">清空</button>
      </div>
    </header>

    <div class="editor-wrap">
      <textarea
        v-model="source"
        class="editor"
        spellcheck="false"
        placeholder='支持标准 JSON，也支持 key 不带引号：&#10;{name:"张三",age:18}'
      />
    </div>

    <footer class="status">
      <span class="meta">{{ lineCount }} 行 · {{ charCount }} 字符</span>
      <span
        v-if="feedback"
        class="toast"
        :class="feedback.type"
      >
        {{ feedback.text }}
      </span>
    </footer>
  </section>
</template>

<style scoped>
.json-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.toolbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px 12px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.toolbar-left {
  min-width: 0;
}

.title {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
  color: var(--text-strong);
  letter-spacing: -0.02em;
}

.subtitle {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--text-muted);
}

.toolbar-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

.indent {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-right: 4px;
  font-size: 12px;
  color: var(--text-muted);
}

.indent select {
  height: 30px;
  padding: 0 8px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: #fff;
  color: var(--text-strong);
  outline: none;
}

.indent select:focus {
  border-color: color-mix(in srgb, var(--accent) 55%, var(--border));
}

.btn {
  height: 30px;
  padding: 0 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: #fff;
  color: var(--text-strong);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease;
}

.btn:hover {
  background: var(--nav-hover);
}

.btn.primary {
  border-color: transparent;
  background: var(--accent);
  color: #fff;
}

.btn.primary:hover {
  background: color-mix(in srgb, var(--accent) 88%, #000);
}

.btn.ghost {
  border-color: transparent;
  background: transparent;
  color: var(--text-muted);
}

.btn.ghost:hover {
  background: var(--nav-hover);
  color: var(--text-strong);
}

.editor-wrap {
  flex: 1;
  min-height: 0;
  padding: 12px 14px;
}

.editor {
  display: block;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: 10px;
  resize: none;
  outline: none;
  background: #fbfbfc;
  color: var(--text-strong);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12.5px;
  line-height: 1.55;
  tab-size: 2;
}

.editor:focus {
  border-color: color-mix(in srgb, var(--accent) 45%, var(--border));
  background: #fff;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 16%, transparent);
}

.editor::placeholder {
  color: #c0c5ce;
}

.status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 18px 12px;
  flex-shrink: 0;
}

.meta {
  font-size: 11px;
  color: var(--text-muted);
}

.toast {
  font-size: 12px;
  font-weight: 600;
}

.toast.ok {
  color: #059669;
}

.toast.error {
  color: #dc2626;
}
</style>
