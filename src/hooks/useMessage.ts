import { ElMessage } from 'element-plus'

export interface MessageHandle {
  destroy: () => void
  close: () => void
}

/** Element Plus 消息封装，调用形态兼容原 naive useMessage */
export function useMessage() {
  return {
    success: (content: string) => ElMessage.success(content),
    error: (content: string) => ElMessage.error(content),
    warning: (content: string) => ElMessage.warning(content),
    info: (content: string) => ElMessage.info(content),
    loading: (content: string, options?: { duration?: number }): MessageHandle => {
      const handler = ElMessage({
        message: content,
        type: 'info',
        duration: options?.duration ?? 0,
      })
      return {
        destroy: () => handler.close(),
        close: () => handler.close(),
      }
    },
  }
}
