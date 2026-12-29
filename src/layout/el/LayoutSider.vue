<template>
  <aside
    class="ui-layout-sider"
    :class="{
      'ui-layout-sider--collapsed': collapsed,
      'ui-layout-sider--inverted': inverted,
      'ui-layout-sider--bordered': bordered,
    }"
    :style="siderStyle"
    v-bind="$attrs"
  >
    <div class="ui-layout-sider__inner">
      <slot />
    </div>
    <button
      v-if="showTrigger"
      type="button"
      class="ui-layout-sider__trigger"
      :aria-label="collapsed ? 'expand' : 'collapse'"
      @click="toggle"
    >
      <span class="ui-layout-sider__trigger-icon" :class="{ 'is-collapsed': collapsed }" />
    </button>
  </aside>
</template>

<script setup lang="ts">
/**
 * 侧栏：只覆盖 layout 实际用到的 collapsed / width / inverted。
 * collapse-mode / native-scrollbar 等 Naive 细节忽略或用 CSS 近似。
 */
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  collapsed?: boolean
  collapsedWidth?: number | string
  width?: number | string
  inverted?: boolean
  bordered?: boolean
  showTrigger?: boolean
  /** 兼容 Naive，忽略 */
  collapseMode?: string
  nativeScrollbar?: boolean
  position?: string
}>(), {
  collapsed: false,
  collapsedWidth: 64,
  width: 220,
  inverted: false,
  bordered: false,
  showTrigger: false,
})

const emit = defineEmits<{
  collapse: []
  expand: []
  'update:collapsed': [value: boolean]
}>()

function toPx(v: number | string) {
  return typeof v === 'number' ? `${v}px` : String(v)
}

const siderStyle = computed(() => {
  const w = props.collapsed ? props.collapsedWidth : props.width
  return {
    width: toPx(w),
    maxWidth: toPx(w),
    flex: `0 0 ${toPx(w)}`,
  }
})

function toggle() {
  const next = !props.collapsed
  emit('update:collapsed', next)
  if (next)
    emit('collapse')
  else
    emit('expand')
}
</script>

<style scoped>
.ui-layout-sider {
  position: relative;
  z-index: 13;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--el-bg-color);
  transition: width 0.2s ease, max-width 0.2s ease, flex-basis 0.2s ease;
  box-sizing: border-box;
}
.ui-layout-sider--bordered {
  border-right: 1px solid var(--el-border-color);
}
.ui-layout-sider--inverted {
  background: #001529;
  color: rgba(255, 255, 255, 0.85);
}
.ui-layout-sider__inner {
  flex: 1;
  min-height: 0;
  overflow: auto;
}
.ui-layout-sider__trigger {
  position: absolute;
  right: -12px;
  top: 50%;
  z-index: 2;
  width: 24px;
  height: 24px;
  margin-top: -12px;
  border: 1px solid var(--el-border-color);
  border-radius: 50%;
  background: var(--el-bg-color);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}
.ui-layout-sider__trigger-icon {
  width: 0;
  height: 0;
  border-style: solid;
  border-width: 5px 6px 5px 0;
  border-color: transparent var(--el-text-color-regular) transparent transparent;
  transition: transform 0.2s;
}
.ui-layout-sider__trigger-icon.is-collapsed {
  transform: rotate(180deg);
}
</style>
