import { h } from 'vue'
import type { Component } from 'vue'
import { ElIcon as Icon } from 'element-plus'

export function renderIcon(icon: Component) {
  return () => h(Icon, null, { default: () => h(icon) })
}
