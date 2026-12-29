import { computed } from 'vue'

/** 读取 Element CSS 变量，供布局 / 表格等内联样式使用 */
export function useThemeVars() {
  return computed(() => ({
    textColor1: 'var(--el-text-color-primary)',
    textColor2: 'var(--el-text-color-regular)',
    textColor3: 'var(--el-text-color-secondary)',
    borderColor: 'var(--el-border-color)',
    dividerColor: 'var(--el-border-color)',
    primaryColor: 'var(--el-color-primary)',
    cardColor: 'var(--el-bg-color)',
    bodyColor: 'var(--el-bg-color-page)',
    hoverColor: 'var(--el-fill-color-light)',
    tableHeaderColor: 'var(--el-fill-color-light)',
  }))
}
