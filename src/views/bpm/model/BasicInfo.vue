<template>
  <el-form ref="formRef" :model="modelData" :rules="rules" label-width="120px" class="mt-20px">
    <el-form-item label="流程标识" path="key" class="mb-20px">
      <div class="flex items-center">
        <el-input
          class="!w-440px"
          v-model="modelData.key"
          :disabled="!!modelData.id"
          placeholder="请输入流程标识，以字母或下划线开头"
        />
        <el-tooltip trigger="hover" placement="top">
          <Icon icon="ep:question-filled" class="ml-5px" />
          <template #content>
{{ modelData.id ? '流程标识不可修改！' : '新建后，流程标识不可修改！' }}
          </template>
        </el-tooltip>
      </div>
    </el-form-item>
    <el-form-item label="流程名称" path="name" class="mb-20px">
      <el-input
        v-model="modelData.name"
        clearable
        placeholder="请输入流程名称"
      />
    </el-form-item>
    <el-form-item label="流程分类" path="category" class="mb-20px">
      <el-select class="!w-full" v-model="modelData.category" clearable placeholder="请选择流程分类">
  <el-option v-for="__opt in (categoryOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" />
</el-select>
    </el-form-item>
    <el-form-item label="流程图标" class="mb-20px">
      <UploadFile
        :model-value="iconFiles"
        :limit="1"
        file-type="img"
        :is-show-tip="false"
        @update:model-value="onIconChange"
      />
    </el-form-item>
    <el-form-item label="流程描述" path="description" class="mb-20px">
      <el-input v-model="modelData.description" clearable type="textarea" />
    </el-form-item>
    <el-form-item label="流程类型" path="type" class="mb-20px">
      <el-radio-group v-model="modelData.type">
        <el-radio
          v-for="dict in getIntDictOptions(DICT_TYPE.BPM_MODEL_TYPE)"
          :key="String(dict.value)"
          :value="dict.value"
        >
          {{ dict.label }}
        </el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item label="是否可见" path="visible" class="mb-20px">
      <el-radio-group v-model="modelData.visible">
        <el-radio
          v-for="dict in getBoolDictOptions(DICT_TYPE.INFRA_BOOLEAN_STRING)"
          :key="String(dict.value)"
          :value="dict.value"
        >
          {{ dict.label }}
        </el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item label="谁可以发起" path="startUserType" class="mb-20px">
      <el-select v-model="modelData.startUserType" placeholder="请选择谁可以发起" @update:model-value="handleStartUserTypeChange">
  <el-option v-for="__opt in (startUserTypeOptions)" :key="String(__opt.value)" :label="__opt.label" :value="__opt.value" :disabled="__opt.disabled" />
</el-select>
      <div v-if="modelData.startUserType === 1" class="mt-2 w-full">
        <UserSelect v-model="modelData.startUserIds" multiple placeholder="选择发起人" />
      </div>
      <div v-if="modelData.startUserType === 2" class="mt-2 w-full">
        <DeptSelect
          v-model="modelData.startDeptIds"
          mode="select"
          multiple
          placeholder="选择发起部门"
        />
      </div>
    </el-form-item>
    <el-form-item label="流程管理员" path="managerUserIds" class="mb-20px">
      <UserSelect v-model="modelData.managerUserIds" multiple placeholder="选择流程管理员" />
    </el-form-item>
  </el-form>
</template>

<script lang="ts" setup>
import type { FormInstance, FormRules } from 'element-plus'
import { DICT_TYPE, getBoolDictOptions, getIntDictOptions } from '@/utils/dict'
import type { UploadedFileItem } from '@/utils/file'
import { CategoryVO } from '@/api/bpm/category'
import UploadFile from '@/components/common/UploadFile.vue'
import UserSelect from '@/components/common/UserSelect.vue'
import DeptSelect from '@/components/common/DeptSelect.vue'
import { Icon } from '@/components/Icon'

const props = defineProps({
  categoryList: {
    type: Array as PropType<CategoryVO[]>,
    required: true
  },
  userList: {
    type: Array,
    required: true
  },
  deptList: {
    type: Array,
    required: true
  }
})

const formRef = ref<FormInstance | null>(null)

const categoryOptions = computed(() =>
  props.categoryList.map((category) => ({
    label: category.name,
    value: category.code
  }))
)

const startUserTypeOptions = [
  { label: '全员', value: 0 },
  { label: '指定人员', value: 1 },
  { label: '指定部门', value: 2 }
]

const rules: FormRules = {
  name: [{ required: true, message: '流程名称不能为空', trigger: ['blur', 'input'] }],
  key: [
    { required: true, message: '流程标识不能为空', trigger: ['blur', 'input'] },
    {
      validator: (_rule, value: string) => {
        if (!value) return true
        if (!/^[a-zA-Z_][\-_.0-9_a-zA-Z$]*$/.test(value)) {
          return new Error('只能包含字母、数字、下划线、连字符和点号，且必须以字母或下划线开头')
        }
        return true
      },
      trigger: ['blur', 'input']
    }
  ],
  category: [{ required: true, message: '流程分类不能为空', trigger: ['blur', 'change'] }],
  type: [{ type: 'number', required: true, message: '流程类型不能为空', trigger: ['change'] }],
  visible: [{ type: 'boolean', required: true, message: '是否可见不能为空', trigger: ['change'] }],
  managerUserIds: [{ type: 'array', required: true, message: '流程管理员不能为空', trigger: ['change'] }]
}

const modelData = defineModel<any>()

const iconFiles = computed<UploadedFileItem[]>(() => {
  const icon = modelData.value?.icon
  if (!icon) return []
  if (typeof icon === 'string')
    return [{ url: icon, name: 'icon' }]
  return Array.isArray(icon) ? icon : [icon]
})

function onIconChange(files: UploadedFileItem[]) {
  const first = files?.[0]
  modelData.value.icon = first?.url || first?.fileUrl || first?.filePath || ''
}

const handleStartUserTypeChange = (value: number) => {
  if (value === 0) {
    modelData.value = {
      ...modelData.value,
      startUserIds: [],
      startDeptIds: []
    }
  } else if (value === 1) {
    modelData.value = {
      ...modelData.value,
      startDeptIds: []
    }
  } else if (value === 2) {
    modelData.value = {
      ...modelData.value,
      startUserIds: []
    }
  }
}

const validate = async () => {
  await formRef.value?.validate()
}

defineExpose({
  validate
})
</script>
