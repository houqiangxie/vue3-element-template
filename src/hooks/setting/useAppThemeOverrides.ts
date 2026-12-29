import { computed, watchEffect } from 'vue'
import type { ThemeOverrides } from '@/types/theme'
import {
  applyThemeOverridesToDom,
  buildDesignThemeOverrides,
  deepMergeThemeOverrides,
} from '@/utils/theme'

/**
 * 合并项目配置主题与持久化覆盖，并写入 Element CSS 变量。
 */
export function useAppThemeOverrides() {
  const designStore = useDesignSettingStore()

  const themeOverrides = computed<ThemeOverrides>(() => {
    const base = buildDesignThemeOverrides({
      appTheme: designStore.appTheme,
      borderRadius: designStore.borderRadius,
      compact: designStore.compact,
    })
    // 项目配置里编辑的语义色覆盖，合并后即时应用到 DOM
    return deepMergeThemeOverrides(base, designStore.themeEditorOverrides)
  })

  watchEffect(() => {
    applyThemeOverridesToDom(themeOverrides.value, designStore.darkTheme)
  })

  return {
    themeOverrides,
  }
}
