<template>
  <div class="server-monitor">
    <div class="server-monitor__toolbar">
      <el-button type="primary" :loading="loading" @click="loadServer">
        刷新
      </el-button>
    </div>

    <el-skeleton :loading="loading" animated>
      <el-row :gutter="[16, 16]">
        <el-col :xs="24" :md="12">
          <el-card header="CPU" shadow="never">
            <el-descriptions :column="1" label-position="left" size="small">
              <el-descriptions-item label="核心数">
                {{ info?.cpu.cpuNum ?? '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="用户使用率">
                <UsageBar :model-value="info?.cpu.used" />
              </el-descriptions-item>
              <el-descriptions-item label="系统使用率">
                <UsageBar :model-value="info?.cpu.sys" />
              </el-descriptions-item>
              <el-descriptions-item label="当前空闲率">
                <UsageBar :model-value="info?.cpu.free" status="success" />
              </el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-col>

        <el-col :xs="24" :md="12">
          <el-card header="内存" shadow="never">
            <el-descriptions :column="1" label-position="left" size="small">
              <el-descriptions-item label="总内存">
                {{ formatGb(info?.mem.total) }}
              </el-descriptions-item>
              <el-descriptions-item label="已用内存">
                {{ formatGb(info?.mem.used) }}
              </el-descriptions-item>
              <el-descriptions-item label="剩余内存">
                {{ formatGb(info?.mem.free) }}
              </el-descriptions-item>
              <el-descriptions-item label="使用率">
                <UsageBar :model-value="info?.mem.usage" />
              </el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-col>

        <el-col :xs="24" :md="12">
          <el-card header="服务器信息" shadow="never">
            <el-descriptions :column="1" label-position="left" size="small">
              <el-descriptions-item label="服务器名称">
                {{ info?.sys.computerName || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="服务器 IP">
                {{ info?.sys.computerIp || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="操作系统">
                {{ info?.sys.osName || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="系统架构">
                {{ info?.sys.osArch || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="项目路径">
                {{ info?.sys.userDir || '-' }}
              </el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-col>

        <el-col :xs="24" :md="12">
          <el-card header="JVM" shadow="never">
            <el-descriptions :column="1" label-position="left" size="small">
              <el-descriptions-item label="名称">
                {{ info?.jvm.name || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="版本">
                {{ info?.jvm.version || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="启动时间">
                {{ info?.jvm.startTime || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="运行时长">
                {{ info?.jvm.runTime || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="安装路径">
                {{ info?.jvm.home || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="最大可用">
                {{ formatGb(info?.jvm.max) }}
              </el-descriptions-item>
              <el-descriptions-item label="占用内存">
                {{ formatGb(info?.jvm.total) }}
              </el-descriptions-item>
              <el-descriptions-item label="已用内存">
                {{ formatGb(info?.jvm.used) }}
              </el-descriptions-item>
              <el-descriptions-item label="使用率">
                <UsageBar :model-value="info?.jvm.usage" />
              </el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-col>

        <el-col :span="24">
          <el-card header="磁盘状态" shadow="never">
            <el-table
              :columns="diskColumns"
              :data="info?.sysFiles || []"
              :bordered="false"
              size="small"
              :pagination="false"
            />
          </el-card>
        </el-col>
      </el-row>
    </el-skeleton>
  </div>
</template>

<script setup lang="tsx">
import type { DataTableColumns } from '@/components/common/table/tableTypes'
import { ElProgress as NProgress } from 'element-plus'
import { getServer } from '@/api/system/server'
import type { ServerInfo, ServerSysFile } from '@/api/system/types'
import { unwrapData } from '@/utils/fetch'

defineOptions({ name: 'Monitor-Server' })

const loading = ref(false)
const info = ref<ServerInfo | null>(null)

function formatGb(val?: number) {
  if (val == null || Number.isNaN(val))
    return '-'
  return `${val} GB`
}

function usageStatus(value?: number): 'success' | 'warning' | 'error' | 'info' {
  if (value == null)
    return 'info'
  if (value >= 90)
    return 'error'
  if (value >= 70)
    return 'warning'
  return 'success'
}

function UsageBar(props: { value?: number, status?: 'success' | 'warning' | 'error' | 'info' }) {
  const value = props.value ?? 0
  return (
    <div class="server-monitor__usage">
      <span class="server-monitor__usage-text">{value.toFixed(2)}%</span>
      <NProgress
        type="line"
        percentage={Math.min(100, Math.max(0, value))}
        status={props.status || usageStatus(value)}
        show-indicator={false}
        height={8}
      />
    </div>
  )
}

const diskColumns: DataTableColumns<ServerSysFile> = [
  { title: '盘符路径', key: 'dirName', ellipsis: { tooltip: true } },
  { title: '文件系统', key: 'sysTypeName', width: 100 },
  { title: '盘符类型', key: 'typeName', width: 100 },
  { title: '总大小', key: 'total', width: 100 },
  { title: '可用大小', key: 'free', width: 100 },
  { title: '已用大小', key: 'used', width: 100 },
  {
    title: '已用百分比',
    key: 'usage',
    width: 180,
    render: (row) => <UsageBar value={row.usage} />,
  },
]

async function loadServer() {
  loading.value = true
  try {
    const res = await getServer()
    info.value = unwrapData(res)
  }
  finally {
    loading.value = false
  }
}

onMounted(loadServer)
</script>

<style scoped>
.server-monitor {
  overflow: auto;
}

.server-monitor__toolbar {
  margin-bottom: 12px;
}

.server-monitor__usage {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 120px;
}

.server-monitor__usage-text {
  font-size: 12px;
  color: var(--n-text-color-3);
}
</style>
