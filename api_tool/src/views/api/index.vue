<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import '../../styles/tool.css'
import KeyValueEditor from './components/KeyValueEditor.vue'
import { applyAuthHeaders } from './utils/auth'
import { exportCurl, parseCurl } from './utils/curl'
import {
  HTTP_METHODS,
  buildUrl,
  createKeyValue,
  formatSize,
  sendApiRequest,
  type ApiResponseResult,
  type BodyMode,
  type HttpMethod,
  type KeyValueItem,
} from './utils/request'
import {
  createAuth,
  loadWorkspace,
  saveWorkspace,
  type AuthConfig,
} from './utils/storage'
import { applyVars, applyVarsToItems, envToMap } from './utils/vars'

const { t } = useI18n()

type RequestTab = 'params' | 'headers' | 'auth' | 'body'
type ResponseTab = 'body' | 'headers'
type DrawerKind = 'curl-import' | 'env' | null

const method = ref<HttpMethod>('GET')
const url = ref('{{baseUrl}}/get')
const query = ref<KeyValueItem[]>([createKeyValue()])
const headers = ref<KeyValueItem[]>([
  createKeyValue('Accept', 'application/json'),
  createKeyValue(),
])
const bodyMode = ref<BodyMode>('none')
const bodyText = ref('{\n  \n}')
const formFields = ref<KeyValueItem[]>([createKeyValue()])
const auth = ref<AuthConfig>(createAuth())
const envVars = ref<KeyValueItem[]>([
  createKeyValue('baseUrl', ''),
  createKeyValue('token', ''),
])

const requestTab = ref<RequestTab>('params')
const responseTab = ref<ResponseTab>('body')
const drawer = ref<DrawerKind>(null)
const curlInput = ref('')
const loading = ref(false)
const ready = ref(false)
const response = ref<ApiResponseResult | null>(null)
const feedback = ref<{ type: 'ok' | 'error'; text: string } | null>(null)

let abortController: AbortController | null = null
let saveTimer: ReturnType<typeof setTimeout> | null = null

const methodClass = computed(() => method.value.toLowerCase())
const canHaveBody = computed(() => method.value !== 'GET' && method.value !== 'HEAD')
const responseHeaderEntries = computed(() =>
  response.value ? Object.entries(response.value.headers) : [],
)
const bodyPlaceholder = computed(() =>
  bodyMode.value === 'json' ? '{\n  "key": "value"\n}' : t('api.bodyTextPlaceholder'),
)
const urlPlaceholder = computed(() =>
  t('api.urlPlaceholder', { example: '{{baseUrl}}' }),
)
const tokenPlaceholder = computed(() =>
  t('api.tokenPlaceholder', { example: '{{token}}' }),
)
const envHintText = computed(() => t('api.envHint', { example: '{{name}}' }))


function showFeedback(type: 'ok' | 'error', text: string) {
  feedback.value = { type, text }
}

function persistSoon() {
  if (!ready.value) return
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    void saveWorkspace({ envVars: envVars.value })
  }, 250)
}

watch(envVars, persistSoon, { deep: true })

onMounted(async () => {
  const data = await loadWorkspace()
  envVars.value = data.envVars
  ready.value = true
  // 落盘清理后的 env（去掉旧演示默认值）
  void saveWorkspace({ envVars: envVars.value })
})

function resolveRequest() {
  const vars = envToMap(envVars.value)
  const missing = new Set<string>()
  const resolvedUrl = applyVars(url.value, vars, missing)
  const resolvedQuery = applyVarsToItems(query.value, vars, missing)
  let resolvedHeaders = applyVarsToItems(headers.value, vars, missing)
  const resolvedBodyText = applyVars(bodyText.value, vars, missing)
  const resolvedForm = applyVarsToItems(formFields.value, vars, missing)
  const resolvedAuth: AuthConfig = {
    type: auth.value.type,
    token: applyVars(auth.value.token, vars, missing),
    username: applyVars(auth.value.username, vars, missing),
    password: applyVars(auth.value.password, vars, missing),
  }
  resolvedHeaders = applyAuthHeaders(resolvedHeaders, resolvedAuth)

  if (missing.size) {
    throw new Error(
      t('api.missingVars', {
        keys: [...missing].map((k) => `{{${k}}}`).join(', '),
      }),
    )
  }

  return {
    method: method.value,
    url: resolvedUrl,
    query: resolvedQuery,
    headers: resolvedHeaders,
    bodyMode: canHaveBody.value ? bodyMode.value : ('none' as BodyMode),
    bodyText: resolvedBodyText,
    formFields: resolvedForm,
  }
}

async function send() {
  if (loading.value) return
  abortController?.abort()
  abortController = new AbortController()
  loading.value = true
  feedback.value = null

  try {
    const resolved = resolveRequest()
    const result = await sendApiRequest(resolved, abortController.signal)
    response.value = result
    responseTab.value = 'body'
    showFeedback(
      result.ok ? 'ok' : 'error',
      `${result.status} ${result.statusText} · ${result.durationMs} ms · ${formatSize(result.sizeBytes)}`,
    )
  } catch (error) {
    response.value = null
    showFeedback('error', error instanceof Error ? error.message : t('api.requestFailed'))
  } finally {
    loading.value = false
    abortController = null
  }
}

function cancel() {
  abortController?.abort()
}

function clearAll() {
  abortController?.abort()
  method.value = 'GET'
  url.value = ''
  query.value = [createKeyValue()]
  headers.value = [createKeyValue('Accept', 'application/json'), createKeyValue()]
  bodyMode.value = 'none'
  bodyText.value = '{\n  \n}'
  formFields.value = [createKeyValue()]
  auth.value = createAuth()
  response.value = null
  feedback.value = null
  requestTab.value = 'params'
}

async function copyResponse() {
  const text =
    responseTab.value === 'body'
      ? response.value?.bodyPretty || response.value?.bodyText || ''
      : JSON.stringify(response.value?.headers ?? {}, null, 2)
  if (!text) {
    showFeedback('error', t('common.nothingToCopy'))
    return
  }
  try {
    await navigator.clipboard.writeText(text)
    showFeedback('ok', t('api.copiedResponse'))
  } catch {
    showFeedback('error', t('common.copyFailed'))
  }
}

function openCurlImport() {
  curlInput.value = ''
  drawer.value = 'curl-import'
}

function importCurl() {
  try {
    const parsed = parseCurl(curlInput.value)
    method.value = parsed.method
    url.value = parsed.url
    headers.value = parsed.headers
    bodyMode.value = parsed.bodyMode
    bodyText.value = parsed.bodyText
    formFields.value = parsed.formFields
    auth.value = parsed.auth
    query.value = [createKeyValue()]
    drawer.value = null
    requestTab.value = 'headers'
    showFeedback('ok', t('api.curlImported'))
  } catch (error) {
    showFeedback('error', error instanceof Error ? error.message : t('api.importFailed'))
  }
}

async function exportCurrentCurl() {
  try {
    const resolved = resolveRequest()
    const finalUrl = buildUrl(resolved.url, resolved.query)
    const text = exportCurl(
      {
        method: method.value,
        url: url.value,
        headers: headers.value,
        bodyMode: canHaveBody.value ? bodyMode.value : 'none',
        bodyText: bodyText.value,
        formFields: formFields.value,
        auth: auth.value,
      },
      finalUrl,
    )
    await navigator.clipboard.writeText(text)
    showFeedback('ok', t('api.curlCopied'))
  } catch (error) {
    showFeedback('error', error instanceof Error ? error.message : t('api.exportFailed'))
  }
}
</script>

<template>
  <section class="tool-panel">
    <header class="tool-toolbar">
      <div class="tool-toolbar-left">
        <h1 class="tool-title">{{ t('api.title') }}</h1>
        <p class="tool-subtitle">{{ t('api.subtitle') }}</p>
      </div>
      <div class="tool-toolbar-right">
        <button type="button" class="tool-btn" @click="drawer = 'env'">{{ t('api.env') }}</button>
        <button type="button" class="tool-btn" @click="openCurlImport">{{ t('api.curlImport') }}</button>
        <button type="button" class="tool-btn" @click="exportCurrentCurl">{{ t('api.curlExport') }}</button>
        <button v-if="loading" type="button" class="tool-btn" @click="cancel">{{ t('common.cancel') }}</button>
        <button type="button" class="tool-btn primary" :disabled="loading" @click="send">
          {{ loading ? t('api.sending') : t('api.send') }}
        </button>
        <button type="button" class="tool-btn" :disabled="!response" @click="copyResponse">
          {{ t('api.copyResponse') }}
        </button>
        <button type="button" class="tool-btn ghost" @click="clearAll">{{ t('common.clear') }}</button>
      </div>
    </header>

    <div class="tool-body api-body">
      <div class="url-row">
        <select v-model="method" class="method" :class="methodClass">
          <option v-for="m in HTTP_METHODS" :key="m" :value="m">{{ m }}</option>
        </select>
        <input
          v-model="url"
          class="url-input"
          :placeholder="urlPlaceholder"
          spellcheck="false"
          @keydown.enter.prevent="send"
        />
      </div>

      <div class="tabs">
        <button type="button" class="tab" :class="{ active: requestTab === 'params' }" @click="requestTab = 'params'">
          Params
        </button>
        <button type="button" class="tab" :class="{ active: requestTab === 'headers' }" @click="requestTab = 'headers'">
          Headers
        </button>
        <button type="button" class="tab" :class="{ active: requestTab === 'auth' }" @click="requestTab = 'auth'">
          Auth
        </button>
        <button
          type="button"
          class="tab"
          :class="{ active: requestTab === 'body' }"
          :disabled="!canHaveBody"
          @click="requestTab = 'body'"
        >
          Body
        </button>
      </div>

      <div class="tab-panel">
        <KeyValueEditor v-if="requestTab === 'params'" v-model="query" />
        <KeyValueEditor v-else-if="requestTab === 'headers'" v-model="headers" />

        <div v-else-if="requestTab === 'auth'" class="auth-panel">
          <div class="body-modes">
            <label class="mode"><input v-model="auth.type" type="radio" value="none" /> No Auth</label>
            <label class="mode"><input v-model="auth.type" type="radio" value="bearer" /> Bearer Token</label>
            <label class="mode"><input v-model="auth.type" type="radio" value="basic" /> Basic Auth</label>
          </div>
          <template v-if="auth.type === 'bearer'">
            <label class="tool-field">
              <span class="tool-label">{{ t('api.tokenLabel') }}</span>
              <input v-model="auth.token" class="tool-input" spellcheck="false" :placeholder="tokenPlaceholder" />
            </label>
          </template>
          <template v-else-if="auth.type === 'basic'">
            <label class="tool-field">
              <span class="tool-label">{{ t('api.username') }}</span>
              <input v-model="auth.username" class="tool-input" spellcheck="false" />
            </label>
            <label class="tool-field">
              <span class="tool-label">{{ t('api.password') }}</span>
              <input v-model="auth.password" class="tool-input" type="password" spellcheck="false" />
            </label>
          </template>
          <div v-else class="hint">{{ t('api.noAuthHint') }}</div>
        </div>

        <div v-else-if="requestTab === 'body'" class="body-panel">
          <div v-if="!canHaveBody" class="hint">{{ t('api.noBodyHint') }}</div>
          <template v-else>
            <div class="body-modes">
              <label class="mode"><input v-model="bodyMode" type="radio" value="none" /> none</label>
              <label class="mode"><input v-model="bodyMode" type="radio" value="json" /> JSON</label>
              <label class="mode"><input v-model="bodyMode" type="radio" value="text" /> Text</label>
              <label class="mode"><input v-model="bodyMode" type="radio" value="form" /> x-www-form-urlencoded</label>
            </div>
            <textarea
              v-if="bodyMode === 'json' || bodyMode === 'text'"
              v-model="bodyText"
              class="tool-editor body-editor"
              spellcheck="false"
              :placeholder="bodyPlaceholder"
            />
            <KeyValueEditor v-else-if="bodyMode === 'form'" v-model="formFields" />
            <div v-else class="hint">{{ t('api.noBodyNow') }}</div>
          </template>
        </div>
      </div>

      <div class="response">
        <div class="response-head">
          <div class="response-title">
            <span>Response</span>
            <template v-if="response">
              <span class="badge" :class="response.ok ? 'ok' : 'bad'">
                {{ response.status }} {{ response.statusText }}
              </span>
              <span class="meta-pill">{{ response.durationMs }} ms</span>
              <span class="meta-pill">{{ formatSize(response.sizeBytes) }}</span>
            </template>
          </div>
          <div class="response-tabs">
            <button type="button" class="tab" :class="{ active: responseTab === 'body' }" @click="responseTab = 'body'">
              Body
            </button>
            <button type="button" class="tab" :class="{ active: responseTab === 'headers' }" @click="responseTab = 'headers'">
              Headers
            </button>
          </div>
        </div>
        <div class="response-content">
          <div v-if="loading" class="hint">{{ t('api.sendingHint') }}</div>
          <div v-else-if="!response" class="hint">{{ t('api.responseHint') }}</div>
          <pre v-else-if="responseTab === 'body'" class="response-pre">{{
            response.bodyPretty || t('common.emptyResponse')
          }}</pre>
          <dl v-else class="tool-kv response-headers">
            <template v-if="responseHeaderEntries.length">
              <template v-for="[key, value] in responseHeaderEntries" :key="key">
                <dt>{{ key }}</dt>
                <dd>{{ value }}</dd>
              </template>
            </template>
            <div v-else class="hint">{{ t('api.noHeaders') }}</div>
          </dl>
        </div>
      </div>
    </div>

    <footer class="tool-status">
      <span class="tool-meta">{{ t('api.metaLocal') }}</span>
      <span v-if="feedback" class="tool-toast" :class="feedback.type">{{ feedback.text }}</span>
    </footer>

    <div v-if="drawer" class="drawer-mask" @click.self="drawer = null">
      <aside class="drawer">
        <header class="drawer-head">
          <strong>{{ drawer === 'env' ? t('api.envTitle') : t('api.curlImportTitle') }}</strong>
          <button type="button" class="tool-btn ghost" @click="drawer = null">{{ t('common.close') }}</button>
        </header>

        <div v-if="drawer === 'env'" class="drawer-body">
          <p class="hint">{{ envHintText }}</p>
          <KeyValueEditor v-model="envVars" />
        </div>

        <div v-else class="drawer-body">
          <textarea
            v-model="curlInput"
            class="tool-editor curl-box"
            spellcheck="false"
            :placeholder="t('api.curlPlaceholder')"
          />
          <button type="button" class="tool-btn primary" @click="importCurl">{{ t('api.importFill') }}</button>
        </div>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.api-body { gap: 10px; }

.url-row {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.method {
  height: 36px;
  min-width: 108px;
  padding: 0 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: #fff;
  font-size: 12px;
  font-weight: 700;
  outline: none;
  cursor: pointer;
}

.method.get { color: #059669; }
.method.post { color: #d97706; }
.method.put { color: #2563eb; }
.method.patch { color: #7c3aed; }
.method.delete { color: #dc2626; }
.method.head,
.method.options { color: #6b7280; }

.url-input {
  flex: 1;
  min-width: 0;
  height: 36px;
  padding: 0 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  outline: none;
  font-size: 13px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  color: var(--text-strong);
}

.url-input:focus,
.method:focus {
  border-color: color-mix(in srgb, var(--accent) 45%, var(--border));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 16%, transparent);
}

.tabs,
.response-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  flex-shrink: 0;
}

.tab {
  height: 28px;
  padding: 0 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--text-muted);
  font-size: 12px;
  font-weight: 650;
  cursor: pointer;
}

.tab:hover:not(:disabled) {
  background: var(--nav-hover);
  color: var(--text-strong);
}

.tab.active {
  background: var(--nav-active-bg);
  color: var(--accent);
}

.tab:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.tab-panel {
  flex-shrink: 0;
  padding: 10px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: #fff;
}

.body-panel,
.auth-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.body-modes {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 14px;
}

.mode {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--text);
  cursor: pointer;
}

.body-editor {
  min-height: 140px;
  height: 160px;
  flex: none;
}

.hint {
  font-size: 12px;
  color: var(--text-muted);
  padding: 4px 2px;
}

.hint code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  color: var(--accent);
}

.response {
  flex: 1;
  min-height: 180px;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--border);
  border-radius: 10px;
  overflow: hidden;
  background: #fff;
}

.response-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-bottom: 1px solid var(--border);
  background: var(--sidebar-bg);
  flex-shrink: 0;
}

.response-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 650;
  color: var(--text-strong);
}

.badge {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 7px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
}

.badge.ok { color: #047857; background: #d1fae5; }
.badge.bad { color: #b91c1c; background: #fee2e2; }

.meta-pill {
  color: var(--text-muted);
  font-weight: 600;
  font-size: 11px;
}

.response-content {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

.response-pre {
  margin: 0;
  padding: 12px 14px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
  color: var(--text-strong);
}

.response-headers { padding: 12px 14px; }

.tool-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.drawer-mask {
  position: absolute;
  inset: 0;
  background: rgba(17, 24, 39, 0.28);
  display: flex;
  justify-content: flex-end;
  z-index: 20;
}

.tool-panel {
  position: relative;
}

.drawer {
  width: min(360px, 92%);
  height: 100%;
  background: #fff;
  border-left: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  box-shadow: -8px 0 24px rgba(0, 0, 0, 0.08);
}

.drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  border-bottom: 1px solid var(--border);
}

.drawer-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.curl-box {
  min-height: 180px;
  height: 220px;
  flex: none;
}
</style>
