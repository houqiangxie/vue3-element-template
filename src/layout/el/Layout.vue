<template>
  <div
    class="ui-layout"
    :class="{ 'ui-layout--has-sider': hasSider }"
    v-bind="$attrs"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
/**
 * 布局根：结构壳，不模拟 Naive 内部 scroll-container。
 * layout 样式已用 flex 自管高度，两边都能工作。
 */
withDefaults(defineProps<{
  hasSider?: boolean
  position?: string
}>(), {
  hasSider: false,
})
</script>

<style scoped>
.ui-layout {
  display: flex;
  flex-direction: column;
  flex: auto;
  box-sizing: border-box;
  min-height: 0;
  min-width: 0;
}
.ui-layout--has-sider {
  flex-direction: row;
}
</style>
