/** 与 Naive UploadFileInfo 对齐的最小形状 */
export type UploadFileInfo = {
  id: string
  name: string
  status?: 'pending' | 'uploading' | 'finished' | 'removed' | 'error' | string
  percentage?: number
  file?: File | null
  thumbnailUrl?: string
  url?: string
  [key: string]: unknown
}

export type UploadCustomRequestOptions = {
  file: UploadFileInfo
  onFinish: () => void
  onError: () => void
  onProgress?: (e: { percent: number }) => void
}
