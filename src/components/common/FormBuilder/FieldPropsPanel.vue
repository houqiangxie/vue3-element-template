<!--
 * 设计器右侧「字段属性」面板
 * Tab：基础 / 控件 / 校验 / 联动 / 场景(form|search|table) / 高级 JSON
 * 逻辑在 useFieldPropsPanel；写回 props.field（BuilderField 引用）。
 -->
<script setup lang="ts">
import type { FieldOption } from '@/components/common/table/fieldSchema'
import type { BuilderField } from './types'
import ComponentBindExtras from './ComponentBindExtras.vue'
import SceneExtraJsonEditor from './SceneExtraJsonEditor.vue'
import SceneBindEditor from './SceneBindEditor.vue'
import TreeOptionsEditor from './TreeOptionsEditor.vue'
import VisibilityBuilder from './VisibilityBuilder.vue'
import DynamicInput from '@/components/common/DynamicInput.vue'
import { useFieldPropsPanel } from './useFieldPropsPanel'

const props = defineProps<{
  field: BuilderField
  formCols: number
  fields: BuilderField[]
  selectedUid: string
}>()

const emit = defineEmits<{
  keyChange: [oldKey: string, newKey: string]
}>()

const {
  componentOptions,
  inputModeOptions,
  patternTypeOptions,
  tableAlignOptions,
  tableFixedOptions,
  tableFormatOptions,
  tableFilterOptions,
  tableSortableOptions,
  tableTagTypeOptions,
  fileTypeOptions,
  visibilityModeOptions,
  visibilityRefField,
  visibilityBuilderMode,
  disabledBuilderMode,
  requiredBuilderMode,
  disabledLinkageEnabled,
  requiredLinkageEnabled,
  treeEditorMode,
  dictLoading,
  activeTab,
  activeScene,
  componentLabel,
  bind,
  formConfig,
  searchConfig,
  tableConfig,
  formEnabled,
  searchEnabled,
  tableEnabled,
  visibilityMode,
  visibilityExpr,
  visibilityExprError,
  tableTagTypeValue,
  refFieldOptions,
  defaultValueText,
  searchDefaultValueText,
  fieldKeyError,
  optionRows,
  treeOptions,
  treeOptionsJson,
  fieldLabelWidth,
  formTableChildren,
  formTableChildComponentOptions,
  patternTypeValue,
  customPatternText,
  setFormProp,
  setFormBindItem,
  setSearchEnabled,
  setFormEnabled,
  setTableEnabled,
  setSearchProp,
  setTableProp,
  sortableSelectValue,
  setTableSortable,
  filterSelectValue,
  setTableFilter,
  updateSearchDefaultValue,
  setVisibilityMode,
  updateVisibilityExpr,
  setVisibilityRefField,
  applyVisibilityTemplate,
  onVisibilityBuilderExpr,
  ensureVisibilityRule,
  updateDisabledExpr,
  onDisabledBuilderExpr,
  updateRequiredExpr,
  onRequiredBuilderExpr,
  setTableTagType,
  updateDefaultValue,
  updateBind,
  updatePatternType,
  updateCustomPattern,
  loadDictOptions,
  setDictType,
  updateFieldKey,
  commitFieldKey,
  updateTreeOptions,
  changeComponent,
  createFormTableChild,
  resolveFieldKey,
  needsOptions,
  needsTreeOptions,
  supportsCommonMultiple,
  formatLooseValue,
  parseLooseValue,
} = useFieldPropsPanel(props, (e, a, b) => emit(e, a, b))
</script>
<template>
  <div class="field-props-panel">
    <div class="field-props-panel__header">
      <div class="field-props-panel__header-title">
        {{ field.label || resolveFieldKey(field) }}
      </div>
      <div class="field-props-panel__header-meta">
        <code class="field-props-panel__key">{{ resolveFieldKey(field) }}</code>
        <el-tag size="small" :bordered="false" type="primary">
          {{ componentLabel }}
        </el-tag>
      </div>
      <div class="field-props-panel__scene-tags">
        <el-tag v-if="formEnabled" size="tiny" type="info" :bordered="false">表单</el-tag>
        <el-tag v-if="searchEnabled" size="tiny" type="success" :bordered="false">搜索</el-tag>
        <el-tag v-if="tableEnabled" size="tiny" type="warning" :bordered="false">表格</el-tag>
        <el-tag v-if="!formEnabled && !searchEnabled && !tableEnabled" size="tiny" :bordered="false">
          未启用场景
        </el-tag>
      </div>
    </div>

    <el-tabs
      v-model="activeTab"
      type="segment"
      size="small"
      animated
      class="field-props-panel__tabs"
    >
      <!-- 字段 -->
      <el-tab-pane name="field" tab="字段">
        <div class="field-props-panel__sections">
          <section class="field-props-section">
            <div class="field-props-section__title">标识</div>
            <el-form label-position="top" size="small">
              <el-form-item
                label="字段名"
                :feedback="fieldKeyError"
                :validation-status="fieldKeyError ? 'error' : undefined"
                :show-feedback="!!fieldKeyError"
              >
                <el-input
                  :model-value="resolveFieldKey(field)"
                  placeholder="如 userName"
                  @update:model-value="updateFieldKey"
                  @blur="commitFieldKey"
                />
              </el-form-item>
              <el-row :gutter="8">
                <el-col :span="12">
                  <el-form-item label="标签">
                    <el-input v-model="field.label" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="组件">
                    <el-select :model-value="field.component" @update:model-value="changeComponent">
  <el-option v-for="__opt in (componentOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" />
</el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-form-item label="提示信息">
                <el-input
                  :model-value="formConfig?.info || ''"
                  placeholder="标签旁问号提示"
                  clearable
                  @update:model-value="v => setFormProp('info', v || undefined)"
                />
              </el-form-item>
            </el-form>
          </section>

          <section class="field-props-section">
            <div class="field-props-section__title">控件</div>
            <el-form label-position="top" size="small">
              <el-form-item label="占位符">
                <el-input
                  :model-value="String(bind?.placeholder || '')"
                  @update:model-value="updateBind('placeholder', $event)"
                />
              </el-form-item>
              <el-row :gutter="8">
                <el-col :span="12">
                  <el-form-item label="禁用">
                    <el-switch
                      :model-value="!!bind?.disabled"
                      @update:model-value="v => updateBind('disabled', v || undefined)"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="只读">
                    <el-switch
                      :model-value="!!bind?.readonly"
                      @update:model-value="v => updateBind('readonly', v || undefined)"
                    />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row v-if="field.component === 'Input' && bind?.type !== 'password'" :gutter="8">
                <el-col :span="12">
                  <el-form-item label="输入模式">
                    <el-select
                      :model-value="bind?.type === 'textarea' ? 'textarea' : 'text'"
                     
                      @update:model-value="v => updateBind('type', v === 'textarea' ? 'textarea' : undefined)"
                    ><el-option v-for="__opt in (inputModeOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12" v-if="bind?.type === 'textarea'">
                  <el-form-item label="行数">
                    <el-input-number
                      :model-value="Number(bind?.rows ?? 3)"
                      :min="2"
                      :max="20"
                      style="width: 100%"
                      @update:model-value="v => updateBind('rows', v || 3)"
                    />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="8">
                <el-col :span="12" v-if="supportsCommonMultiple(String(field.component))">
                  <el-form-item label="多选">
                    <el-switch
                      :model-value="!!bind?.multiple"
                      @update:model-value="v => updateBind('multiple', v || undefined)"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12" v-if="field.component === 'RadioGroup'">
                  <el-form-item label="按钮样式">
                    <el-switch
                      :model-value="!!bind?.button"
                      @update:model-value="v => updateBind('button', v || undefined)"
                    />
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </section>

          <section class="field-props-section">
            <div class="field-props-section__title">校验</div>
            <el-form label-position="top" size="small">
              <el-form-item label="校验规则">
                <el-select
                  :model-value="patternTypeValue"
                 
                  clearable
                  placeholder="无"
                  @update:model-value="v => updatePatternType(v)"
                ><el-option v-for="__opt in (patternTypeOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
              </el-form-item>
              <el-form-item
                v-if="patternTypeValue === 'custom'"
                label="正则表达式"
              >
                <el-input
                  :model-value="customPatternText"
                  placeholder="如 ^[A-Za-z0-9]+$"
                  @update:model-value="updateCustomPattern"
                />
              </el-form-item>
              <el-row :gutter="8">
                <el-col :span="12">
                  <el-form-item label="最小长度">
                    <el-input-number
                      :model-value="bind?.minLength as number | undefined"
                      :min="0"
                      clearable
                      style="width: 100%"
                      @update:model-value="v => updateBind('minLength', v ?? undefined)"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="最大长度">
                    <el-input-number
                      :model-value="bind?.maxLength as number | undefined"
                      :min="1"
                      clearable
                      style="width: 100%"
                      @update:model-value="v => updateBind('maxLength', v ?? undefined)"
                    />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="8">
                <el-col :span="12">
                  <el-form-item label="值类型">
                    <el-select
                      :model-value="String(bind?.fileType || '')"
                     
                      clearable
                      placeholder="自动推断"
                      @update:model-value="v => updateBind('fileType', v || undefined)"
                    ><el-option v-for="__opt in (fileTypeOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="错误提示">
                    <el-input
                      :model-value="String(bind?.message || '')"
                      placeholder="自定义校验提示"
                      @update:model-value="updateBind('message', $event || undefined)"
                    />
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </section>
        </div>
      </el-tab-pane>

      <!-- 场景 -->
      <el-tab-pane name="scene" tab="场景">
        <div class="field-props-panel__sections">
          <el-radio-group
            v-model="activeScene"
            size="small"
            class="field-props-panel__scene-switch"
          >
            <el-radio-button value="form">表单</el-radio-button>
            <el-radio-button value="search">搜索</el-radio-button>
            <el-radio-button value="table">表格</el-radio-button>
          </el-radio-group>

          <section v-show="activeScene === 'form'" class="field-props-section">
            <el-form label-position="top" size="small">
              <el-form-item label="参与表单">
                <el-switch :model-value="formEnabled" @update:model-value="setFormEnabled" />
              </el-form-item>
              <template v-if="formEnabled">
                <el-row :gutter="8">
                  <el-col :span="12">
                    <el-form-item label="必填">
                      <el-switch
                        :model-value="!!formConfig?.required"
                        @update:model-value="v => setFormProp('required', v)"
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="跳过校验">
                      <el-switch
                        :model-value="!!formConfig?.notValidate"
                        @update:model-value="v => setFormProp('notValidate', v)"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="8">
                  <el-col :span="12">
                    <el-form-item label="栅格">
                      <el-input-number
                        :model-value="formConfig?.span ?? 1"
                        :min="1"
                        :max="formCols"
                        style="width: 100%"
                        @update:model-value="v => setFormProp('span', v || 1)"
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12" v-if="formCols > 1">
                    <el-form-item label="起始列">
                      <el-input-number
                        :model-value="formConfig?.colStart ?? 1"
                        :min="1"
                        :max="formCols"
                        style="width: 100%"
                        @update:model-value="v => setFormProp('colStart', v || 1)"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
                <div v-if="formCols > 1" class="field-props-panel__hint">
                  当前 {{ formConfig?.span ?? 1 }} / {{ formCols }} 列
                </div>
                <el-form-item label="标签宽度">
                  <el-input-number
                    :model-value="fieldLabelWidth"
                    :min="60"
                    :max="240"
                    :step="10"
                    clearable
                    placeholder="跟随表单"
                    style="width: 100%"
                    @update:model-value="v => setFormBindItem('labelWidth', v ?? undefined)"
                  />
                </el-form-item>
                <el-form-item label="样式类名">
                  <el-input
                    :model-value="formConfig?.class || ''"
                    placeholder="如 field-wide"
                    clearable
                    @update:model-value="v => setFormProp('class', v || undefined)"
                  />
                </el-form-item>
                <el-form-item label="内联样式">
                  <el-input
                    :model-value="typeof formConfig?.style === 'string' ? formConfig.style : ''"
                    placeholder="如 margin-bottom: 8px"
                    clearable
                    @update:model-value="v => setFormProp('style', v || undefined)"
                  />
                </el-form-item>
                <el-form-item label="默认值">
                  <el-input
                    :model-value="defaultValueText"
                    placeholder="字符串或 JSON"
                    @update:model-value="updateDefaultValue"
                  />
                </el-form-item>
                <el-row :gutter="8">
                  <el-col :span="12">
                    <el-form-item label="显示反馈">
                      <el-switch
                        :model-value="formConfig?.showFeedback !== false"
                        @update:model-value="v => setFormProp('showFeedback', v)"
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="隐藏清空">
                      <el-switch
                        :model-value="!!formConfig?.hiddenClear"
                        @update:model-value="v => setFormProp('hiddenClear', v || undefined)"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
              </template>
            </el-form>
          </section>

          <section v-show="activeScene === 'search'" class="field-props-section">
            <el-form label-position="top" size="small">
              <el-form-item label="参与搜索">
                <el-switch :model-value="searchEnabled" @update:model-value="setSearchEnabled" />
              </el-form-item>
              <template v-if="searchEnabled">
                <el-row :gutter="8">
                  <el-col :span="12">
                    <el-form-item label="启用">
                      <el-switch
                        :model-value="searchConfig?.enabled !== false"
                        @update:model-value="v => setSearchProp('enabled', v)"
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="栅格">
                      <el-input-number
                        :model-value="searchConfig?.span ?? searchConfig?.col ?? 8"
                        :min="1"
                        :max="24"
                        style="width: 100%"
                        @update:model-value="v => setSearchProp('span', v || 8)"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-form-item label="默认值">
                  <el-input
                    :model-value="searchDefaultValueText"
                    placeholder="字符串或 JSON"
                    @update:model-value="updateSearchDefaultValue"
                  />
                </el-form-item>
              </template>
            </el-form>
          </section>

          <section v-show="activeScene === 'table'" class="field-props-section">
            <el-form label-position="top" size="small">
              <el-form-item label="参与表格">
                <el-switch :model-value="tableEnabled" @update:model-value="setTableEnabled" />
              </el-form-item>
              <template v-if="tableEnabled">
                <el-row :gutter="8">
                  <el-col :span="12">
                    <el-form-item label="列宽">
                      <el-input-number
                        :model-value="tableConfig?.width"
                        :min="40"
                        clearable
                        placeholder="自动"
                        style="width: 100%"
                        @update:model-value="v => setTableProp('width', v)"
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="对齐">
                      <el-select
                        :model-value="tableConfig?.align || ''"
                       
                        clearable
                        @update:model-value="v => setTableProp('align', v || undefined)"
                      ><el-option v-for="__opt in (tableAlignOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="8">
                  <el-col :span="12">
                    <el-form-item label="格式化">
                      <el-select
                        :model-value="String(tableConfig?.format || '')"
                       
                        clearable
                        @update:model-value="v => setTableProp('format', v || undefined)"
                      ><el-option v-for="__opt in (tableFormatOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12" v-if="tableConfig?.format === 'option'">
                    <el-form-item label="标签颜色">
                      <el-select :model-value="tableTagTypeValue" clearable placeholder="默认" @update:model-value="setTableTagType">
  <el-option v-for="__opt in (tableTagTypeOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" />
</el-select>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="8">
                  <el-col :span="12">
                    <el-form-item label="可排序">
                      <el-select :model-value="sortableSelectValue()" clearable placeholder="关闭" @update:model-value="setTableSortable">
  <el-option v-for="__opt in (tableSortableOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" />
</el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="可筛选">
                      <el-select :model-value="filterSelectValue()" clearable placeholder="关闭" @update:model-value="setTableFilter">
  <el-option v-for="__opt in (tableFilterOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" />
</el-select>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="8">
                  <el-col :span="12">
                    <el-form-item label="省略显示">
                      <el-switch
                        :model-value="!!tableConfig?.ellipsis"
                        @update:model-value="v => setTableProp('ellipsis', v || undefined)"
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12" v-if="!!tableConfig?.filter">
                    <el-form-item label="多选筛选">
                      <el-switch
                        :model-value="tableConfig?.filterMultiple !== false"
                        @update:model-value="v => setTableProp('filterMultiple', v ? undefined : false)"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="8">
                  <el-col :span="12">
                    <el-form-item label="最小列宽">
                      <el-input-number
                        :model-value="tableConfig?.minWidth"
                        :min="40"
                        clearable
                        style="width: 100%"
                        @update:model-value="v => setTableProp('minWidth', v)"
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="最大列宽">
                      <el-input-number
                        :model-value="tableConfig?.maxWidth"
                        :min="40"
                        clearable
                        style="width: 100%"
                        @update:model-value="v => setTableProp('maxWidth', v)"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="8">
                  <el-col :span="12">
                    <el-form-item label="固定列">
                      <el-select
                        :model-value="tableConfig?.fixed || ''"
                       
                        clearable
                        @update:model-value="v => setTableProp('fixed', v || undefined)"
                      ><el-option v-for="__opt in (tableFixedOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" /></el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="参与导出">
                      <el-switch
                        :model-value="tableConfig?.allowExport !== false"
                        @update:model-value="v => setTableProp('allowExport', v ? undefined : false)"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-form-item label="导出模板">
                  <el-input
                    :model-value="tableConfig?.exportTextValue || ''"
                    placeholder="如 {value}元"
                    @update:model-value="v => setTableProp('exportTextValue', v || undefined)"
                  />
                </el-form-item>
              </template>
            </el-form>
          </section>
        </div>
      </el-tab-pane>

      <!-- 数据 -->
      <el-tab-pane name="data" tab="数据">
        <div class="field-props-panel__sections">
          <section class="field-props-section">
            <div class="field-props-section__title">组件参数</div>
            <el-form label-position="top" size="small">
              <ComponentBindExtras
                :component="String(field.component || 'Input')"
                :bind="bind"
                @update="updateBind"
              />
            </el-form>
          </section>

          <section v-if="field.component === 'FormTable'" class="field-props-section">
            <div class="field-props-section__title">行字段</div>
            <el-form label-position="top" size="small">
              <DynamicInput
                v-model="formTableChildren"
                :on-create="createFormTableChild"
              >
                <template #default="{ value }">
                  <div class="form-builder__option-row form-builder__option-row--stack">
                    <el-input v-model="value.key" placeholder="字段名" />
                    <el-input v-model="value.label" placeholder="标签" />
                    <el-select v-model="value.component" filterable>
  <el-option v-for="__opt in (formTableChildComponentOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" />
</el-select>
                    <div class="form-builder__switch-with-label">
                      <el-switch
                        :model-value="!!value.form?.required"
                        size="small"
                        @update:model-value="(v) => { value.form = { ...(value.form || {}), required: v || undefined } }"
                      />
                      <span>{{ value.form?.required ? '必填' : '选填' }}</span>
                    </div>
                  </div>
                </template>
              </DynamicInput>
            </el-form>
          </section>

          <SceneExtraJsonEditor
            :field="field"
            :form-enabled="formEnabled"
            :search-enabled="searchEnabled"
            :table-enabled="tableEnabled"
          />

          <template v-if="needsOptions(String(field.component)) || needsTreeOptions(String(field.component))">
            <section class="field-props-section">
              <div class="field-props-section__title">字典绑定</div>
              <el-form label-position="top" size="small">
                <el-form-item label="字典类型">
                  <el-input
                    :model-value="field._dictType || ''"
                    placeholder="如 sys_user_sex"
                    @update:model-value="setDictType"
                  >
                    <template #append>
                      <el-button :loading="dictLoading" @click="loadDictOptions">
                        加载
                      </el-button>
                    </template>
                  </el-input>
                </el-form-item>
              </el-form>
            </section>
          </template>

          <template v-if="needsOptions(String(field.component))">
            <section class="field-props-section">
              <div class="field-props-section__title">选项列表</div>
              <el-form label-position="top" size="small">
                <DynamicInput
                  v-model="optionRows"
                  :on-create="() => ({ label: '选项', value: '' })"
                >
                  <template #default="{ value }">
                    <div class="form-builder__option-row">
                      <el-input v-model="value.label" placeholder="标签" />
                      <el-input
                        :model-value="formatLooseValue(value.value)"
                        placeholder="值"
                        @update:model-value="v => { const parsed = parseLooseValue(v); value.value = (parsed === undefined ? '' : parsed) as FieldOption['value'] }"
                      />
                      <div class="form-builder__option-row-inline">
                        <el-switch
                          :model-value="!!value.disabled"
                          size="small"
                          @update:model-value="(v) => { value.disabled = v ? true : undefined }"
                        />
                        <span>{{ value.disabled ? '禁' : '启' }}</span>
                      </div>
                    </div>
                  </template>
                </DynamicInput>
              </el-form>
            </section>
          </template>

          <template v-if="needsTreeOptions(String(field.component))">
            <section class="field-props-section">
              <div class="field-props-section__title">树形选项</div>
              <el-form label-position="top" size="small">
                <el-form-item label="编辑方式">
                  <el-radio-group v-model="treeEditorMode" size="small">
                    <el-radio-button :value="true">可视化</el-radio-button>
                    <el-radio-button :value="false">JSON</el-radio-button>
                  </el-radio-group>
                </el-form-item>
                <el-form-item v-if="treeEditorMode" label="节点">
                  <TreeOptionsEditor v-model="treeOptions" />
                </el-form-item>
                <el-form-item v-else label="JSON">
                  <el-input
                    type="textarea"
                    :rows="6"
                    :model-value="treeOptionsJson"
                    placeholder='[{"label":"父","value":"1","children":[{"label":"子","value":"1-1"}]}]'
                    @update:model-value="updateTreeOptions"
                  />
                </el-form-item>
              </el-form>
            </section>
          </template>
        </div>
      </el-tab-pane>

      <!-- 高级 -->
      <el-tab-pane name="advanced" tab="高级">
        <div class="field-props-panel__sections">
          <template v-if="formEnabled">
            <section class="field-props-section">
              <div class="field-props-section__title">联动显隐</div>
              <el-form label-position="top" size="small">
                <el-form-item label="模式">
                  <el-select :model-value="visibilityMode" @update:model-value="setVisibilityMode">
  <el-option v-for="__opt in (visibilityModeOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" />
</el-select>
                </el-form-item>
                <template v-if="visibilityMode !== 'none'">
                  <el-form-item label="编辑方式">
                    <el-radio-group v-model="visibilityBuilderMode" size="small">
                      <el-radio-button :value="true">可视化</el-radio-button>
                      <el-radio-button :value="false">表达式</el-radio-button>
                    </el-radio-group>
                  </el-form-item>
                  <VisibilityBuilder
                    v-if="visibilityBuilderMode"
                    :field="field"
                    :ref-field-options="refFieldOptions"
                    @update-expr="onVisibilityBuilderExpr"
                  />
                  <template v-else>
                    <el-form-item label="快捷模板">
                      <el-space vertical style="width: 100%">
                        <el-select placeholder="选择引用字段" clearable @update:model-value="setVisibilityRefField">
  <el-option v-for="__opt in (refFieldOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" />
</el-select>
                        <el-space v-if="visibilityRefField" wrap>
                          <el-button size="tiny" @click="applyVisibilityTemplate('eq', '1')">等于 '1'</el-button>
                          <el-button size="tiny" @click="applyVisibilityTemplate('eq', '0')">等于 '0'</el-button>
                          <el-button size="tiny" @click="applyVisibilityTemplate('neq', '0')">不等于 '0'</el-button>
                          <el-button size="tiny" @click="applyVisibilityTemplate('truthy')">为真值</el-button>
                          <el-button size="tiny" @click="applyVisibilityTemplate('empty')">为空</el-button>
                          <el-button size="tiny" @click="applyVisibilityTemplate('gt', '0')">大于 0</el-button>
                          <el-button size="tiny" @click="applyVisibilityTemplate('includes', 'test')">包含</el-button>
                        </el-space>
                      </el-space>
                    </el-form-item>
                  </template>
                  <el-form-item label="表达式">
                    <el-input
                      type="textarea"
                      :rows="3"
                      :model-value="visibilityExpr"
                      placeholder="如 model.status === '1'"
                      @update:model-value="updateVisibilityExpr"
                    />
                  </el-form-item>
                  <el-alert
                    v-if="visibilityExprError"
                    type="danger"
                    :bordered="false"
                    class="field-props-panel__alert"
                  >
                    {{ visibilityExprError }}
                  </el-alert>
                  <el-alert v-else type="info" :bordered="false" class="field-props-panel__alert">
                    使用 model.字段名 访问表单值；JSON 导出为 visibleExpr / hiddenExpr
                  </el-alert>
                </template>
              </el-form>
            </section>

            <section class="field-props-section">
              <div class="field-props-section__title">联动禁用</div>
              <el-form label-position="top" size="small">
                <el-form-item label="启用">
                  <el-switch v-model="disabledLinkageEnabled" />
                </el-form-item>
                <template v-if="disabledLinkageEnabled">
                  <el-form-item label="编辑方式">
                    <el-radio-group v-model="disabledBuilderMode" size="small">
                      <el-radio-button :value="true">可视化</el-radio-button>
                      <el-radio-button :value="false">表达式</el-radio-button>
                    </el-radio-group>
                  </el-form-item>
                  <VisibilityBuilder
                    v-if="disabledBuilderMode"
                    target="disabled"
                    :field="field"
                    :ref-field-options="refFieldOptions"
                    @update-expr="onDisabledBuilderExpr"
                  />
                  <el-form-item label="表达式">
                    <el-input
                      type="textarea"
                      :rows="2"
                      :model-value="field._disabledExpr || ''"
                      placeholder="如 model.status === '0'"
                      @update:model-value="updateDisabledExpr"
                    />
                  </el-form-item>
                  <el-alert type="info" :bordered="false" class="field-props-panel__alert">
                    条件为真时禁用；导出为 disabledExpr
                  </el-alert>
                </template>
              </el-form>
            </section>

            <section class="field-props-section">
              <div class="field-props-section__title">联动必填</div>
              <el-form label-position="top" size="small">
                <el-form-item label="启用">
                  <el-switch v-model="requiredLinkageEnabled" />
                </el-form-item>
                <template v-if="requiredLinkageEnabled">
                  <el-form-item label="编辑方式">
                    <el-radio-group v-model="requiredBuilderMode" size="small">
                      <el-radio-button :value="true">可视化</el-radio-button>
                      <el-radio-button :value="false">表达式</el-radio-button>
                    </el-radio-group>
                  </el-form-item>
                  <VisibilityBuilder
                    v-if="requiredBuilderMode"
                    target="required"
                    :field="field"
                    :ref-field-options="refFieldOptions"
                    @update-expr="onRequiredBuilderExpr"
                  />
                  <el-form-item label="表达式">
                    <el-input
                      type="textarea"
                      :rows="2"
                      :model-value="field._requiredExpr || ''"
                      placeholder="如 model.type === 'other'"
                      @update:model-value="updateRequiredExpr"
                    />
                  </el-form-item>
                  <el-alert type="info" :bordered="false" class="field-props-panel__alert">
                    条件为真时必填；导出为 requiredExpr（优先于静态必填开关）
                  </el-alert>
                </template>
              </el-form>
            </section>

            <section class="field-props-section">
              <div class="field-props-section__title">场景控件覆盖</div>
              <el-collapse class="field-props-panel__collapse">
                <el-collapse-item title="表单控件覆盖" name="form-bind">
                  <SceneBindEditor :field="field" scene="form" />
                </el-collapse-item>
                <el-collapse-item v-if="searchEnabled" title="搜索控件覆盖" name="search-bind">
                  <SceneBindEditor :field="field" scene="search" />
                </el-collapse-item>
              </el-collapse>
            </section>

            <section class="field-props-section">
              <div class="field-props-section__title">自定义逻辑</div>
              <el-form label-position="top" size="small">
                <el-form-item label="自定义 render">
                  <el-input
                    type="textarea"
                    :rows="3"
                    :model-value="field._renderExpr || ''"
                    placeholder="如 '预览: ' + curData"
                    @update:model-value="(v) => { if (v) field._renderExpr = v; else delete field._renderExpr }"
                  />
                </el-form-item>
                <el-form-item label="onChange">
                  <el-input
                    type="textarea"
                    :rows="3"
                    :model-value="field._onChangeExpr || ''"
                    placeholder="如 model.remark = value"
                    @update:model-value="(v) => { if (v) field._onChangeExpr = v; else delete field._onChangeExpr }"
                  />
                </el-form-item>
                <el-alert type="info" :bordered="false" class="field-props-panel__alert">
                  render 需返回字符串或 VNode；onChange 可使用 value、model、item
                </el-alert>
              </el-form>
            </section>
          </template>
          <el-empty v-else description="需启用表单场景后才可使用高级配置" size="small" />
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<style scoped>
.field-props-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.field-props-panel__header {
  padding: 10px 12px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--n-primary-color) 6%, var(--n-color));
  border: 1px solid color-mix(in srgb, var(--n-primary-color) 12%, var(--n-border-color));
}

.field-props-panel__header-title {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--n-text-color-1);
  word-break: break-all;
}

.field-props-panel__header-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.field-props-panel__key {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 4px;
  background: color-mix(in srgb, var(--n-border-color) 30%, transparent);
  color: var(--n-text-color-2);
  font-family: ui-monospace, 'Cascadia Code', 'Source Code Pro', Menlo, monospace;
}

.field-props-panel__scene-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 8px;
}

.field-props-panel__tabs :deep(.n-tabs-rail) {
  width: 100%;
}

.field-props-panel__tabs :deep(.n-tab-pane) {
  padding-top: 0;
}

.field-props-panel__sections {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 10px;
}

.field-props-section {
  padding: 10px 12px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--n-border-color) 8%, transparent);
  border: 1px solid color-mix(in srgb, var(--n-border-color) 50%, transparent);
}

.field-props-section__title {
  font-size: 12px;
  font-weight: 600;
  color: var(--n-text-color-2);
  margin-bottom: 10px;
  padding-bottom: 6px;
  border-bottom: 1px solid color-mix(in srgb, var(--n-border-color) 60%, transparent);
}

.field-props-panel__scene-switch {
  display: flex;
  width: 100%;
  margin-bottom: 2px;
}

.field-props-panel__scene-switch :deep(.n-radio-button) {
  flex: 1;
  text-align: center;
}

.field-props-panel__hint {
  font-size: 11px;
  color: var(--n-text-color-3);
  margin: -4px 0 8px;
}

.field-props-panel__alert {
  margin-top: 4px;
}

.field-props-panel__collapse :deep(.n-collapse-item) {
  border-radius: 6px;
  overflow: hidden;
  margin-bottom: 6px;
  border: 1px solid color-mix(in srgb, var(--n-border-color) 50%, transparent);
}

.field-props-panel__collapse :deep(.n-collapse-item__header) {
  padding: 8px 10px;
  font-size: 12px;
}

.field-props-panel :deep(.n-form-item) {
  margin-bottom: 10px;
}

.field-props-panel :deep(.n-form-item:last-child) {
  margin-bottom: 0;
}

.field-props-panel :deep(.n-form-item-label) {
  font-size: 12px;
  padding-bottom: 4px;
}

.form-builder__option-row {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 8px;
  width: 100%;
  align-items: center;
}

.form-builder__option-row--stack {
  grid-template-columns: 1fr 1fr;
}

.form-builder__option-row--stack > :nth-child(3),
.form-builder__option-row--stack > :nth-child(4) {
  grid-column: 1 / -1;
}
</style>
