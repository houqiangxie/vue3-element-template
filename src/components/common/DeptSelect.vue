<script setup lang="ts">
import { SearchOutline } from '@vicons/ionicons5'
import { ElIcon, ElInput, ElTree, ElTreeSelect } from 'element-plus'
import { deptToTreeSelectData, listDept } from '@/api/system/dept'

export type DeptTreeNode = ReturnType<typeof deptToTreeSelectData>[number]

const props = withDefaults(defineProps<{
  /** panel=左侧树；select=表单下拉 */
  mode?: 'panel' | 'select'
  title?: string
  placeholder?: string
  /** 仅加载启用部门 */
  onlyEnabled?: boolean
  clearable?: boolean
  filterable?: boolean
  disabled?: boolean
  multiple?: boolean
  checkable?: boolean
  /** 自定义数据；不传则自动拉取 */
  data?: DeptTreeNode[]
}>(), {
  mode: 'panel',
  title: '组织机构',
  placeholder: '请输入部门名称',
  onlyEnabled: true,
  clearable: true,
  filterable: true,
  disabled: false,
  multiple: false,
  checkable: false,
})

const emit = defineEmits<{
  change: [keys: number[], nodes: DeptTreeNode[]]
  loaded: [data: DeptTreeNode[]]
}>()

const selectedKeys = defineModel<number | number[] | null>({ default: null })

const filter = ref('')
const loading = ref(false)
const innerData = ref<DeptTreeNode[]>([])
const treeRef = ref<InstanceType<typeof ElTree>>()

const treeData = computed(() => props.data ?? innerData.value)

const treeProps = { label: 'label', children: 'children', value: 'key' }

const currentKey = computed(() => {
  const v = selectedKeys.value
  if (v == null || Array.isArray(v))
    return undefined
  return v
})

const checkedKeys = computed(() => {
  const v = selectedKeys.value
  if (v == null)
    return []
  return Array.isArray(v) ? v : [v]
})

async function loadDepts() {
  if (props.data)
    return
  loading.value = true
  try {
    const query = props.onlyEnabled ? { status: '1' } : {}
    const { data } = await listDept(query)
    innerData.value = deptToTreeSelectData(data ?? [])
    emit('loaded', innerData.value)
  }
  finally {
    loading.value = false
  }
}

function findNodes(nodes: DeptTreeNode[], keys: Array<string | number>): DeptTreeNode[] {
  const keySet = new Set(keys.map(String))
  const result: DeptTreeNode[] = []
  const walk = (list: DeptTreeNode[]) => {
    for (const node of list) {
      if (keySet.has(String(node.key)))
        result.push(node)
      if (node.children?.length)
        walk(node.children)
    }
  }
  walk(nodes)
  return result
}

function filterNode(value: string, data: Record<string, unknown>) {
  if (!value)
    return true
  return String(data.label ?? '').toLowerCase().includes(value.toLowerCase())
}

watch(filter, (v) => {
  treeRef.value?.filter(v || '')
})

function onNodeClick(data: DeptTreeNode) {
  if (props.checkable)
    return
  const key = Number(data.key)
  selectedKeys.value = key
  emit('change', [key], findNodes(treeData.value, [key]))
}

function onCheck(_data: DeptTreeNode, ctx: { checkedKeys: Array<string | number> }) {
  const nums = ctx.checkedKeys.map(Number).filter(n => !Number.isNaN(n))
  selectedKeys.value = nums
  emit('change', nums, findNodes(treeData.value, ctx.checkedKeys))
}

function onTreeSelectUpdate(value: string | number | Array<string | number> | null) {
  if (Array.isArray(value)) {
    const nums = value.map(Number)
    selectedKeys.value = nums
    emit('change', nums, findNodes(treeData.value, value))
    return
  }
  const num = value == null ? null : Number(value)
  selectedKeys.value = num
  emit('change', num == null ? [] : [num], num == null ? [] : findNodes(treeData.value, [num]))
}

onMounted(() => {
  loadDepts()
})

watch(() => props.data, (val) => {
  if (val)
    emit('loaded', val)
})

defineExpose({ reload: loadDepts, treeData })
</script>

<template>
  <!-- 左侧筛选面板 -->
  <aside v-if="mode === 'panel'" class="page-container__aside dept-select-panel" v-loading="loading">
    <div v-if="title" class="page-container__aside-title">{{ title }}</div>
    <ElInput
      v-model="filter"
      clearable
      :placeholder="placeholder"
      size="small"
      class="page-container__aside-search"
    >
      <template #prefix>
        <ElIcon :size="14"><SearchOutline /></ElIcon>
      </template>
    </ElInput>
    <ElTree
      ref="treeRef"
      :data="treeData"
      node-key="key"
      :props="treeProps"
      :highlight-current="!checkable"
      :show-checkbox="checkable"
      :current-node-key="currentKey"
      :default-checked-keys="checkable ? checkedKeys : undefined"
      :filter-node-method="filterNode"
      @node-click="onNodeClick"
      @check="onCheck"
    />
  </aside>

  <!-- 表单下拉 -->
  <ElTreeSelect
    v-else
    :model-value="selectedKeys as any"
    :data="treeData as any"
    :props="treeProps"
    node-key="key"
    :placeholder="placeholder"
    :clearable="clearable"
    :filterable="filterable"
    :disabled="disabled"
    :multiple="multiple"
    :loading="loading"
    check-strictly
    style="width: 100%"
    @update:model-value="onTreeSelectUpdate"
  />
</template>
