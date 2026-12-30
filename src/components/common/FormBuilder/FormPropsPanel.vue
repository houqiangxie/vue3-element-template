<!--
 * 设计器「表单级」属性：列数、标签、尺寸、提交/重置按钮、全局事件函数体。
 * 变更通过 update patch 抛出，由 Build.vue 合并进 formSettings。
 -->
<script setup lang="ts">
import type { BpmFormSettings, FormLabelPlacement, FormSize } from './bpmForm'
import { formLabelPlacementOptions, formSizeOptions } from './constants'
import { FORM_EVENT_DEFS } from './formEvents'

const props = defineProps<{
  settings: BpmFormSettings
}>()

const emit = defineEmits<{
  update: [patch: Partial<BpmFormSettings>]
}>()

function upd<K extends keyof BpmFormSettings>(key: K, value: BpmFormSettings[K]) {
  emit('update', { [key]: value })
}

function updEvent(key: typeof FORM_EVENT_DEFS[number]['key'], value: string) {
  const trimmed = value.trim()
  emit('update', { [key]: trimmed || undefined })
}
</script>

<template>
  <div class="form-props-panel">
    <section class="form-props-section">
      <div class="form-props-section__title">布局</div>
      <el-form label-position="top" size="small">
        <el-row :gutter="8">
          <el-col :span="12">
            <el-form-item label="列数">
              <el-input-number
                :model-value="settings.formCols"
                :min="1"
                :max="4"
                style="width: 100%"
                @update:model-value="v => upd('formCols', v || 1)"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="标签宽度">
              <el-input-number
                :model-value="typeof settings.labelWidth === 'number' ? settings.labelWidth : 100"
                :min="60"
                :max="240"
                :step="10"
                style="width: 100%"
                @update:model-value="v => upd('labelWidth', v || 100)"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="标签位置">
          <el-radio-group
            :model-value="settings.labelPlacement"
            size="small"
            @update:model-value="(v: FormLabelPlacement) => upd('labelPlacement', v)"
          >
            <el-radio-button
              v-for="opt in formLabelPlacementOptions"
              :key="opt.value"
              :value="opt.value"
            >
              {{ opt.label }}
            </el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="表单尺寸">
          <el-radio-group
            :model-value="settings.size"
            size="small"
            @update:model-value="(v: FormSize) => upd('size', v)"
          >
            <el-radio-button
              v-for="opt in formSizeOptions"
              :key="opt.value"
              :value="opt.value"
            >
              {{ opt.label }}
            </el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="标签后缀">
          <el-input
            :model-value="settings.labelSuffix"
            placeholder="如 ：或 :"
            clearable
            @update:model-value="v => upd('labelSuffix', v || '')"
          />
        </el-form-item>
      </el-form>
    </section>

    <section class="form-props-section">
      <div class="form-props-section__title">校验与按钮</div>
      <el-form label-position="top" size="small">
        <el-row :gutter="8">
          <el-col :span="12">
            <el-form-item label="显示必填星号">
              <el-switch
                :model-value="settings.showRequireMark"
                @update:model-value="v => upd('showRequireMark', v)"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="显示校验信息">
              <el-switch
                :model-value="settings.showFeedback"
                @update:model-value="v => upd('showFeedback', v)"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="8">
          <el-col :span="12">
            <el-form-item label="预览提交按钮">
              <el-switch
                :model-value="settings.showSubmitBtn"
                @update:model-value="v => upd('showSubmitBtn', v)"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预览重置按钮">
              <el-switch
                :model-value="settings.showResetBtn"
                @update:model-value="v => upd('showResetBtn', v)"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <div class="form-props-panel__hint">
          提交流程表单时由页面操作区负责提交；此处按钮仅影响设计器预览。
        </div>
      </el-form>
    </section>

    <section class="form-props-section">
      <div class="form-props-section__title">表单事件</div>
      <el-form label-position="top" size="small">
        <el-form-item
          v-for="ev in FORM_EVENT_DEFS"
          :key="ev.key"
          :label="ev.label"
        >
          <el-input
            type="textarea"
            :rows="2"
            :model-value="settings[ev.key] || ''"
            :placeholder="ev.placeholder || `参数：${ev.args}`"
            @update:model-value="v => updEvent(ev.key, v)"
          />
          <div class="form-props-panel__hint">
            {{ ev.hint }}；参数：{{ ev.args }}
          </div>
        </el-form-item>
        <el-alert type="info" :bordered="false" class="form-props-panel__alert">
          填写函数体即可；api 提供 formData / getValue / setValue / validate / reset
        </el-alert>
      </el-form>
    </section>
  </div>
</template>

<style scoped>
.form-props-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-props-section__title {
  margin-bottom: 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--n-text-color-2);
}

.form-props-panel__hint {
  margin-top: 4px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--n-text-color-3);
}

.form-props-panel__alert {
  margin-top: 4px;
}
</style>
