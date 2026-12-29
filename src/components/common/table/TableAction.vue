<script setup lang="ts" generic="T">
import type { VNode } from 'vue'
import { computed, h, reactive } from 'vue'
import { ElButton as Button, ElDropdown as Dropdown, ElDropdownItem as DropdownItem, ElDropdownMenu as DropdownMenu, ElIcon as Icon, ElPopconfirm as Popconfirm, ElSpace as Space, ElTooltip as Tooltip } from 'element-plus'
import { useDialog } from '@/hooks/useDialog'
import type { ButtonProps, DropdownOption } from '@/components/common/table/tableTypes'
import { ChevronDownOutline } from '@vicons/ionicons5'
import type { TableActionItem, TableActionRenderContext } from './types'
import {
  cleanDividerActions,
  cleanDropdownOptions,
  collectActionMap,
  filterVisibleActions,
  normalizeConfirmConfig,
  resolveActionKey,
  resolveConfirm,
  resolveLabel,
  resolvePopconfirm,
  resolvePopconfirmTitle,
  resolveRowValue,
  splitInlineAndMore,
} from './table-action.utils'
import { renderIcon } from '@/utils/layout'

export type {
  TableActionConfirmConfig,
  TableActionItem,
  TableActionPopconfirmConfig,
  TableActionRenderContext,
} from './types'

/** 表格行操作按钮组：支持权限、气泡/弹窗二次确认、更多收起、下拉子菜单 */
const props = withDefaults(defineProps<{
  row: T
  actions: TableActionItem<T>[]
  /** 超出后收起到「更多」，0 表示全部收起 */
  max?: number
  moreText?: string
  size?: ButtonProps['size']
}>(), {
  max: 10,
  moreText: '更多',
  size: 'small',
})

const dialog = useDialog()
const internalLoading = reactive<Record<string, boolean>>({})

const visibleActions = computed(() =>
  cleanDividerActions(filterVisibleActions(props.actions, props.row)),
)

const actionGroups = computed(() =>
  splitInlineAndMore(visibleActions.value, props.max),
)

const inlineActions = computed(() => actionGroups.value.inline)
const moreActions = computed(() => cleanDividerActions(actionGroups.value.more))

const hasAnyAction = computed(() =>
  inlineActions.value.length > 0 || moreActions.value.length > 0,
)

const moreActionMap = computed(() => collectActionMap(moreActions.value))

function isDisabled(action: TableActionItem<T>) {
  return resolveRowValue(action.disabled, props.row, false)
}

function getLoading(action: TableActionItem<T>, key: string) {
  if (internalLoading[key])
    return true
  return resolveRowValue(action.loading, props.row, false)
}

function getTooltip(action: TableActionItem<T>) {
  return resolveRowValue(action.tooltip, props.row, '')
}

function getLabel(action: TableActionItem<T>) {
  return resolveLabel(action, props.row)
}

function getButtonType(action: TableActionItem<T>) {
  return resolveRowValue(action.type, props.row, 'primary' as ButtonProps['type'])
}

function getPopconfirmConfig(action: TableActionItem<T>) {
  return resolvePopconfirm(action, props.row)
}

function getPopconfirmTitle(action: TableActionItem<T>) {
  return resolvePopconfirmTitle(action, props.row)
}

/** 弹窗确认；与 popconfirm 同时存在时忽略（优先气泡） */
function getConfirmConfig(action: TableActionItem<T>) {
  if (getPopconfirmConfig(action))
    return undefined
  return resolveConfirm(action, props.row)
}

function getRenderContext(action: TableActionItem<T>, key: string): TableActionRenderContext<T> {
  return {
    row: props.row,
    disabled: isDisabled(action),
    loading: getLoading(action, key),
    onClick: () => handleClick(action, key),
  }
}

async function executeClick(action: TableActionItem<T>, key: string) {
  if (!action.onClick)
    return

  const result = action.onClick(props.row)
  if (result && typeof (result as Promise<void>).then === 'function') {
    internalLoading[key] = true
    try {
      await result
    }
    finally {
      internalLoading[key] = false
    }
  }
}

function openDialogConfirm(action: TableActionItem<T>, key: string) {
  const raw = getConfirmConfig(action)
  if (!raw)
    return false

  const config = normalizeConfirmConfig(raw)
  dialog[config.type]({
    title: config.title,
    content: config.content,
    positiveText: config.positiveText,
    negativeText: config.negativeText,
    onPositiveClick: () => executeClick(action, key),
  })
  return true
}

async function handleClick(action: TableActionItem<T>, key: string) {
  if (isDisabled(action) || getLoading(action, key) || !action.onClick)
    return

  if (openDialogConfirm(action, key))
    return

  await executeClick(action, key)
}

function handleMoreSelect(key: string) {
  const action = moreActionMap.value.get(String(key))
  if (!action || action.divider || getPopconfirmConfig(action))
    return
  handleClick(action, String(key))
}

function createButtonProps(action: TableActionItem<T>, key: string) {
  return {
    text: true,
    type: getButtonType(action),
    size: action.size ?? props.size,
    disabled: isDisabled(action),
    loading: getLoading(action, key),
  }
}

function createButtonSlots(action: TableActionItem<T>, withArrow = false) {
  const label = getLabel(action)

  return {
    icon: action.icon
      ? () => h(Icon, null, { default: () => h(action.icon!) })
      : undefined,
    default: () => withArrow
      ? h('span', { class: 'table-action__label' }, [
          label,
          h(Icon, { size: 14, class: 'table-action__arrow' }, {
            default: () => h(ChevronDownOutline),
          }),
        ])
      : label,
  }
}

function wrapWithTooltip(node: VNode, tooltip: string) {
  if (!tooltip)
    return node
  return h(Tooltip, { content: tooltip }, {
    default: () => node,
  })
}

function renderActionButton(action: TableActionItem<T>, key: string) {
  const buttonProps = createButtonProps(action, key)
  const buttonSlots = createButtonSlots(action)
  const popconfirm = getPopconfirmConfig(action)
  const tooltip = getTooltip(action)

  let node: VNode

  if (popconfirm) {
    node = h(
      Popconfirm,
      {
        title: getPopconfirmTitle(action),
        confirmButtonText: typeof popconfirm === 'object' ? popconfirm.positiveText : undefined,
        cancelButtonText: typeof popconfirm === 'object' ? popconfirm.negativeText : undefined,
        onConfirm: () => executeClick(action, key),
      },
      {
        default: () => h(Button, buttonProps, buttonSlots),
      },
    )
  }
  else {
    node = h(
      Button,
      {
        ...buttonProps,
        onClick: () => handleClick(action, key),
      },
      buttonSlots,
    )
  }

  return wrapWithTooltip(node, tooltip)
}

function buildDropdownOptions(
  actions: TableActionItem<T>[],
  prefix = '',
): DropdownOption[] {
  const options: DropdownOption[] = []

  actions.forEach((action, index) => {
    const key = prefix
      ? `${prefix}/${resolveActionKey(action, index)}`
      : resolveActionKey(action, index)

    if (action.divider) {
      options.push({ key, type: 'divider' })
      return
    }

    if (action.children?.length) {
      options.push({
        key,
        label: getLabel(action),
        icon: action.icon ? renderIcon(action.icon) : undefined,
        disabled: isDisabled(action),
        children: buildDropdownOptions(action.children, key),
      })
      return
    }

    const popconfirm = getPopconfirmConfig(action)
    if (popconfirm) {
      options.push({
        key,
        disabled: isDisabled(action),
        label: () => h(
          Popconfirm,
          {
            title: getPopconfirmTitle(action),
            confirmButtonText: typeof popconfirm === 'object' ? popconfirm.positiveText : undefined,
            cancelButtonText: typeof popconfirm === 'object' ? popconfirm.negativeText : undefined,
            onConfirm: () => executeClick(action, key),
          },
          {
            default: () => h(
              'span',
              {
                class: 'table-action__dropdown-item',
                onClick: (event: MouseEvent) => event.stopPropagation(),
              },
              getLabel(action),
            ),
          },
        ),
        icon: action.icon ? renderIcon(action.icon) : undefined,
      })
      return
    }

    options.push({
      key,
      label: getLabel(action),
      icon: action.icon ? renderIcon(action.icon) : undefined,
      disabled: isDisabled(action) || getLoading(action, key),
    })
  })

  return cleanDropdownOptions(options)
}

function renderDropdownLabel(opt: DropdownOption) {
  const label = typeof opt.label === 'function' ? (opt.label as () => VNode)() : opt.label
  if (opt.icon) {
    return h('span', { class: 'table-action__label' }, [
      typeof opt.icon === 'function' ? (opt.icon as () => VNode)() : opt.icon as VNode,
      label as VNode | string,
    ])
  }
  return label as VNode | string
}

function renderOptionsDropdown(
  options: DropdownOption[],
  onSelect: (key: string) => void,
  trigger: () => VNode,
) {
  return h(
    Dropdown,
    {
      trigger: 'click',
      onCommand: (cmd: string | number) => {
        if (cmd == null || cmd === '')
          return
        onSelect(String(cmd))
      },
    },
    {
      default: trigger,
      dropdown: () => h(
        DropdownMenu,
        null,
        () => options.map((opt, index) => {
          if (opt.type === 'divider') {
            return h(DropdownItem, {
              key: String(opt.key ?? `d-${index}`),
              divided: true,
              disabled: true,
            })
          }
          return h(
            DropdownItem,
            {
              key: String(opt.key ?? index),
              command: opt.key as string | number,
              disabled: !!opt.disabled,
              divided: !!opt.divided,
            },
            () => renderDropdownLabel(opt),
          )
        }),
      ),
    },
  )
}

function renderDropdownTrigger(action: TableActionItem<T>, key: string) {
  const options = buildDropdownOptions(action.children ?? [])
  const buttonProps = createButtonProps(action, key)
  const buttonSlots = createButtonSlots(action, true)
  const tooltip = getTooltip(action)

  const dropdown = renderOptionsDropdown(
    options,
    (selectedKey: string) => {
      const actionMap = collectActionMap([action])
      const selected = actionMap.get(selectedKey)
      if (selected && !getPopconfirmConfig(selected))
        handleClick(selected, selectedKey)
    },
    () => h(Button, buttonProps, buttonSlots),
  )

  return wrapWithTooltip(dropdown, tooltip)
}

function renderInlineAction(action: TableActionItem<T>, index: number) {
  const key = resolveActionKey(action, index)

  if (action.render)
    return () => action.render!(props.row, getRenderContext(action, key))

  if (action.divider) {
    return () => h('span', {
      class: 'table-action__divider',
      style: {
        display: 'inline-block',
        width: '1px',
        height: '14px',
        margin: '0 4px',
        background: 'var(--el-border-color, var(--n-divider-color, #efeff5))',
        verticalAlign: 'middle',
      },
    })
  }

  if (action.dropdown || action.children?.length)
    return () => renderDropdownTrigger(action, key)

  return () => renderActionButton(action, key)
}

const moreDropdownOptions = computed(() => buildDropdownOptions(moreActions.value))

const moreDropdownNode = computed(() => {
  if (!moreActions.value.length)
    return null
  return renderOptionsDropdown(
    moreDropdownOptions.value,
    handleMoreSelect,
    () => h(Button, { text: true, size: props.size }, {
      default: () => [
        props.moreText,
        h(Icon, { size: 14, class: 'table-action__more-icon' }, {
          default: () => h(ChevronDownOutline),
        }),
      ],
    }),
  )
})
</script>

<template>
  <Space
    v-if="hasAnyAction"
    :size="8"
    align="center"
    justify="center"
    wrap
    class="table-action"
  >
    <component
      :is="renderInlineAction(action, index)"
      v-for="(action, index) in inlineActions"
      :key="resolveActionKey(action, index)"
    />

    <component :is="moreDropdownNode" v-if="moreDropdownNode" />
  </Space>
</template>

<style scoped>
.table-action {
  width: 100%;
  min-height: 100%;
}

.table-action :deep(.table-action__dropdown-item) {
  display: inline-block;
  width: 100%;
}

.table-action__more-icon {
  margin-left: 2px;
  vertical-align: -2px;
}

.table-action :deep(.table-action__label) {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.table-action :deep(.table-action__arrow) {
  vertical-align: -2px;
}
</style>
