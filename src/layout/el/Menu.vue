<script lang="ts">
/**
 * Element 侧栏菜单：吃统一 MenuOption（key/label/icon/children），
 * 内部用 ElMenu，不对外暴露 Element 专有 index/route API。
 */
import {
  computed,
  defineComponent,
  h,
  isVNode,
  type PropType,
  type VNodeChild,
} from 'vue'
import { ElMenu, ElMenuItem, ElSubMenu } from 'element-plus'

export type UiMenuOption = {
  key?: string | number | null
  label?: string | (() => VNodeChild) | VNodeChild
  icon?: (() => VNodeChild) | object
  disabled?: boolean
  show?: boolean
  children?: UiMenuOption[]
  type?: string
  [key: string]: unknown
}

function optionKey(opt: UiMenuOption): string {
  return opt.key != null ? String(opt.key) : ''
}

function renderLabel(opt: UiMenuOption): VNodeChild {
  const label = opt.label
  if (typeof label === 'function')
    return (label as () => VNodeChild)()
  if (isVNode(label))
    return label
  return label != null ? String(label) : optionKey(opt)
}

function renderIcon(opt: UiMenuOption): VNodeChild {
  const icon = opt.icon
  if (!icon)
    return null
  if (typeof icon === 'function')
    return (icon as () => VNodeChild)()
  return h(icon as object)
}

function visibleOptions(options: UiMenuOption[] | undefined): UiMenuOption[] {
  if (!options?.length)
    return []
  return options.filter(o => o.show !== false && o.type !== 'divider')
}

const MenuNodes = defineComponent({
  name: 'UiMenuNodes',
  props: {
    options: { type: Array as PropType<UiMenuOption[]>, default: () => [] },
  },
  setup(props) {
    function renderNodes(list: UiMenuOption[]): VNodeChild[] {
      return visibleOptions(list).map((opt) => {
        const key = optionKey(opt)
        const kids = visibleOptions(opt.children)
        const icon = renderIcon(opt)
        const label = renderLabel(opt)
        const titleChildren = [
          icon ? h('span', { class: 'ui-menu__icon' }, [icon]) : null,
          h('span', { class: 'ui-menu__label' }, [label]),
        ]

        if (kids.length) {
          return h(
            ElSubMenu,
            { index: key, disabled: !!opt.disabled },
            {
              title: () => titleChildren,
              default: () => renderNodes(kids),
            },
          )
        }

        return h(
          ElMenuItem,
          { index: key, disabled: !!opt.disabled },
          { default: () => titleChildren },
        )
      })
    }

    return () => renderNodes(props.options)
  },
})

export default defineComponent({
  name: 'UiMenu',
  components: { MenuNodes },
  props: {
    options: { type: Array as PropType<UiMenuOption[]>, default: () => [] },
    /** 与侧栏/BPM 布局的 v-model（model-value）对齐 */
    modelValue: { type: [String, Number] as PropType<string | number | null>, default: null },
    collapsed: { type: Boolean, default: false },
    collapsedWidth: { type: [Number, String], default: 64 },
    collapsedIconSize: { type: Number, default: 20 },
    indent: { type: Number, default: 24 },
    inverted: { type: Boolean, default: false },
    mode: {
      type: String as PropType<'vertical' | 'horizontal' | 'inline'>,
      default: 'vertical',
    },
    expandedKeys: { type: Array as PropType<string[]>, default: () => [] },
  },
  emits: {
    'update:modelValue': (_key: string) => true,
    'update:expandedKeys': (_keys: string[]) => true,
  },
  setup(props, { emit, attrs }) {
    const elMode = computed(() =>
      props.mode === 'horizontal' ? 'horizontal' : 'vertical',
    )

    const active = computed(() =>
      props.modelValue != null ? String(props.modelValue) : '',
    )

    const openeds = computed(() => props.expandedKeys.map(String))

    /** 横向 / 折叠侧栏用弹出层，展开态由 ElMenu 内部管理，勿用 openeds 做 key */
    const isPopupMenu = computed(
      () => elMode.value === 'horizontal' || props.collapsed,
    )

    /** ElMenu default-openeds 仅初始化有效；纵向展开用 key 强制同步 */
    const menuKey = computed(() => {
      if (isPopupMenu.value)
        return `${active.value}|popup|${props.collapsed}`
      return `${active.value}|${openeds.value.join(',')}|${props.collapsed}`
    })

    function onSelect(index: string) {
      emit('update:modelValue', index)
      // 选中后清空外部展开态，避免路由同步时 defaultOpeneds 再次把弹出层打开
      if (isPopupMenu.value && props.expandedKeys.length)
        emit('update:expandedKeys', [])
    }

    function onOpen(index: string) {
      if (props.expandedKeys.includes(index))
        return
      emit('update:expandedKeys', [...props.expandedKeys, index])
    }

    function onClose(index: string) {
      emit(
        'update:expandedKeys',
        props.expandedKeys.filter(k => k !== index),
      )
    }

    return () =>
      h(
        ElMenu,
        {
          key: menuKey.value,
          class: [
            'ui-menu',
            props.inverted ? 'ui-menu--inverted' : null,
            attrs.class as string | undefined,
          ],
          style: attrs.style as string | Record<string, string> | undefined,
          mode: elMode.value,
          collapse: props.collapsed && elMode.value === 'vertical',
          collapseTransition: false,
          defaultActive: active.value,
          defaultOpeneds: isPopupMenu.value ? [] : openeds.value,
          onSelect,
          onOpen,
          onClose,
        },
        { default: () => h(MenuNodes, { options: props.options }) },
      )
  },
})
</script>

<style>
.ui-menu {
  border-right: none !important;
  background: transparent;
}
.ui-menu .ui-menu__icon {
  display: inline-flex;
  align-items: center;
  margin-right: 8px;
  vertical-align: middle;
}
.ui-menu.el-menu--collapse .ui-menu__label {
  display: none;
}
.ui-menu--inverted,
.ui-menu--inverted .el-menu,
.ui-menu--inverted .el-sub-menu__title,
.ui-menu--inverted .el-menu-item {
  background: transparent;
  color: rgba(255, 255, 255, 0.75);
  border-color: transparent;
}
.ui-menu--inverted .el-menu-item:hover,
.ui-menu--inverted .el-sub-menu__title:hover {
  background: rgba(255, 255, 255, 0.08) !important;
}
.ui-menu--inverted .el-menu-item.is-active {
  color: #fff;
  background: var(--el-color-primary) !important;
}
</style>
