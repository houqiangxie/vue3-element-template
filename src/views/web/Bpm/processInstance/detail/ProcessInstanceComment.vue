<template>
  <div class="bpm-comment">
    <div class="bpm-comment__editor">
      <el-input
        v-model="content"
        type="textarea"
        :rows="3"
        maxlength="500"
        show-count
        placeholder="请输入评论内容"
      />
      <div class="bpm-comment__actions">
        <el-button type="primary" :loading="submitting" :disabled="!content.trim()" @click="submit">
          发表评论
        </el-button>
      </div>
    </div>

    <div v-loading="loading">
      <el-empty v-if="!loading && !list.length" description="暂无评论" />
      <el-timeline v-else>
        <el-timeline-item
          v-for="item in list"
          :key="item.id"
          :timestamp="item.createTime"
          placement="top"
        >
          <div class="bpm-comment__title">{{ item.userNickname || '匿名用户' }}</div>
          <div class="bpm-comment__content">{{ item.content }}</div>
        </el-timeline-item>
      </el-timeline>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  createProcessInstanceComment,
  getProcessInstanceCommentList,
} from '@/api/bpm/processInstance'
import { useMessage } from '@/hooks/useMessage'

defineOptions({ name: 'ProcessInstanceComment' })

const props = defineProps<{
  processInstanceId: string
}>()

const message = useMessage()
const loading = ref(false)
const submitting = ref(false)
const content = ref('')
const list = ref<any[]>([])

async function loadList() {
  if (!props.processInstanceId)
    return
  loading.value = true
  try {
    const data = await getProcessInstanceCommentList(props.processInstanceId) as any
    list.value = Array.isArray(data) ? data : (data?.list || [])
  }
  catch {
    list.value = []
  }
  finally {
    loading.value = false
  }
}

async function submit() {
  const text = content.value.trim()
  if (!text) {
    message.warning('请输入评论内容')
    return
  }
  submitting.value = true
  try {
    await createProcessInstanceComment({
      processInstanceId: props.processInstanceId,
      content: text,
    })
    content.value = ''
    message.success('评论成功')
    await loadList()
  }
  catch (e: any) {
    message.error(e?.message || '评论失败')
  }
  finally {
    submitting.value = false
  }
}

watch(() => props.processInstanceId, () => loadList(), { immediate: true })

defineExpose({ refresh: loadList })
</script>

<style scoped>
.bpm-comment {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.bpm-comment__actions {
  margin-top: 8px;
  display: flex;
  justify-content: flex-end;
}

.bpm-comment__title {
  font-weight: 600;
  margin-bottom: 4px;
}

.bpm-comment__content {
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
