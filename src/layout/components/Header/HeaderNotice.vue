<script setup lang="ts">
import { BellOutlined } from '@vicons/antd'
import { ElBadge, ElEmpty, ElIcon, ElPopover, ElTag } from 'element-plus'
import { listNotice } from '@/api/system/notice'
import type { SysNotice } from '@/api/system/types'
import { useNotificationStore } from '@/store/notification'

const router = useRouter()
const notificationStore = useNotificationStore()
const loading = ref(false)
const notices = ref<SysNotice[]>([])
const popoverVisible = ref(false)

const unread = computed(() => notificationStore.unreadCount + notices.value.length)

async function loadNotices() {
  loading.value = true
  try {
    const { data } = await listNotice({ pageNum: 1, pageSize: 8, status: '1' })
    notices.value = data?.rows ?? []
  }
  catch {
    notices.value = []
  }
  finally {
    loading.value = false
  }
}

watch(popoverVisible, (show) => {
  if (show) {
    loadNotices()
    notificationStore.markAllRead()
  }
})

function goNoticePage() {
  router.push({ name: 'System-Notice' }).catch(() => {
    router.push('/system/notice').catch(() => {})
  })
}

function typeLabel(type: SysNotice['noticeType'] | string) {
  return type === '2' ? '公告' : '通知'
}

function wsTypeLabel(type: string) {
  if (type === 'warning')
    return '预警'
  if (type === 'system')
    return '系统'
  return '推送'
}
</script>

<template>
  <div class="header-notice-wrap">
    <ElPopover
      v-model:visible="popoverVisible"
      trigger="click"
      placement="bottom-end"
      :width="360"
    >
      <template #reference>
        <div class="header-notice__trigger">
          <el-tooltip content="通知公告" placement="bottom">
            <ElBadge :value="unread" :max="99" :hidden="unread <= 0">
              <ElIcon :size="18"><BellOutlined /></ElIcon>
            </ElBadge>
          </el-tooltip>
        </div>
      </template>

      <div v-loading="loading" class="header-notice">
        <div class="header-notice__title">
          通知公告
          <ElTag v-if="notificationStore.connected" size="small" type="success">
            {{ notificationStore.transport === 'ws' ? '实时' : '轮询' }}
          </ElTag>
        </div>
        <div
          v-if="notificationStore.messages.length || notices.length"
          class="header-notice__list"
        >
          <div
            v-for="item in notificationStore.messages"
            :key="item.id"
            class="header-notice__item"
            @click="notificationStore.markRead(item.id)"
          >
            <div class="header-notice__item-header">
              <div class="header-notice__item-title">{{ item.title }}</div>
              <ElTag size="small" :type="item.type === 'warning' ? 'warning' : 'info'">
                {{ wsTypeLabel(item.type) }}
              </ElTag>
            </div>
            <div class="header-notice__item-desc">{{ item.content || item.time }}</div>
          </div>
          <div
            v-for="item in notices"
            :key="`notice-${item.noticeId}`"
            class="header-notice__item"
            @click="goNoticePage"
          >
            <div class="header-notice__item-header">
              <div class="header-notice__item-title">{{ item.noticeTitle }}</div>
              <ElTag size="small" :type="item.noticeType === '2' ? 'warning' : 'info'">
                {{ typeLabel(item.noticeType) }}
              </ElTag>
            </div>
            <div v-if="item.createTime" class="header-notice__item-desc">{{ item.createTime }}</div>
          </div>
        </div>
        <ElEmpty v-else description="暂无通知" style="padding: 24px 0" />
        <div class="header-notice__footer" @click="goNoticePage">
          查看更多
        </div>
      </div>
    </ElPopover>
  </div>
</template>

<style scoped>
.header-notice-wrap {
  display: inline-flex;
  align-items: stretch;
  align-self: stretch;
  height: 100%;
}

.header-notice__trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 0 12px;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
}

.header-notice__trigger:hover {
  background: #f8f8f9;
}

.header-notice__title {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 4px 10px;
  font-size: 14px;
  font-weight: 600;
}

.header-notice__list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-notice__item {
  padding: 8px 4px;
  border-radius: 4px;
  cursor: pointer;
}

.header-notice__item:hover {
  background: var(--el-fill-color-light);
}

.header-notice__item-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.header-notice__item-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--el-text-color-primary);
}

.header-notice__item-desc {
  margin-top: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  line-height: 1.4;
}

.header-notice__footer {
  margin-top: 8px;
  padding-top: 10px;
  border-top: 1px solid #f0f0f0;
  text-align: center;
  font-size: 13px;
  color: #18a058;
  cursor: pointer;
}
</style>
