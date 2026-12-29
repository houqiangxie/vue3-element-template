import type { VNodeChild } from 'vue'

/** 侧栏 / 业务菜单项（Element el-menu 友好结构） */
export type MenuOption = {
  label?: string | (() => VNodeChild)
  key?: string | number
  path?: string
  icon?: (() => VNodeChild) | VNodeChild
  children?: MenuOption[]
  disabled?: boolean
  show?: boolean
  type?: string
  [key: string]: unknown
}
