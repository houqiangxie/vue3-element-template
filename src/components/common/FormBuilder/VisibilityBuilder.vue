<!--
 * 可视化联动条件编辑（且/或 + 字段比较）。
 * target：visible | disabled | required → 写入对应 _*Rule，并 emit updateExpr。
 -->
<script setup lang="ts">
import type { BuilderField, VisibilityRule } from './types'
import { visibilityLogicOptions } from './constants'
import {
  buildVisibilityExpr,
  createEmptyCondition,
  createEmptyRule,
  needsConditionValue,
  visibilityOperatorOptions,
} from './visibilityBuilder'

const props = withDefaults(defineProps<{
  field: BuilderField
  refFieldOptions: Array<{ label: string, value: string }>
  /** visible | disabled | required，默认显隐 */
  target?: 'visible' | 'disabled' | 'required'
}>(), {
  target: 'visible',
})

const emit = defineEmits<{
  updateExpr: [expr: string]
}>()

function ruleKey(): '_visibilityRule' | '_disabledRule' | '_requiredRule' {
  if (props.target === 'disabled')
    return '_disabledRule'
  if (props.target === 'required')
    return '_requiredRule'
  return '_visibilityRule'
}

function ensureRule(): VisibilityRule {
  const key = ruleKey()
  if (!props.field[key])
    props.field[key] = createEmptyRule()
  return props.field[key]!
}

watch(
  () => [props.field.uid, props.target] as const,
  () => {
    ensureRule()
  },
  { immediate: true },
)

const rule = computed(() => ensureRule())

function syncExpr() {
  emit('updateExpr', buildVisibilityExpr(ensureRule()))
}

function setLogic(logic: 'and' | 'or') {
  ensureRule().logic = logic
  syncExpr()
}

function addCondition() {
  ensureRule().conditions.push(createEmptyCondition())
  syncExpr()
}

function removeCondition(index: number) {
  const current = ensureRule()
  current.conditions.splice(index, 1)
  if (!current.conditions.length)
    current.conditions.push(createEmptyCondition())
  syncExpr()
}

function updateCondition(index: number, patch: Partial<typeof rule.value.conditions[0]>) {
  Object.assign(ensureRule().conditions[index], patch)
  syncExpr()
}
</script>

<template>
  <el-form-item label="条件组合">
    <el-select
      :model-value="rule.logic"
     
      @update:model-value="v => setLogic(v as 'and' | 'or')"
    ><el-option v-for="__opt in (visibilityLogicOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
  </el-form-item>
  <el-form-item label="条件列表">
    <el-space vertical style="width: 100%">
      <div
        v-for="(condition, index) in rule.conditions"
        :key="index"
        class="visibility-builder__row"
      >
        <el-select
          :model-value="condition.fieldKey || null"
         
          placeholder="引用字段"
          clearable
          @update:model-value="v => updateCondition(index, { fieldKey: v || '' })"
        ><el-option v-for="__opt in (refFieldOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
        <el-select
          :model-value="condition.operator"
         
          @update:model-value="v => updateCondition(index, { operator: v })"
        ><el-option v-for="__opt in ([...visibilityOperatorOptions])" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
        <el-input
          v-if="needsConditionValue(condition.operator)"
          :model-value="condition.value || ''"
          placeholder="比较值"
          @update:model-value="v => updateCondition(index, { value: v })"
        />
        <el-button size="tiny" text type="danger" @click="removeCondition(index)">
          删
        </el-button>
      </div>
      <el-button size="tiny" dashed block @click="addCondition">
        添加条件
      </el-button>
    </el-space>
  </el-form-item>
</template>

<style scoped>
.visibility-builder__row {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.9fr) minmax(0, 1fr) auto;
  gap: 6px;
  align-items: center;
  width: 100%;
}
</style>
