<template>
  <div class="ui-dynamic-input">
    <div v-for="(row, index) in rows" :key="index" class="ui-dynamic-input__row">
      <template v-if="$slots.default">
        <div class="ui-dynamic-input__content">
          <slot :value="row" :index="index" />
        </div>
      </template>
      <template v-else>
        <el-input
          v-if="preset === 'pair'"
          :model-value="String((row as PairRow).key ?? '')"
          :placeholder="keyPlaceholder"
          :disabled="disabled"
          @update:model-value="(v) => updatePair(index, 'key', v)"
        />
        <el-input
          v-if="preset === 'pair'"
          :model-value="String((row as PairRow).value ?? '')"
          :placeholder="valuePlaceholder"
          :disabled="disabled"
          @update:model-value="(v) => updatePair(index, 'value', v)"
        />
        <el-input
          v-else
          :model-value="String(row ?? '')"
          :disabled="disabled"
          @update:model-value="(v) => updateScalar(index, v)"
        />
      </template>
      <el-button text type="danger" :disabled="disabled || (min != null && rows.length <= min)" @click="remove(index)">
        删除
      </el-button>
    </div>
    <el-button :disabled="disabled || (max != null && rows.length >= max)" @click="add">添加</el-button>
  </div>
</template>

<script setup lang="ts">
import { computed, useSlots } from 'vue'
import { ElButton, ElInput } from 'element-plus'

type PairRow = { key?: string; value?: string }

const props = withDefaults(defineProps<{
  modelValue?: unknown[]
  /** 兼容 Naive DynamicInput */
  value?: unknown[]
  preset?: 'pair' | 'input'
  keyPlaceholder?: string
  valuePlaceholder?: string
  min?: number
  max?: number
  disabled?: boolean
  onCreate?: () => unknown
}>(), {
  preset: 'input',
  keyPlaceholder: '键',
  valuePlaceholder: '值',
})

const emit = defineEmits<{
  'update:modelValue': [value: unknown[]]
  'update:value': [value: unknown[]]
}>()

const slots = useSlots()

const rows = computed({
  get: () => {
    const list = props.modelValue ?? props.value
    return Array.isArray(list) ? list : []
  },
  set: (next: unknown[]) => {
    emit('update:modelValue', next)
    emit('update:value', next)
  },
})

function commit(next: unknown[]) {
  rows.value = next
}

function createItem() {
  if (typeof props.onCreate === 'function')
    return props.onCreate()
  if (slots.default)
    return {}
  return props.preset === 'pair' ? { key: '', value: '' } : ''
}

function add() {
  if (props.max != null && rows.value.length >= props.max)
    return
  commit([...rows.value, createItem()])
}

function remove(index: number) {
  if (props.min != null && rows.value.length <= props.min)
    return
  commit(rows.value.filter((_, i) => i !== index))
}

function updatePair(index: number, field: 'key' | 'value', v: string) {
  const next = rows.value.map((row, i) => {
    if (i !== index)
      return row
    const cur = (row && typeof row === 'object' ? { ...(row as PairRow) } : {}) as PairRow
    cur[field] = v
    return cur
  })
  commit(next)
}

function updateScalar(index: number, v: string) {
  const next = rows.value.map((row, i) => (i === index ? v : row))
  commit(next)
}
</script>

<style scoped>
.ui-dynamic-input__row {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  align-items: flex-start;
}
.ui-dynamic-input__content {
  flex: 1;
  min-width: 0;
}
</style>
