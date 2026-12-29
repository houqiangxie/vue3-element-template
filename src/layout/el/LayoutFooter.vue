<template>
  <footer
    class="ui-layout-footer"
    :class="{ 'ui-layout-footer--bordered': bordered }"
    v-bind="$attrs"
  >
    <slot />
  </footer>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  bordered?: boolean
}>(), {
  bordered: false,
})
</script>

<style scoped>
.ui-layout-footer {
  flex-shrink: 0;
  padding: 12px 16px;
  text-align: center;
  color: var(--el-text-color-secondary);
  background: var(--el-bg-color);
  box-sizing: border-box;
}
.ui-layout-footer--bordered {
  border-top: 1px solid var(--el-border-color);
}
</style>
