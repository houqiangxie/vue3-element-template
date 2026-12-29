<template>
  <pre class="ui-code" :class="{ 'is-wrap': wordWrap }"><code>{{ code }}</code></pre>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  code?: string
  language?: string
  wordWrap?: boolean
}>(), {
  code: '',
  wordWrap: false,
})
</script>

<style scoped>
.ui-code {
  margin: 0;
  padding: 12px 14px;
  overflow: auto;
  border-radius: 6px;
  background: var(--el-fill-color-light);
  color: var(--el-text-color-primary);
  font-family: ui-monospace, 'Cascadia Code', 'Source Code Pro', Menlo, Consolas, monospace;
  font-size: 12px;
  line-height: 1.5;
}
.ui-code.is-wrap {
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
