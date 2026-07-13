// 点击工具栏图标时打开侧边栏（适合 API 请求工具的宽屏操作区）
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error: unknown) => console.error(error))
