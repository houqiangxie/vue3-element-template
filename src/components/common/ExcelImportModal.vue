<script setup lang="ts">
import { CloudUploadOutline, DownloadOutline } from '@vicons/ionicons5'
import {
  ElAlert,
  ElButton,
  ElIcon,
  ElSpace,
  ElUpload,
  type UploadRawFile,
  type UploadUserFile,
} from 'element-plus'
import CommonModal from '@/components/common/modal/CommonModal.vue'

const props = withDefaults(defineProps<{
  title?: string
  /** 提示文案 */
  tip?: string
  /** 接受的文件类型 */
  accept?: string
  /** 模板下载：URL 或回调 */
  templateUrl?: string
  onDownloadTemplate?: () => void | Promise<void>
  /**
   * 导入处理（上传文件到后端）：
   * - 抛错表示失败
   */
  onImport?: (file: File) => void | Promise<void | { success?: number, failure?: number, message?: string }>
  /** 最大文件大小 MB */
  maxSizeMb?: number
}>(), {
  title: '导入 Excel',
  tip: '请先下载模板，按格式填写后上传。',
  accept: '.xlsx,.xls',
  maxSizeMb: 10,
})

const emit = defineEmits<{
  success: []
}>()

const visible = defineModel<boolean>({ default: false })
const loading = ref(false)
const fileList = ref<UploadUserFile[]>([])
const pendingFile = ref<File | null>(null)
const { message } = useConfirm()

function beforeUpload(raw: UploadRawFile) {
  const maxBytes = (props.maxSizeMb || 10) * 1024 * 1024
  if (raw.size > maxBytes) {
    message.warning(`文件大小不能超过 ${props.maxSizeMb}MB`)
    return false
  }
  pendingFile.value = raw
  return false
}

function onFileListChange(list: UploadUserFile[]) {
  fileList.value = list.slice(-1)
  const last = list[list.length - 1]
  if (last?.raw)
    pendingFile.value = last.raw
}

async function handleDownloadTemplate() {
  if (props.onDownloadTemplate) {
    await props.onDownloadTemplate()
    return
  }
  if (props.templateUrl)
    window.open(props.templateUrl, '_blank')
}

async function handleConfirm() {
  if (!pendingFile.value) {
    message.warning('请先选择文件')
    return
  }
  if (!props.onImport) {
    message.warning('未配置导入处理')
    return
  }
  loading.value = true
  try {
    const result = await props.onImport(pendingFile.value)
    if (result && typeof result === 'object') {
      const success = result.success ?? 0
      const failure = result.failure ?? 0
      message.success(result.message || `导入完成：成功 ${success}，失败 ${failure}`)
    }
    else {
      message.success('导入成功')
    }
    visible.value = false
    fileList.value = []
    pendingFile.value = null
    emit('success')
  }
  catch (e: unknown) {
    message.error(e instanceof Error ? e.message : '导入失败')
  }
  finally {
    loading.value = false
  }
}

function handleCancel() {
  fileList.value = []
  pendingFile.value = null
}
</script>

<template>
  <CommonModal
    v-model="visible"
    :title="title"
    :width="520"
    :loading="loading"
    confirm-text="确定导入"
    @confirm="handleConfirm"
    @cancel="handleCancel"
  >
    <ElSpace direction="vertical" :size="16" style="width: 100%">
      <ElAlert type="info" :closable="false" show-icon>
        {{ tip }}
      </ElAlert>

      <ElSpace>
        <ElButton
          v-if="templateUrl || onDownloadTemplate"
          @click="handleDownloadTemplate"
        >
          <template #icon>
            <ElIcon><DownloadOutline /></ElIcon>
          </template>
          下载模板
        </ElButton>
      </ElSpace>

      <ElUpload
        drag
        :auto-upload="false"
        :limit="1"
        :accept="accept"
        :file-list="fileList"
        :before-upload="beforeUpload"
        @update:file-list="onFileListChange"
      >
        <div class="excel-import__drag">
          <ElIcon :size="40"><CloudUploadOutline /></ElIcon>
          <p style="margin: 8px 0 0">
            点击或拖拽文件到此处
          </p>
        </div>
      </ElUpload>
    </ElSpace>
  </CommonModal>
</template>

<style scoped>
.excel-import__drag {
  padding: 12px 0;
  text-align: center;
}
</style>
