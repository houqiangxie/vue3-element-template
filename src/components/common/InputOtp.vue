<template>
  <el-input
    :model-value="text"
    :maxlength="length"
    :placeholder="placeholder"
    class="w-full"
    @update:model-value="onUpdate"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElInput } from 'element-plus'

const props = withDefaults(defineProps<{
  modelValue?: string
  value?: string
  length?: number
  placeholder?: string
}>(), {
  length: 6,
  placeholder: '请输入验证码',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:value': [value: string]
}>()

const text = computed(() => String(props.modelValue ?? props.value ?? ''))

function onUpdate(v: string) {
  emit('update:modelValue', v)
  emit('update:value', v)
}
</script>
