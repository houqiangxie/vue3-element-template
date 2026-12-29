import fs from 'node:fs'
import path from 'node:path'

/** Longer keys first so NInputNumber is not partially matched as NInput */
const map = {
  NInputNumber: 'InputNumber',
  NDynamicInput: 'DynamicInput',
  NDynamicTags: 'DynamicTags',
  NCheckboxGroup: 'CheckboxGroup',
  NRadioGroup: 'RadioGroup',
  NRadioButton: 'RadioButton',
  NDatePicker: 'DatePicker',
  NTimePicker: 'TimePicker',
  NTreeSelect: 'TreeSelect',
  NColorPicker: 'ColorPicker',
  NAutoComplete: 'AutoComplete',
  NInputOtp: 'InputOtp',
  NCascader: 'Cascader',
  NTransfer: 'Transfer',
  NMention: 'Mention',
  NSlider: 'Slider',
  NSwitch: 'Switch',
  NSelect: 'Select',
  NUpload: 'Upload',
  NRadio: 'Radio',
  NCheckbox: 'Checkbox',
  NRate: 'Rate',
  NInput: 'Input',
}

const roots = [
  'src/views',
  'src/components/common',
  'src/components/bpmnProcessDesigner',
]
const exts = new Set(['.vue', '.ts', '.tsx'])
/** Keep legacy alias tables / dual-key maps intact */
const exclude = new Set([
  path.normalize('src/components/common/table/fieldAliases.ts'),
  path.normalize('src/components/common/formFieldComponents.ts'),
])
const files = []

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory())
      walk(full)
    else if (exts.has(path.extname(entry.name)) && !exclude.has(path.normalize(full)))
      files.push(full)
  }
}

for (const root of roots) {
  if (fs.existsSync(root))
    walk(root)
}

let changed = 0
for (const file of files) {
  let text = fs.readFileSync(file, 'utf8')
  const original = text
  for (const [from, to] of Object.entries(map)) {
    text = text.split(`'${from}'`).join(`'${to}'`)
    text = text.split(`"${from}"`).join(`"${to}"`)
  }
  if (text !== original) {
    fs.writeFileSync(file, text)
    changed++
  }
}

console.log(`changed ${changed} of ${files.length} files`)
