// Generates the html hover data from @vscode/web-custom-data (MIT), which is based on MDN.
// The output is split into separate json files that the html worker only loads on the first hover.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const sourcePath = join(
  root,
  'node_modules',
  '@vscode',
  'web-custom-data',
  'data',
  'browsers.html-data.json',
)
const outDir = join(root, 'packages', 'html-worker', 'data', 'hover')

const source = JSON.parse(readFileSync(sourcePath, 'utf8'))

const getDescription = (item) => {
  const { description } = item
  if (!description) {
    return ''
  }
  if (typeof description === 'string') {
    return description
  }
  return description.value || ''
}

const getReference = (item) => {
  const reference = item.references?.find(
    (reference) => reference.name === 'MDN Reference',
  )
  return reference ? reference.url : ''
}

/**
 * Compact entry: d = markdown description, r = MDN reference url, v = value set name.
 */
const toEntry = (item) => {
  const entry = {}
  const description = getDescription(item)
  if (description) {
    entry.d = description
  }
  const reference = getReference(item)
  if (reference) {
    entry.r = reference
  }
  if (item.valueSet) {
    entry.v = item.valueSet
  }
  if (item.values?.length) {
    entry.values = toValues(item.values)
  }
  return entry
}

const toValues = (values) => {
  const result = {}
  for (const value of values) {
    const entry = toEntry(value)
    if (entry.d || entry.r) {
      result[value.name] = entry
    }
  }
  return result
}

const isUseful = (entry) => Object.keys(entry).length > 0

const tags = {}
const tagAttributes = {}
for (const tag of source.tags) {
  const entry = toEntry(tag)
  if (isUseful(entry)) {
    tags[tag.name] = entry
  }
  const attributes = {}
  for (const attribute of tag.attributes || []) {
    const attributeEntry = toEntry(attribute)
    if (isUseful(attributeEntry)) {
      attributes[attribute.name] = attributeEntry
    }
  }
  if (Object.keys(attributes).length > 0) {
    tagAttributes[tag.name] = attributes
  }
}

const globalAttributes = {}
for (const attribute of source.globalAttributes) {
  const entry = toEntry(attribute)
  if (isUseful(entry)) {
    globalAttributes[attribute.name] = entry
  }
}

const valueSets = {}
for (const valueSet of source.valueSets) {
  const values = toValues(valueSet.values || [])
  if (Object.keys(values).length > 0) {
    valueSets[valueSet.name] = values
  }
}

mkdirSync(outDir, { recursive: true })
writeFileSync(join(outDir, 'html-tags.json'), JSON.stringify(tags) + '\n')
writeFileSync(
  join(outDir, 'html-attributes.json'),
  JSON.stringify({ globalAttributes, tagAttributes, valueSets }) + '\n',
)
