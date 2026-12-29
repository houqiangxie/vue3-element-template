<template>
  <div class="person-info">
    <el-card header="个人信息" shadow="never" class="person-info__card">
      <el-skeleton :loading="loading" animated>
        <el-alert v-if="error" type="danger" :title="error" class="person-info__alert" />
        <el-descriptions v-else bordered :column="1" label-position="left" size="medium">
          <el-descriptions-item label="用户编号">
            {{ user?.userId ?? '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="登录账号">
            {{ user?.userName ?? '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="用户昵称">
            {{ user?.nickName ?? '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="角色">
            {{ rolesText }}
          </el-descriptions-item>
        </el-descriptions>
      </el-skeleton>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { getInfo, type UserInfo } from '@/api/system/auth'

const loading = ref(false)
const error = ref('')
const user = ref<UserInfo | null>(null)
const roles = ref<string[]>([])

const rolesText = computed(() => {
  if (!roles.value.length)
    return '-'
  return roles.value.join('、')
})

async function loadProfile() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await getInfo()
    user.value = data?.user ?? null
    roles.value = data?.roles ?? []
  }
  catch (e) {
    error.value = e instanceof Error ? e.message : '加载用户信息失败'
    user.value = null
    roles.value = []
  }
  finally {
    loading.value = false
  }
}

onMounted(loadProfile)
</script>

<style scoped>
.person-info {
  padding: 16px;
  overflow: auto;
  background: #f5f7fa;
}

.person-info__card {
  max-width: 560px;
}

.person-info__alert {
  margin-bottom: 12px;
}
</style>
