import { ElNotification } from 'element-plus'

/** Element Plus 通知封装，调用形态兼容原 naive useNotification */
export function useNotification() {
  return {
    info: (opts: { title?: string; content?: string; meta?: string; duration?: number }) =>
      ElNotification({ title: opts.title, message: opts.content ?? opts.meta, type: 'info', duration: opts.duration }),
    success: (opts: { title?: string; content?: string; duration?: number }) =>
      ElNotification({ title: opts.title, message: opts.content, type: 'success', duration: opts.duration }),
    warning: (opts: { title?: string; content?: string; duration?: number }) =>
      ElNotification({ title: opts.title, message: opts.content, type: 'warning', duration: opts.duration }),
    error: (opts: { title?: string; content?: string; duration?: number }) =>
      ElNotification({ title: opts.title, message: opts.content, type: 'error', duration: opts.duration }),
  }
}
