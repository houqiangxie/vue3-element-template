import type { App } from 'vue'
import type { Router } from 'vue-router'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { setupDirectives } from '@/directive'

import { setupI18n } from '@/i18n/setup'

export interface BootstrapOptions {
  rootComponent: Parameters<typeof createApp>[0]
  router: Router
  mountSelector: string
  /** web 端注入 element-plus-style meta，避免与 UnoCSS 冲突 */
  injectElementStyleMeta?: boolean
  setup?: (app: App) => void | Promise<void>
}

/**
 * 多入口共用启动流程（web 后台 / app H5 预留）
 */
export async function createBootstrap(options: BootstrapOptions) {
  const {
    rootComponent,
    router,
    mountSelector,
    injectElementStyleMeta = false,
    setup,
  } = options

  const app = createApp(rootComponent)

  const pinia = createPinia()
  app.use(pinia)
  app.use(router)
  setupDirectives(app)

  await setupI18n(app)
  await setup?.(app)
  await router.isReady()

  if (injectElementStyleMeta) {
    const meta = document.createElement('meta')
    meta.name = 'element-plus-style'
    document.head.appendChild(meta)
  }

  app.mount(mountSelector)
  return app
}
