import { ElMessageBox } from 'element-plus'

export interface DialogOptions {
  title?: string
  content: string
  positiveText?: string
  negativeText?: string
  onPositiveClick?: () => void | Promise<void>
  onNegativeClick?: () => void | Promise<void>
}

function open(type: 'warning' | 'info' | 'success' | 'error', options: DialogOptions) {
  ElMessageBox.confirm(options.content, options.title ?? '提示', {
    confirmButtonText: options.positiveText ?? '确定',
    cancelButtonText: options.negativeText ?? '取消',
    type,
  })
    .then(async () => {
      await options.onPositiveClick?.()
    })
    .catch(async () => {
      await options.onNegativeClick?.()
    })
}

/** Element Plus 确认框封装，调用形态兼容原 naive useDialog */
export function useDialog() {
  return {
    warning: (options: DialogOptions) => open('warning', options),
    info: (options: DialogOptions) => open('info', options),
    success: (options: DialogOptions) => open('success', options),
    error: (options: DialogOptions) => open('error', options),
  }
}
