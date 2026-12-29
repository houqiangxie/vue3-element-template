import type { ThemeOverrides } from '@/types/theme'
import { local } from 'ux-web-storage'
import { darken, lighten } from '@/utils/layout'

/** Element 主题覆盖持久化键 */
export const ELEMENT_THEME_EDITOR_KEY = 'element-plus-theme-overrides'
/** @deprecated 兼容旧键名 */
export const NAIVE_THEME_EDITOR_KEY = ELEMENT_THEME_EDITOR_KEY

export function readThemeEditorOverrides(): ThemeOverrides {
  try {
    const cached = local[ELEMENT_THEME_EDITOR_KEY] as ThemeOverrides | undefined
    return cached && typeof cached === 'object' ? cached : {}
  }
  catch {
    return {}
  }
}

export function writeThemeEditorOverrides(overrides: ThemeOverrides) {
  local[ELEMENT_THEME_EDITOR_KEY] = overrides ?? {}
}

export function clearThemeEditorOverrides() {
  delete local[ELEMENT_THEME_EDITOR_KEY]
}

export function deepMergeThemeOverrides(
  target: ThemeOverrides,
  source?: ThemeOverrides | null,
): ThemeOverrides {
  if (!source)
    return { ...target }
  const out: Record<string, unknown> = { ...target }
  for (const key of Object.keys(source)) {
    const sv = (source as Record<string, unknown>)[key]
    const tv = out[key]
    if (
      sv
      && typeof sv === 'object'
      && !Array.isArray(sv)
      && tv
      && typeof tv === 'object'
      && !Array.isArray(tv)
    ) {
      out[key] = deepMergeThemeOverrides(
        tv as ThemeOverrides,
        sv as ThemeOverrides,
      )
    }
    else if (sv !== undefined) {
      out[key] = sv
    }
  }
  return out as ThemeOverrides
}

/** 生成 Element CSS 变量相关的主题覆盖（存 common.primaryColor 等） */
export function buildDesignThemeOverrides(options: {
  appTheme: string
  borderRadius: number
  compact: boolean
}): ThemeOverrides {
  const { appTheme, borderRadius, compact } = options
  const hover = lighten(appTheme, 6)
  const pressed = darken(appTheme, 6)
  const radius = `${borderRadius}px`
  return {
    common: {
      primaryColor: appTheme,
      primaryColorHover: hover,
      primaryColorPressed: pressed,
      borderRadius: radius,
      heightMedium: compact ? '28px' : undefined,
      fontSize: compact ? '13px' : undefined,
    },
    compact,
  }
}

const COLOR_LIGHT_STEPS = [3, 5, 7, 8, 9] as const

function clearNamedColor(root: HTMLElement, name: string) {
  root.style.removeProperty(`--el-color-${name}`)
  for (const step of COLOR_LIGHT_STEPS) {
    root.style.removeProperty(`--el-color-${name}-light-${step}`)
  }
  root.style.removeProperty(`--el-color-${name}-dark-2`)
}

function applyNamedColor(root: HTMLElement, name: string, color?: string) {
  if (!color) {
    // 恢复默认时必须清掉内联变量，否则会一直盖住 Element 样式表默认值
    clearNamedColor(root, name)
    return
  }
  root.style.setProperty(`--el-color-${name}`, color)
  // 粗略生成浅色阶，满足按钮 hover / disabled 等常用态
  for (const [step, amount] of [
    [3, 30],
    [5, 50],
    [7, 70],
    [8, 80],
    [9, 90],
  ] as const) {
    root.style.setProperty(`--el-color-${name}-light-${step}`, lighten(color, amount))
  }
  root.style.setProperty(`--el-color-${name}-dark-2`, darken(color, 20))
}

/** 将主题覆盖应用到 document（Element CSS 变量） */
export function applyThemeOverridesToDom(
  overrides: ThemeOverrides | null | undefined,
  dark = false,
) {
  if (typeof document === 'undefined')
    return
  const root = document.documentElement
  const common = (overrides?.common ?? {}) as Record<string, string | undefined>

  const primary = common.primaryColor
  if (primary) {
    applyNamedColor(root, 'primary', primary)
    if (common.primaryColorHover)
      root.style.setProperty('--el-color-primary-light-3', common.primaryColorHover)
    if (common.primaryColorPressed)
      root.style.setProperty('--el-color-primary-dark-2', common.primaryColorPressed)
  }

  applyNamedColor(root, 'success', common.successColor)
  applyNamedColor(root, 'warning', common.warningColor)
  applyNamedColor(root, 'danger', common.dangerColor)
  applyNamedColor(root, 'info', common.infoColor)

  if (common.borderRadius)
    root.style.setProperty('--el-border-radius-base', common.borderRadius)

  const compact = !!(overrides as { compact?: boolean } | undefined)?.compact
  if (compact) {
    root.style.setProperty('--el-component-size', '28px')
    root.style.setProperty('--el-font-size-base', '13px')
  }
  else {
    root.style.removeProperty('--el-component-size')
    root.style.removeProperty('--el-font-size-base')
  }

  root.classList.toggle('dark', !!dark)
}
