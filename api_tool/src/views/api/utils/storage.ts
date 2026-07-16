import type { KeyValueItem } from './request'
import { createKeyValue } from './request'

export type AuthType = 'none' | 'bearer' | 'basic'

export interface AuthConfig {
  type: AuthType
  token: string
  username: string
  password: string
}

export interface ApiWorkspaceData {
  envVars: KeyValueItem[]
}

const STORAGE_KEY = 'devkit-workspace'

export function createAuth(partial?: Partial<AuthConfig>): AuthConfig {
  return {
    type: 'none',
    token: '',
    username: '',
    password: '',
    ...partial,
  }
}

function defaultWorkspace(): ApiWorkspaceData {
  return {
    envVars: [
      createKeyValue('baseUrl', ''),
      createKeyValue('token', ''),
    ],
  }
}

/** 去掉早期内置的演示地址，避免已持久化数据继续带出 httpbin */
function sanitizeEnvVars(items: KeyValueItem[]): KeyValueItem[] {
  return items.map((item) => {
    if (
      item.key === 'baseUrl' &&
      /^https?:\/\/httpbin\.org\/?$/i.test(item.value.trim())
    ) {
      return { ...item, value: '' }
    }
    return item
  })
}

async function readStorage<T>(key: string): Promise<T | null> {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      const result = await chrome.storage.local.get(key)
      return (result[key] as T) ?? null
    }
  } catch {
    // fall through
  }
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

async function writeStorage<T>(key: string, value: T): Promise<void> {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      await chrome.storage.local.set({ [key]: value })
      return
    }
  } catch {
    // fall through
  }
  localStorage.setItem(key, JSON.stringify(value))
}

export async function loadWorkspace(): Promise<ApiWorkspaceData> {
  const data = await readStorage<ApiWorkspaceData>(STORAGE_KEY)
  if (!data?.envVars?.length) return defaultWorkspace()
  return { envVars: sanitizeEnvVars(data.envVars) }
}

export async function saveWorkspace(data: ApiWorkspaceData): Promise<void> {
  await writeStorage(STORAGE_KEY, data)
}
