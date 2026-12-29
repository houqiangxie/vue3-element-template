<template>
  <header
    class="ui-layout-header"
    :class="{
      'ui-layout-header--inverted': inverted,
      'ui-layout-header--absolute': position === 'absolute',
      'ui-layout-header--bordered': bordered,
    }"
    v-bind="$attrs"
  >
    <slot />
  </header>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  inverted?: boolean
  position?: 'static' | 'absolute' | string
  bordered?: boolean
}>(), {
  inverted: false,
  position: 'static',
  bordered: false,
})
</script>

<style scoped>
.ui-layout-header {
  flex-shrink: 0;
  height: 64px;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  background: var(--el-bg-color);
}
.ui-layout-header--bordered {
  border-bottom: 1px solid var(--el-border-color);
}
.ui-layout-header--absolute {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 11;
}
.ui-layout-header--inverted {
  background: #001529;
  color: rgba(255, 255, 255, 0.85);
}
</style>
