<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import '../../styles/tool.css'
import { fromHex, fromHsl, fromRgb, type ColorModel } from './utils/color'

const { t } = useI18n()

const hexInput = ref('#FF6C37')
const rgbInput = ref('255, 108, 55')
const hslInput = ref('16, 100%, 60%')
const feedback = ref<{ type: 'ok' | 'error'; text: string } | null>(null)
const model = ref<ColorModel | null>(null)

const previewStyle = computed(() => ({
  background: model.value?.hex ?? '#ffffff',
}))

function apply(source: 'hex' | 'rgb' | 'hsl') {
  try {
    if (source === 'hex') model.value = fromHex(hexInput.value)
    if (source === 'rgb') model.value = fromRgb(rgbInput.value)
    if (source === 'hsl') model.value = fromHsl(hslInput.value)
    if (!model.value) return
    hexInput.value = model.value.hex
    rgbInput.value = `${model.value.rgb.r}, ${model.value.rgb.g}, ${model.value.rgb.b}`
    hslInput.value = `${model.value.hsl.h}, ${model.value.hsl.s}%, ${model.value.hsl.l}%`
    feedback.value = { type: 'ok', text: t('color.success') }
  } catch (error) {
    feedback.value = {
      type: 'error',
      text: error instanceof Error ? error.message : t('color.failed'),
    }
  }
}

async function copyText(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text)
    feedback.value = { type: 'ok', text: t('color.copiedLabel', { label }) }
  } catch {
    feedback.value = { type: 'error', text: t('common.copyFailed') }
  }
}

// 仅初始化 / 失焦 / 回车 / 点击转换时同步，避免输入 #fff 时被立刻展开成 #FFFFFF
apply('hex')
</script>

<template>
  <section class="tool-panel">
    <header class="tool-toolbar">
      <div class="tool-toolbar-left">
        <h1 class="tool-title">{{ t('color.title') }}</h1>
        <p class="tool-subtitle">{{ t('color.subtitle') }}</p>
      </div>
    </header>

    <div class="tool-body">
      <div class="preview" :style="previewStyle"></div>

      <label class="tool-field">
        <span class="tool-label">HEX</span>
        <div class="row">
          <input
            v-model="hexInput"
            class="tool-input"
            spellcheck="false"
            @keydown.enter.prevent="apply('hex')"
            @blur="apply('hex')"
          />
          <button type="button" class="tool-btn" @click="apply('hex')">{{ t('color.convert') }}</button>
          <button type="button" class="tool-btn" @click="copyText(hexInput, 'HEX')">{{ t('common.copy') }}</button>
        </div>
      </label>

      <label class="tool-field">
        <span class="tool-label">RGB</span>
        <div class="row">
          <input
            v-model="rgbInput"
            class="tool-input"
            spellcheck="false"
            @keydown.enter.prevent="apply('rgb')"
          />
          <button type="button" class="tool-btn" @click="apply('rgb')">{{ t('color.convert') }}</button>
          <button
            type="button"
            class="tool-btn"
            :disabled="!model"
            @click="copyText(model?.rgbCss || '', 'RGB')"
          >
            {{ t('common.copy') }}
          </button>
        </div>
      </label>

      <label class="tool-field">
        <span class="tool-label">HSL</span>
        <div class="row">
          <input
            v-model="hslInput"
            class="tool-input"
            spellcheck="false"
            @keydown.enter.prevent="apply('hsl')"
          />
          <button type="button" class="tool-btn" @click="apply('hsl')">{{ t('color.convert') }}</button>
          <button
            type="button"
            class="tool-btn"
            :disabled="!model"
            @click="copyText(model?.hslCss || '', 'HSL')"
          >
            {{ t('common.copy') }}
          </button>
        </div>
      </label>

      <div v-if="model" class="tool-card">
        <div class="tool-card-head">
          <span class="tool-card-title">{{ t('color.result') }}</span>
        </div>
        <dl class="tool-kv">
          <dt>HEX</dt>
          <dd>{{ model.hex }}</dd>
          <dt>RGB</dt>
          <dd>{{ model.rgbCss }}</dd>
          <dt>HSL</dt>
          <dd>{{ model.hslCss }}</dd>
        </dl>
      </div>
    </div>

    <footer class="tool-status">
      <span class="tool-meta">{{ t('color.metaAuto') }}</span>
      <span v-if="feedback" class="tool-toast" :class="feedback.type">{{ feedback.text }}</span>
    </footer>
  </section>
</template>

<style scoped>
.preview {
  height: 72px;
  border-radius: 10px;
  border: 1px solid var(--border);
  flex-shrink: 0;
}

.row {
  display: flex;
  gap: 6px;
}

.row .tool-input {
  flex: 1;
}

.tool-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
