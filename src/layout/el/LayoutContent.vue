<template>
  <main class="ui-layout-content" :style="mergedStyle" v-bind="$attrs">
    <div class="ui-layout-content__inner">
      <slot />
    </div>
  </main>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  /** Naive content-style：字符串或对象 */
  contentStyle?: string | Record<string, string>
  style?: string | Record<string, unknown> | Array<string | Record<string, unknown> | undefined>
}>()

const mergedStyle = computed(() => {
  const cs = props.contentStyle
  if (!cs)
    return undefined
  if (typeof cs === 'string')
    return cs
  return cs
})
</script>

<style scoped>
.ui-layout-content {
  flex: 1 1 0%;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.ui-layout-content__inner {
  flex: 1;
  min-height: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}
</style>
