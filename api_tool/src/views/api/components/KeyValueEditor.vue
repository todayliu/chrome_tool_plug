<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { KeyValueItem } from '../utils/request'
import { createKeyValue } from '../utils/request'

const { t } = useI18n()

const items = defineModel<KeyValueItem[]>({ required: true })

function addRow() {
  items.value = [...items.value, createKeyValue()]
}

function removeRow(id: string) {
  items.value = items.value.filter((item) => item.id !== id)
  if (items.value.length === 0) {
    items.value = [createKeyValue()]
  }
}
</script>

<template>
  <div class="kv">
    <div class="kv-head">
      <span class="col check"></span>
      <span class="col key">Key</span>
      <span class="col value">Value</span>
      <span class="col action"></span>
    </div>
    <div v-for="item in items" :key="item.id" class="kv-row">
      <label class="col check">
        <input v-model="item.enabled" type="checkbox" />
      </label>
      <input v-model="item.key" class="col key input" placeholder="Key" spellcheck="false" />
      <input v-model="item.value" class="col value input" placeholder="Value" spellcheck="false" />
      <button type="button" class="col action remove" :title="t('api.deleteRow')" @click="removeRow(item.id)">
        ×
      </button>
    </div>
    <button type="button" class="tool-btn add" @click="addRow">{{ t('api.addRow') }}</button>
  </div>
</template>

<style scoped>
.kv {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.kv-head,
.kv-row {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr) minmax(0, 1.4fr) 28px;
  gap: 6px;
  align-items: center;
}

.kv-head {
  font-size: 11px;
  font-weight: 650;
  color: var(--text-muted);
  padding: 0 2px;
}

.input {
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
  outline: none;
  background: #fff;
  color: var(--text-strong);
  font-size: 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  min-width: 0;
}

.input:focus {
  border-color: color-mix(in srgb, var(--accent) 45%, var(--border));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 16%, transparent);
}

.check {
  display: inline-flex;
  justify-content: center;
}

.remove {
  height: 28px;
  width: 28px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--text-muted);
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}

.remove:hover {
  background: var(--nav-hover);
  color: var(--tool-error);
}

.add {
  align-self: flex-start;
  margin-top: 4px;
}
</style>
