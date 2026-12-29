<template>
  <el-select
    :model-value="tags"
    multiple
    filterable
    allow-create
    default-first-option
    :placeholder="placeholder"
    class="w-full"
    @update:model-value="onUpdate"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElSelect } from 'element-plus'

const props = withDefaults(defineProps<{
  modelValue?: string[]
  value?: string[]
  placeholder?: string
}>(), {
  placeholder: '输入后回车添加',
})

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
  'update:value': [value: string[]]
}>()

const tags = computed(() => props.modelValue ?? props.value ?? [])

function onUpdate(v: string[]) {
  emit('update:modelValue', v)
  emit('update:value', v)
}
</script>
