/** Element 主题覆盖（CSS 变量相关字段） */
export type ThemeOverrides = {
  common?: {
    primaryColor?: string
    primaryColorHover?: string
    primaryColorPressed?: string
    successColor?: string
    warningColor?: string
    dangerColor?: string
    infoColor?: string
    borderRadius?: string
    heightMedium?: string
    fontSize?: string
    [key: string]: unknown
  }
  compact?: boolean
  [key: string]: unknown
}

/** @deprecated 使用 ThemeOverrides */
export type GlobalThemeOverrides = ThemeOverrides
