<script lang="ts">
/**
 * Thin Naive NUpload subset ? ElUpload adapter:
 * file-list / custom-request / max / list-type / before-upload / preview / remove
 * UploadFileInfo: id/name/status/file/thumbnailUrl/url
 */
import { computed, defineComponent, h, type PropType, type VNode } from 'vue'
import { ElUpload, type UploadRawFile, type UploadUserFile } from 'element-plus'
import type { UploadCustomRequestOptions, UploadFileInfo } from '@/components/common/uploadTypes'

function toElStatus(status?: string): UploadUserFile['status'] {
  if (status === 'finished')
    return 'success'
  if (status === 'error')
    return 'fail'
  if (status === 'uploading')
    return 'uploading'
  if (status === 'pending' || status === 'removed')
    return 'ready'
  return (status as UploadUserFile['status']) || 'ready'
}

function toNaiveStatus(status?: string): UploadFileInfo['status'] {
  if (status === 'success')
    return 'finished'
  if (status === 'fail')
    return 'error'
  if (status === 'ready')
    return 'pending'
  return status
}

function toElFile(file: UploadFileInfo): UploadUserFile {
  return {
    name: file.name,
    url: file.url || file.thumbnailUrl,
    status: toElStatus(file.status),
    percentage: file.percentage,
    uid: Number(file.id) || undefined,
    raw: file.file as UploadRawFile | undefined,
  }
}

function toNaiveFile(file: UploadUserFile & { uid?: number }, fallback?: UploadFileInfo): UploadFileInfo {
  const id = String(file.uid ?? fallback?.id ?? Date.now())
  return {
    ...(fallback || {}),
    id,
    name: file.name,
    status: toNaiveStatus(file.status),
    percentage: file.percentage,
    file: (file.raw as File | undefined) ?? fallback?.file ?? null,
    url: file.url,
    thumbnailUrl: file.url || fallback?.thumbnailUrl,
  }
}

export default defineComponent({
  name: 'UiUpload',
  inheritAttrs: false,
  props: {
    fileList: { type: Array as PropType<UploadFileInfo[]>, default: () => [] },
    accept: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    listType: { type: String as PropType<'text' | 'image' | 'image-card' | 'picture' | 'picture-card'>, default: 'text' },
    max: { type: Number, default: undefined },
    multiple: { type: Boolean, default: false },
    showFileList: { type: Boolean, default: true },
    showTrigger: { type: Boolean, default: true },
    defaultUpload: { type: Boolean, default: true },
    drag: { type: Boolean, default: undefined },
    customRequest: { type: Function as PropType<(options: UploadCustomRequestOptions) => void>, default: undefined },
    name: { type: String, default: 'file' },
  },
  emits: ['update:fileList', 'preview', 'remove', 'exceed', 'beforeUpload'],
  setup(props, { attrs, slots, emit, expose }) {
    const elList = computed(() => props.fileList.map(toElFile))

    const elListType = computed(() => {
      if (props.listType === 'image-card' || props.listType === 'picture-card')
        return 'picture-card'
      if (props.listType === 'image' || props.listType === 'picture')
        return 'picture'
      return 'text'
    })

    function findMeta(file: UploadUserFile) {
      const uid = String(file.uid ?? '')
      return props.fileList.find(item => item.id === uid || item.name === file.name)
    }

    function syncList(list: UploadUserFile[]) {
      const mapped = list.map((f) => {
        const prev = findMeta(f)
        return toNaiveFile(f, prev)
      })
      emit('update:fileList', mapped)
    }

    function httpRequest(options: {
      file: UploadRawFile
      onSuccess: (res?: unknown) => void
      onError: (err?: unknown) => void
      onProgress: (evt: { percent: number }) => void
    }) {
      if (!props.customRequest) {
        options.onSuccess()
        return
      }
      const id = String(options.file.uid)
      const info: UploadFileInfo = {
        id,
        name: options.file.name,
        status: 'uploading',
        file: options.file,
      }
      props.customRequest({
        file: info,
        onFinish: () => options.onSuccess(),
        onError: () => options.onError(),
        onProgress: e => options.onProgress({ percent: e.percent }),
      })
    }

    function beforeUpload(raw: UploadRawFile) {
      const info: UploadFileInfo = {
        id: String(raw.uid),
        name: raw.name,
        status: 'pending',
        file: raw,
      }
      const result = (attrs as Record<string, unknown>).onBeforeUpload
        ?? null
      emit('beforeUpload', { file: info, fileList: props.fileList })
      // ExcelImport etc. listen @before-upload and return false via handler return —
      // Vue listeners don't return values; consumers that need cancel use :default-upload="false"
      // and manage list themselves. When defaultUpload is false, EP still calls beforeUpload.
      void result
      if (props.defaultUpload === false)
        return false
      return true
    }

    function onChange(file: UploadUserFile, list: UploadUserFile[]) {
      syncList(list)
      void file
    }

    function onRemove(file: UploadUserFile, list: UploadUserFile[]) {
      const info = toNaiveFile(file, findMeta(file))
      emit('remove', { file: info })
      syncList(list)
      return true
    }

    function onPreview(file: UploadUserFile) {
      emit('preview', toNaiveFile(file, findMeta(file)))
    }

    function onExceed(_files: File[], _list: UploadUserFile[]) {
      emit('exceed')
    }

    expose({})

    return () => {
      const children: VNode[] = []
      const defaultSlot = props.showTrigger !== false ? (slots.default?.() || []) : []
      if (defaultSlot.length)
        children.push(...defaultSlot)

      return h(
        ElUpload,
        {
          ...attrs,
          fileList: elList.value,
          accept: props.accept,
          disabled: props.disabled,
          listType: elListType.value,
          limit: props.max,
          multiple: props.multiple,
          showFileList: props.showFileList,
          drag: !!props.drag,
          autoUpload: props.defaultUpload !== false && !!props.customRequest,
          name: props.name,
          httpRequest: props.customRequest ? httpRequest : undefined,
          beforeUpload,
          onChange,
          onRemove,
          onPreview,
          onExceed,
        },
        {
          default: () => children,
          tip: slots.tip,
        },
      )
    }
  },
})
</script>
