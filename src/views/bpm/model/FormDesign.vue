<template>
  <el-form ref="formRef" :model="modelData" :rules="rules" label-width="120px" class="mt-20px">
    <el-form-item label="表单类型" path="formType" class="mb-20px">
      <el-radio-group v-model="modelData.formType">
        <el-radio
          v-for="dict in getIntDictOptions(DICT_TYPE.BPM_MODEL_FORM_TYPE)"
          :key="String(dict.value)"
          :value="dict.value"
        >
          {{ dict.label }}
        </el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item v-if="modelData.formType === BpmModelFormType.NORMAL" label="流程表单" path="formId">
      <div class="flex items-center w-full" style="gap: 8px">
        <el-select v-model="modelData.formId" clearable style="flex: 1">
  <el-option v-for="__opt in (formOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" />
</el-select>
        <el-button
          v-if="modelData.formId"
          text
          type="primary"
          @click="goFormDesign"
        >
          设计表单
        </el-button>
        <el-button text type="primary" @click="goFormManage">
          表单管理
        </el-button>
      </div>
    </el-form-item>
    <el-form-item
      v-if="modelData.formType === BpmModelFormType.CUSTOM"
      label="表单提交路由"
      path="formCustomCreatePath"
    >
      <div class="flex items-center">
        <el-input
          v-model="modelData.formCustomCreatePath"
          placeholder="如 /Bpm/oa/leave/create 或 bpm/oa/leave/create.vue"
          style="width: 330px"
        />
        <el-tooltip trigger="hover" placement="top">
          <Icon icon="ep:question" class="ml-5px" />
          <template #content>
自定义表单的提交路径：路由地址（如 /Bpm/oa/leave/create）或组件路径（如 bpm/oa/leave/create.vue）
          </template>
        </el-tooltip>
      </div>
    </el-form-item>
    <el-form-item
      v-if="modelData.formType === BpmModelFormType.CUSTOM"
      label="表单查看地址"
      path="formCustomViewPath"
    >
      <div class="flex items-center">
        <el-input
          v-model="modelData.formCustomViewPath"
          placeholder="如 bpm/oa/leave/detail.vue"
          style="width: 330px"
        />
        <el-tooltip trigger="hover" placement="top">
          <Icon icon="ep:question" class="ml-5px" />
          <template #content>
自定义表单的查看组件地址，例如：bpm/oa/leave/detail.vue（将内嵌到流程详情）
          </template>
        </el-tooltip>
      </div>
    </el-form-item>

    <div
      v-if="modelData.formType === BpmModelFormType.NORMAL && modelData.formId"
      class="mt-20px"
    >
      <div class="flex items-center mb-15px">
        <div class="h-15px w-4px bg-[#1890ff] mr-10px"></div>
        <span class="text-15px font-bold">表单预览</span>
      </div>

      <el-form
        v-if="builderPreviewFields.length"
        :model="previewModel"
        :label-position="previewSettings.labelPlacement"
        :label-width="previewSettings.labelWidth"
        :size="previewSettings.size"
        :show-require-mark="previewSettings.showRequireMark"
      >
        <CommonForm
          v-model:form-model="previewModel"
          :fields="builderPreviewFields"
          :cols="previewSettings.formCols"
          :label-width="previewSettings.labelWidth"
          :label-suffix="previewSettings.labelSuffix"
          :size="previewSettings.size"
          :show-require-mark="previewSettings.showRequireMark"
          :show-feedback="previewSettings.showFeedback"
          row-gap="12px"
        />
      </el-form>
      <el-space v-else-if="previewFields.length" vertical>
        <el-tag v-for="(f, idx) in previewFields" :key="idx" type="info" :bordered="false">
          {{ f.title || f.field || `字段 ${idx + 1}` }}
          <span v-if="f.required" class="text-red-500">*</span>
        </el-tag>
      </el-space>
      <el-empty v-else description="该表单暂无字段，请先点击「设计表单」" />
    </div>
  </el-form>
</template>

<script lang="ts" setup>
import type { FormInstance, FormRules } from 'element-plus'
import { useRouter } from 'vue-router'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import * as FormApi from '@/api/bpm/form'
import {
  DEFAULT_BPM_FORM_SETTINGS,
  isFormBuilderConf,
  listBpmFormFieldMeta,
  parseFormFields,
  resolveFieldDictOptions,
  toBpmFormSettings,
  unpackBpmForm,
  type BpmFormFieldMeta,
  type BpmFormSettings,
} from '@/components/common/FormBuilder/bpmForm'
import { getRuntimeField } from '@/components/common/FormBuilder/compile'
import { fetchDictOptions } from '@/hooks/useDict'
import { BpmModelFormType } from '@/utils/constants'
import { Icon } from '@/components/Icon'
import { resolveBpmRouteName } from '@/views/web/Bpm/routeNames'

const props = defineProps({
  formList: {
    type: Array,
    required: true
  }
})

const router = useRouter()
const formRef = ref<FormInstance | null>(null)

const formOptions = computed(() =>
  (props.formList as Array<{ id: number | string; name: string }>).map((form) => ({
    label: form.name,
    value: form.id
  }))
)

const modelData = defineModel<any>()

const previewModel = ref<Record<string, unknown>>({})
const previewSettings = ref<BpmFormSettings>({ ...DEFAULT_BPM_FORM_SETTINGS })
const builderPreviewFields = ref<any[]>([])
const previewFields = ref<Array<Record<string, any>>>([])

async function loadFormPreview(formId: number | string) {
  builderPreviewFields.value = []
  previewFields.value = []
  previewModel.value = {}
  previewSettings.value = { ...DEFAULT_BPM_FORM_SETTINGS }
  if (!formId)
    return
  const data = await FormApi.getForm(Number(formId)) as FormApi.FormVO
  if (isFormBuilderConf(data.conf) || (data.fields || []).some((f) => {
    try {
      const obj = typeof f === 'string' ? JSON.parse(f) : f
      return !!(obj?.key || obj?.component)
    }
    catch {
      return false
    }
  })) {
    const unpacked = unpackBpmForm(data.conf, data.fields)
    previewSettings.value = toBpmFormSettings(unpacked)
    const runtime = unpacked.fields
      .map(f => getRuntimeField(f))
      .filter(f => f.form !== false)
    builderPreviewFields.value = await resolveFieldDictOptions(runtime, fetchDictOptions)
    previewFields.value = listBpmFormFieldMeta(data.fields)
  }
  else {
    const fields: BpmFormFieldMeta[] = []
    ;(data.fields || []).forEach((fieldStr: string) => {
      try {
        parseFormFields(JSON.parse(fieldStr), fields)
      }
      catch {
        // ignore
      }
    })
    previewFields.value = fields
  }
}

watch(
  () => modelData.value.formId,
  async (newFormId) => {
    if (newFormId && modelData.value.formType === BpmModelFormType.NORMAL)
      await loadFormPreview(newFormId)
    else {
      builderPreviewFields.value = []
      previewFields.value = []
    }
  },
  { immediate: true }
)

const rules = computed<FormRules>(() => {
  const base: FormRules = {
    formType: [{ required: true, message: '表单类型不能为空', trigger: ['blur', 'change'] }]
  }
  if (modelData.value?.formType === BpmModelFormType.NORMAL) {
    base.formId = [{ required: true, message: '流程表单不能为空', trigger: ['blur', 'change'] }]
  } else if (modelData.value?.formType === BpmModelFormType.CUSTOM) {
    base.formCustomCreatePath = [
      { required: true, message: '表单提交路由不能为空', trigger: ['blur', 'input'] }
    ]
    base.formCustomViewPath = [
      { required: true, message: '表单查看地址不能为空', trigger: ['blur', 'input'] }
    ]
  }
  return base
})

const validate = async () => {
  await formRef.value?.validate()
}

function goFormManage() {
  router.push({ name: resolveBpmRouteName(router, 'Bpm-Form', 'BpmForm') })
}

function goFormDesign() {
  const id = modelData.value.formId
  if (!id)
    return
  const idStr = String(id)
  if (router.hasRoute('BpmFormDesign')) {
    router.push({ name: 'BpmFormDesign', params: { id: idStr }, query: { bpmFormId: idStr } })
    return
  }
  if (router.hasRoute('Tool-Build')) {
    router.push({ name: 'Tool-Build', query: { bpmFormId: idStr } })
    return
  }
  router.push({
    name: resolveBpmRouteName(router, 'Tool-Build', 'BpmFormDesign'),
    query: { bpmFormId: idStr },
    params: { id: idStr },
  })
}

defineExpose({
  validate
})
</script>
