import * as HoverData from '../HoverData/HoverData.js'
import * as ParseHtmlDocument from '../ParseHtmlDocument/ParseHtmlDocument.js'

/**
 * @param {{d?: string, r?: string}|undefined} entry
 */
const toHover = (entry) => {
  if (!entry || (!entry.d && !entry.r)) {
    return undefined
  }
  const parts = []
  if (entry.d) {
    parts.push(entry.d)
  }
  if (entry.r) {
    parts.push(`[MDN Reference](${entry.r})`)
  }
  return {
    documentation: parts.join('\n\n'),
    documentationFormat: 'markdown',
  }
}

/**
 * @param {number} offset
 * @param {number} start
 * @param {number} end
 */
const isInside = (offset, start, end) => {
  return start !== -1 && start <= offset && offset <= end
}

const getTagHover = async (tag) => {
  const tags = await HoverData.getTagData()
  return toHover(tags[tag])
}

const getAttributeEntry = (data, tag, attributeName) => {
  return (
    data.tagAttributes[tag]?.[attributeName] ||
    data.globalAttributes[attributeName]
  )
}

const getAttributeHover = async (tag, attributeName) => {
  const data = await HoverData.getAttributeData()
  return toHover(getAttributeEntry(data, tag, attributeName))
}

const getAttributeValueHover = async (tag, attributeName, value) => {
  const data = await HoverData.getAttributeData()
  const entry = getAttributeEntry(data, tag, attributeName)
  if (!entry) {
    return undefined
  }
  const values = entry.values || (entry.v && data.valueSets[entry.v])
  return toHover(values?.[value])
}

/**
 * @param {string} text
 * @param {number} offset
 */
export const getHover = async (text, offset) => {
  const { root } = ParseHtmlDocument.getHtmlDocument(text)
  const node = ParseHtmlDocument.findNodeAtOffset(root, offset)
  if (!node) {
    return undefined
  }
  const tag = node.tag.toLowerCase()
  if (
    isInside(offset, node.nameStart, node.nameEnd) ||
    isInside(offset, node.endTagNameStart, node.endTagNameEnd)
  ) {
    return getTagHover(tag)
  }
  if (offset >= node.startTagEnd) {
    return undefined
  }
  for (const attribute of node.attributes) {
    const attributeName = attribute.name.toLowerCase()
    if (isInside(offset, attribute.nameStart, attribute.nameEnd)) {
      return getAttributeHover(tag, attributeName)
    }
    if (
      attribute.value !== undefined &&
      isInside(offset, attribute.valueStart, attribute.valueEnd)
    ) {
      return getAttributeValueHover(tag, attributeName, attribute.value.trim())
    }
  }
  return undefined
}
