/** Element Plus：v-model / modelValue */
export function bindModel(model: Record<string, unknown>, key: string) {
  return {
    modelValue: model[key],
    'onUpdate:modelValue': (v: unknown) => {
      model[key] = v
    },
  }
}

/**
 * Element Date/Time：主字段存 formatted 字符串（或 Date）；
 * 同步写一份时间戳到 `${key}${dateSuffix}`。
 */
export function bindDateModel(
  model: Record<string, unknown>,
  key: string,
  dateSuffix = 'value',
) {
  const tsKey = `${key}${dateSuffix}`
  return {
    modelValue: model[key],
    'onUpdate:modelValue': (v: unknown) => {
      model[key] = v
      if (v == null || v === '') {
        model[tsKey] = null
        return
      }
      if (typeof v === 'number') {
        model[tsKey] = v
        return
      }
      if (v instanceof Date) {
        model[tsKey] = v.getTime()
        return
      }
      if (typeof v === 'string') {
        const t = Date.parse(v)
        model[tsKey] = Number.isNaN(t) ? null : t
      }
    },
  }
}
