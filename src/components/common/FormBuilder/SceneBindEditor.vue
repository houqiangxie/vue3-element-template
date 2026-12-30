<!--
 * 场景级 bind 覆盖（form/search）：placeholder、disabled、multiple 等。
 * 开关关闭时删除 scene.bind；托管键见 SCENE_BIND_MANAGED_KEYS。
 -->
<script setup lang="ts">
import type { FieldBind } from '@/components/common/table/fieldSchema'
import type { BuilderField } from './types'
import { supportsClearable, supportsFilterable, supportsMultiple } from './utils'

const props = defineProps<{
  field: BuilderField
  scene: 'form' | 'search'
}>()

const component = computed(() => String(props.field.component || 'Input'))
const showMultiple = computed(() => supportsMultiple(component.value))
const showFilterable = computed(() => supportsFilterable(component.value))
const showClearable = computed(() => supportsClearable(component.value))

const enabled = computed({
  get: () => {
    const config = props.scene === 'form' ? props.field.form : props.field.search
    if (config === false || config == null)
      return false
    return !!config.bind
  },
  set: (value: boolean) => {
    if (props.scene === 'form') {
      if (props.field.form === false || props.field.form == null)
        props.field.form = { span: 1 }
      const form = props.field.form!
      if (value)
        form.bind = form.bind || {}
      else
        delete form.bind
      return
    }
    if (props.field.search === false || props.field.search == null)
      props.field.search = { span: 8 }
    const search = props.field.search!
    if (value)
      search.bind = search.bind || {}
    else
      delete search.bind
  },
})

const sceneBind = computed((): FieldBind => {
  const config = props.scene === 'form' ? props.field.form : props.field.search
  if (!config)
    return {}
  const bind = config.bind
  if (!bind)
    return {}
  return Array.isArray(bind) ? (bind[0] || {}) : bind
})

function updateSceneBind(key: string, value: unknown) {
  const config = props.scene === 'form' ? props.field.form : props.field.search
  if (!config)
    return
  const current = sceneBind.value
  const next: FieldBind = { ...current }
  if (value == null || value === '')
    delete next[key]
  else
    next[key] = value

  // NTransfer 的筛选实际由 source/targetFilterable 控制
  if (key === 'filterable' && component.value === 'Transfer') {
    if (value == null || value === '') {
      delete next.sourceFilterable
      delete next.targetFilterable
    }
    else {
      next.sourceFilterable = value
      next.targetFilterable = value
    }
  }

  config.bind = next
}

/** 场景覆盖需显式写 true/false，才能覆盖基础 bind 中的同名键 */
function updateSceneFlag(key: string, value: boolean) {
  updateSceneBind(key, value)
}
</script>

<template>
  <el-form-item :label="scene === 'form' ? '表单覆盖 bind' : '搜索覆盖 bind'">
    <el-switch v-model="enabled" />
  </el-form-item>
  <template v-if="enabled">
    <el-form-item label="占位符">
      <el-input
        :model-value="String(sceneBind.placeholder || '')"
        @update:model-value="updateSceneBind('placeholder', $event || undefined)"
      />
    </el-form-item>
    <el-form-item label="禁用">
      <el-switch
        :model-value="!!sceneBind.disabled"
        @update:model-value="v => updateSceneFlag('disabled', v)"
      />
    </el-form-item>
    <el-form-item label="只读">
      <el-switch
        :model-value="!!sceneBind.readonly"
        @update:model-value="v => updateSceneFlag('readonly', v)"
      />
    </el-form-item>
    <el-form-item v-if="showMultiple" label="多选">
      <el-switch
        :model-value="!!sceneBind.multiple"
        @update:model-value="v => updateSceneFlag('multiple', v)"
      />
    </el-form-item>
    <el-form-item v-if="showFilterable" label="可筛选">
      <el-switch
        :model-value="!!sceneBind.filterable || !!sceneBind.sourceFilterable"
        @update:model-value="v => updateSceneFlag('filterable', v)"
      />
    </el-form-item>
    <el-form-item v-if="showClearable" label="可清空">
      <el-switch
        :model-value="!!sceneBind.clearable"
        @update:model-value="v => updateSceneFlag('clearable', v)"
      />
    </el-form-item>
  </template>
</template>
