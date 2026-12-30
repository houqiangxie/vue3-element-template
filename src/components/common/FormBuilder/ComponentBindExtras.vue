<!--
 * 按组件类型渲染专属 bind 表单项（maxlength、日期 type、SqlSearch 等）。
 * 托管键登记在 bindManagedKeys.COMPONENT_MANAGED_BIND_KEYS，勿与高级 JSON 冲突。
 -->
<script setup lang="ts">
import type { FieldBind } from '@/components/common/table/fieldSchema'
import type { NaiveComponentName } from '@/components/common/table/fieldSchema'
import { resolveFieldComponentName } from '@/components/common/table/fieldAliases'
import {
  checkStrategyOptions,
  datePickerTypeOptions,
  dynamicInputPresetOptions,
  timePickerFormatOptions,
} from './constants'
import { formatLooseValue, parseLooseValue } from './utils'

const props = defineProps<{
  component: NaiveComponentName | string | undefined
  bind: FieldBind | undefined
}>()

const emit = defineEmits<{
  update: [key: string, value: unknown]
}>()

function upd(key: string, value: unknown) {
  emit('update', key, value)
}

/** 旧草稿可能仍是 N*，统一成中性名再匹配面板 */
const comp = computed(() => resolveFieldComponentName(props.component) || 'Input')

const colorModeOptions = [
  { label: 'hex', value: 'hex' },
  { label: 'rgb', value: 'rgb' },
  { label: 'hsl', value: 'hsl' },
  { label: 'hsv', value: 'hsv' },
]
</script>

<template>
  <template v-if="comp === 'Input'">
    <template v-if="bind?.type !== 'password'">
      <el-form-item label="最大长度">
        <el-input-number
          :model-value="bind?.maxlength as number | undefined"
          :min="1"
          clearable
          @update:model-value="v => upd('maxlength', v)"
        />
      </el-form-item>
      <el-form-item label="显示计数">
        <el-switch
          :model-value="!!bind?.showCount"
          @update:model-value="v => upd('showCount', v || undefined)"
        />
      </el-form-item>
      <el-form-item label="可清空">
        <el-switch
          :model-value="bind?.clearable !== false"
          @update:model-value="v => upd('clearable', v)"
        />
      </el-form-item>
    </template>
    <el-form-item v-if="bind?.type !== 'textarea'" label="密码框">
      <el-switch
        :model-value="bind?.type === 'password'"
        @update:model-value="v => upd('type', v ? 'password' : undefined)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'InputNumber'">
    <el-form-item label="最小值">
      <el-input-number
        :model-value="bind?.min as number | undefined"
        clearable
        @update:model-value="v => upd('min', v)"
      />
    </el-form-item>
    <el-form-item label="最大值">
      <el-input-number
        :model-value="bind?.max as number | undefined"
        clearable
        @update:model-value="v => upd('max', v)"
      />
    </el-form-item>
    <el-form-item label="步长">
      <el-input-number
        :model-value="bind?.step as number | undefined"
        :min="0"
        clearable
        @update:model-value="v => upd('step', v)"
      />
    </el-form-item>
    <el-form-item label="精度">
      <el-input-number
        :model-value="bind?.precision as number | undefined"
        :min="0"
        clearable
        @update:model-value="v => upd('precision', v)"
      />
    </el-form-item>
    <el-form-item label="步进按钮">
      <el-switch
        :model-value="bind?.showButton !== false"
        @update:model-value="v => upd('showButton', v)"
      />
    </el-form-item>
    <el-form-item label="可清空">
      <el-switch
        :model-value="bind?.clearable !== false"
        @update:model-value="v => upd('clearable', v)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'Select'">
    <el-form-item label="可筛选">
      <el-switch
        :model-value="!!bind?.filterable"
        @update:model-value="v => upd('filterable', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="可清空">
      <el-switch
        :model-value="bind?.clearable !== false"
        @update:model-value="v => upd('clearable', v)"
      />
    </el-form-item>
    <el-form-item label="标签模式">
      <el-switch
        :model-value="!!bind?.tag"
        @update:model-value="v => upd('tag', v || undefined)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'DatePicker'">
    <el-form-item label="日期类型">
      <el-select
        :model-value="String(bind?.type || 'date')"
       
        @update:model-value="v => upd('type', v === 'date' ? undefined : v)"
      ><el-option v-for="__opt in (datePickerTypeOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
    </el-form-item>
    <el-form-item label="显示格式">
      <el-input
        :model-value="String(bind?.format || '')"
        placeholder="yyyy-MM-dd"
        @update:model-value="v => upd('format', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="值格式">
      <el-input
        :model-value="String(bind?.valueFormat || '')"
        placeholder="yyyy-MM-dd HH:mm:ss"
        @update:model-value="v => upd('valueFormat', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="时间戳后缀">
      <el-input
        :model-value="String(bind?.dateValueSuffix ?? 'value')"
        placeholder="value"
        @update:model-value="v => upd('dateValueSuffix', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="开始占位符">
      <el-input
        :model-value="String(bind?.startPlaceholder || '')"
        placeholder="范围类型时生效"
        @update:model-value="v => upd('startPlaceholder', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="结束占位符">
      <el-input
        :model-value="String(bind?.endPlaceholder || '')"
        placeholder="范围类型时生效"
        @update:model-value="v => upd('endPlaceholder', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="分隔符">
      <el-input
        :model-value="String(bind?.separator || '')"
        placeholder="至"
        @update:model-value="v => upd('separator', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="可清空">
      <el-switch
        :model-value="bind?.clearable !== false"
        @update:model-value="v => upd('clearable', v)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'TimePicker'">
    <el-form-item label="显示格式">
      <el-select
        :model-value="String(bind?.format || 'HH:mm:ss')"
       
        @update:model-value="v => upd('format', v === 'HH:mm:ss' ? undefined : v)"
      ><el-option v-for="__opt in (timePickerFormatOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
    </el-form-item>
    <el-form-item label="值格式">
      <el-input
        :model-value="String(bind?.valueFormat || '')"
        placeholder="HH:mm:ss"
        @update:model-value="v => upd('valueFormat', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="时间戳后缀">
      <el-input
        :model-value="String(bind?.dateValueSuffix ?? 'value')"
        placeholder="value"
        @update:model-value="v => upd('dateValueSuffix', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="可清空">
      <el-switch
        :model-value="bind?.clearable !== false"
        @update:model-value="v => upd('clearable', v)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'Slider'">
    <el-form-item label="最小值">
      <el-input-number
        :model-value="bind?.min as number | undefined"
        clearable
        @update:model-value="v => upd('min', v)"
      />
    </el-form-item>
    <el-form-item label="最大值">
      <el-input-number
        :model-value="bind?.max as number | undefined"
        clearable
        @update:model-value="v => upd('max', v)"
      />
    </el-form-item>
    <el-form-item label="步长">
      <el-input-number
        :model-value="bind?.step as number | undefined"
        :min="0"
        clearable
        @update:model-value="v => upd('step', v)"
      />
    </el-form-item>
    <el-form-item label="范围选择">
      <el-switch
        :model-value="!!bind?.range"
        @update:model-value="v => upd('range', v || undefined)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'Rate'">
    <el-form-item label="星星数量">
      <el-input-number
        :model-value="Number(bind?.count ?? 5)"
        :min="1"
        :max="10"
        @update:model-value="v => upd('count', v || 5)"
      />
    </el-form-item>
    <el-form-item label="半星">
      <el-switch
        :model-value="!!bind?.allowHalf"
        @update:model-value="v => upd('allowHalf', v || undefined)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'Switch'">
    <el-form-item label="选中值">
      <el-input
        :model-value="formatLooseValue(bind?.checkedValue ?? true)"
        placeholder="true"
        @update:model-value="v => upd('checkedValue', v.trim() === '' || v.trim() === 'true' ? undefined : parseLooseValue(v))"
      />
    </el-form-item>
    <el-form-item label="未选中值">
      <el-input
        :model-value="formatLooseValue(bind?.uncheckedValue ?? false)"
        placeholder="false"
        @update:model-value="v => upd('uncheckedValue', v.trim() === '' || v.trim() === 'false' ? undefined : parseLooseValue(v))"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'DynamicInput'">
    <el-form-item label="预设类型">
      <el-select
        :model-value="String(bind?.preset || 'input')"
       
        @update:model-value="v => upd('preset', v === 'input' ? undefined : v)"
      ><el-option v-for="__opt in (dynamicInputPresetOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
    </el-form-item>
    <el-form-item label="键占位符">
      <el-input
        :model-value="String(bind?.keyPlaceholder || '')"
        @update:model-value="v => upd('keyPlaceholder', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="值占位符">
      <el-input
        :model-value="String(bind?.valuePlaceholder || '')"
        @update:model-value="v => upd('valuePlaceholder', v || undefined)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'DynamicTags'">
    <el-form-item label="最大标签数">
      <el-input-number
        :model-value="bind?.max as number | undefined"
        :min="1"
        clearable
        @update:model-value="v => upd('max', v)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'InputOtp'">
    <el-form-item label="位数">
      <el-input-number
        :model-value="Number(bind?.length ?? 6)"
        :min="1"
        :max="12"
        @update:model-value="v => upd('length', v == null || v === 6 ? undefined : v)"
      />
    </el-form-item>
    <el-form-item label="掩码">
      <el-switch
        :model-value="!!bind?.mask"
        @update:model-value="v => upd('mask', v || undefined)"
      />
    </el-form-item>
  </template>

  <template v-if="['AutoComplete', 'Mention'].includes(comp)">
    <el-form-item label="可清空">
      <el-switch
        :model-value="bind?.clearable !== false"
        @update:model-value="v => upd('clearable', v)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'Transfer'">
    <el-form-item label="可筛选">
      <el-switch
        :model-value="!!bind?.filterable"
        @update:model-value="v => upd('filterable', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="源列表筛选">
      <el-switch
        :model-value="!!bind?.sourceFilterable"
        @update:model-value="v => upd('sourceFilterable', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="目标列表筛选">
      <el-switch
        :model-value="!!bind?.targetFilterable"
        @update:model-value="v => upd('targetFilterable', v || undefined)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'Upload'">
    <el-form-item label="列表类型">
      <el-select
        :model-value="String(bind?.listType || 'text')"
       
        @update:model-value="v => upd('listType', v === 'text' ? undefined : v)"
      ><el-option v-for="__opt in ([
          { label: '文本', value: 'text' },
          { label: '图片', value: 'image' },
          { label: '图片卡片', value: 'image-card' },
        ])" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
    </el-form-item>
    <el-form-item label="多选">
      <el-switch
        :model-value="!!bind?.multiple"
        @update:model-value="v => upd('multiple', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="最大数量">
      <el-input-number
        :model-value="bind?.max as number | undefined"
        :min="1"
        clearable
        @update:model-value="v => upd('max', v)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'UploadFile'">
    <el-form-item label="数量限制">
      <el-input-number
        :model-value="Number(bind?.limit ?? 5)"
        :min="1"
        @update:model-value="v => upd('limit', v === 5 ? undefined : v)"
      />
    </el-form-item>
    <el-form-item label="大小限制(MB)">
      <el-input-number
        :model-value="Number(bind?.fileSize ?? 0)"
        :min="0"
        @update:model-value="v => upd('fileSize', !v ? undefined : v)"
      />
    </el-form-item>
    <el-form-item label="文件类型">
      <el-input
        :model-value="String(bind?.fileType || '')"
        placeholder="img,office,pdf"
        @update:model-value="v => upd('fileType', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="拖拽上传">
      <el-switch
        :model-value="!!bind?.drag"
        @update:model-value="v => upd('drag', v || undefined)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'ImageCropper'">
    <el-form-item label="宽高比">
      <el-input-number
        :model-value="Number(bind?.aspectRatio ?? 1)"
        :min="0.1"
        :step="0.1"
        @update:model-value="v => upd('aspectRatio', v == null || v === 1 ? undefined : v)"
      />
    </el-form-item>
    <el-form-item label="输出宽度">
      <el-input-number
        :model-value="Number(bind?.outputSize ?? 200)"
        :min="32"
        @update:model-value="v => upd('outputSize', v == null || v === 200 ? undefined : v)"
      />
    </el-form-item>
    <el-form-item label="输出格式">
      <el-select
        :model-value="String(bind?.mimeType || 'image/jpeg')"
       
        @update:model-value="v => upd('mimeType', v === 'image/jpeg' ? undefined : v)"
      ><el-option v-for="__opt in ([
          { label: 'JPEG', value: 'image/jpeg' },
          { label: 'PNG', value: 'image/png' },
        ])" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
    </el-form-item>
    <el-form-item label="质量">
      <el-input-number
        :model-value="Number(bind?.quality ?? 0.92)"
        :min="0.1"
        :max="1"
        :step="0.01"
        @update:model-value="v => upd('quality', v == null || v === 0.92 ? undefined : v)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'Editor'">
    <el-form-item label="高度">
      <el-input-number
        :model-value="bind?.height as number | undefined"
        :min="100"
        clearable
        placeholder="默认"
        @update:model-value="v => upd('height', v)"
      />
    </el-form-item>
    <el-form-item label="占位符">
      <el-input
        :model-value="String(bind?.placeholder || '')"
        @update:model-value="v => upd('placeholder', v || undefined)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'IconSelect'">
    <el-form-item label="可清空">
      <el-switch
        :model-value="bind?.clearable !== false"
        @update:model-value="v => upd('clearable', v)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'UserSelect'">
    <el-form-item label="多选">
      <el-switch
        :model-value="bind?.multiple !== false"
        @update:model-value="v => upd('multiple', v)"
      />
    </el-form-item>
    <el-form-item label="占位符">
      <el-input
        :model-value="String(bind?.placeholder || '')"
        placeholder="请选择用户"
        @update:model-value="v => upd('placeholder', v || undefined)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'CronInput'">
    <el-form-item label="占位符">
      <el-input
        :model-value="String(bind?.placeholder || '')"
        @update:model-value="v => upd('placeholder', v || undefined)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'ColorPicker'">
    <el-form-item label="颜色模式">
      <el-select
        :model-value="(bind?.modes as string[] | undefined)?.[0] || 'hex'"
       
        @update:model-value="v => upd('modes', v === 'hex' ? undefined : [v])"
      ><el-option v-for="__opt in (colorModeOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
    </el-form-item>
    <el-form-item label="显示透明度">
      <el-switch
        :model-value="bind?.showAlpha !== false"
        @update:model-value="v => upd('showAlpha', v)"
      />
    </el-form-item>
    <el-form-item label="可清空">
      <el-switch
        :model-value="bind?.clearable !== false"
        @update:model-value="v => upd('clearable', v)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'SqlSearch'">
    <el-form-item label="最大嵌套层级">
      <el-input-number
        :model-value="Number(bind?.maxDepth ?? 0)"
        :min="0"
        :max="20"
        placeholder="0 = 无限"
        @update:model-value="v => upd('maxDepth', v == null || v <= 0 ? undefined : v)"
      />
    </el-form-item>
    <el-form-item label="显示 SQL 预览">
      <el-switch
        :model-value="bind?.showSqlPreview !== false"
        @update:model-value="v => upd('showSqlPreview', v === false ? false : undefined)"
      />
    </el-form-item>
    <el-form-item label="显示复制 SQL">
      <el-switch
        :model-value="bind?.showCopySql !== false"
        @update:model-value="v => upd('showCopySql', v === false ? false : undefined)"
      />
    </el-form-item>
    <el-form-item label="校验模式">
      <el-select
        :model-value="String(bind?.validationMode ?? 'lenient')"
       
        @update:model-value="v => upd('validationMode', v === 'lenient' ? undefined : v)"
      ><el-option v-for="__opt in ([
          { label: '宽松（忽略空白行）', value: 'lenient' },
          { label: '严格（每行须完整）', value: 'strict' },
        ])" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
    </el-form-item>
    <el-form-item label="Params 字段名">
      <el-input
        :model-value="String(bind?.paramsKey || '')"
        placeholder="默认 {fieldKey}Params"
        @update:model-value="v => upd('paramsKey', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="SQL 字段名">
      <el-input
        :model-value="String(bind?.sqlKey || '')"
        placeholder="默认 {fieldKey}Sql"
        @update:model-value="v => upd('sqlKey', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="搜索字段 (JSON)">
      <el-input
        type="textarea"
        :model-value="JSON.stringify(bind?.fields ?? [], null, 2)"
        :autosize="{ minRows: 6, maxRows: 16 }"
        placeholder='[{"key":"name","label":"名称","type":"string"}]'
        @update:model-value="(v) => {
          try {
            upd('fields', v.trim() ? JSON.parse(v) : undefined)
          }
          catch {
            // 编辑中允许无效 JSON
          }
        }"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'CheckboxGroup'">
    <el-form-item label="最少选中">
      <el-input-number
        :model-value="bind?.min as number | undefined"
        :min="0"
        clearable
        @update:model-value="v => upd('min', v)"
      />
    </el-form-item>
    <el-form-item label="最多选中">
      <el-input-number
        :model-value="bind?.max as number | undefined"
        :min="1"
        clearable
        @update:model-value="v => upd('max', v)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'DeptSelect'">
    <el-form-item label="可筛选">
      <el-switch
        :model-value="bind?.filterable !== false"
        @update:model-value="v => upd('filterable', v)"
      />
    </el-form-item>
    <el-form-item label="可清空">
      <el-switch
        :model-value="bind?.clearable !== false"
        @update:model-value="v => upd('clearable', v)"
      />
    </el-form-item>
    <el-form-item label="仅启用部门">
      <el-switch
        :model-value="bind?.onlyEnabled !== false"
        @update:model-value="v => upd('onlyEnabled', v)"
      />
    </el-form-item>
    <el-form-item label="多选">
      <el-switch
        :model-value="!!bind?.multiple"
        @update:model-value="v => upd('multiple', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="占位符">
      <el-input
        :model-value="String(bind?.placeholder || '')"
        placeholder="请选择部门"
        @update:model-value="v => upd('placeholder', v || undefined)"
      />
    </el-form-item>
  </template>

  <template v-if="['Cascader', 'TreeSelect'].includes(comp)">
    <el-form-item label="可筛选">
      <el-switch
        :model-value="!!bind?.filterable"
        @update:model-value="v => upd('filterable', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="可清空">
      <el-switch
        :model-value="bind?.clearable !== false"
        @update:model-value="v => upd('clearable', v)"
      />
    </el-form-item>
    <el-form-item label="勾选策略">
      <el-select
        :model-value="String(bind?.checkStrategy || 'all')"
       
        @update:model-value="v => upd('checkStrategy', v === 'all' ? undefined : v)"
      ><el-option v-for="__opt in (checkStrategyOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
    </el-form-item>
    <el-form-item v-if="comp === 'Cascader'" label="显示完整路径">
      <el-switch
        :model-value="bind?.showPath !== false"
        @update:model-value="v => upd('showPath', v)"
      />
    </el-form-item>
    <el-form-item v-if="comp === 'Cascader'" label="路径分隔符">
      <el-input
        :model-value="String(bind?.separator || '')"
        placeholder="/"
        @update:model-value="v => upd('separator', v || undefined)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'FormDivider'">
    <el-form-item label="标题">
      <el-input
        :model-value="(bind?.title as string) || ''"
        clearable
        placeholder="可选"
        @update:model-value="v => upd('title', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="虚线">
      <el-switch
        :model-value="!!bind?.dashed"
        @update:model-value="v => upd('dashed', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="标题位置">
      <el-select
        :model-value="(bind?.titlePlacement as string) || 'center'"
       
        @update:model-value="v => upd('titlePlacement', v === 'center' ? undefined : v)"
      ><el-option v-for="__opt in ([
          { label: '左', value: 'left' },
          { label: '中', value: 'center' },
          { label: '右', value: 'right' },
        ])" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
    </el-form-item>
  </template>

  <template v-if="comp === 'FormAlert'">
    <el-form-item label="标题">
      <el-input
        :model-value="(bind?.title as string) || ''"
        clearable
        @update:model-value="v => upd('title', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="内容">
      <el-input
        type="textarea"
        :rows="2"
        :model-value="(bind?.content as string) || ''"
        @update:model-value="v => upd('content', v || undefined)"
      />
    </el-form-item>
    <el-form-item label="类型">
      <el-select
        :model-value="(bind?.type as string) || 'info'"
       
        @update:model-value="v => upd('type', v)"
      ><el-option v-for="__opt in ([
          { label: '默认', value: 'default' },
          { label: '信息', value: 'info' },
          { label: '成功', value: 'success' },
          { label: '警告', value: 'warning' },
          { label: '错误', value: 'error' },
        ])" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
    </el-form-item>
    <el-form-item label="边框">
      <el-switch
        :model-value="bind?.bordered !== false"
        @update:model-value="v => upd('bordered', v)"
      />
    </el-form-item>
    <el-form-item label="可关闭">
      <el-switch
        :model-value="!!bind?.closable"
        @update:model-value="v => upd('closable', v || undefined)"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'FormHtml'">
    <el-form-item label="HTML 内容">
      <el-input
        type="textarea"
        :rows="4"
        :model-value="(bind?.html as string) || (bind?.content as string) || ''"
        placeholder="<p>说明文字</p>"
        @update:model-value="(v) => { upd('html', v || undefined); upd('content', undefined) }"
      />
    </el-form-item>
  </template>

  <template v-if="comp === 'FormTable'">
    <el-form-item label="行内列数">
      <el-input-number
        :model-value="(bind?.cols as number) || 2"
        :min="1"
        :max="4"
        @update:model-value="v => upd('cols', v || 2)"
      />
    </el-form-item>
    <el-form-item label="最少行数">
      <el-input-number
        :model-value="(bind?.min as number) ?? 0"
        :min="0"
        @update:model-value="v => upd('min', v ?? 0)"
      />
    </el-form-item>
    <el-form-item label="最多行数">
      <el-input-number
        :model-value="bind?.max as number | undefined"
        :min="1"
        clearable
        placeholder="不限"
        @update:model-value="v => upd('max', v ?? undefined)"
      />
    </el-form-item>
  </template>
</template>
