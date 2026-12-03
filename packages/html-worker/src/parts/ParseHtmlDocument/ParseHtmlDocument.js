import * as IsSelfClosingTag from '../IsSelfClosingTag/IsSelfClosingTag.js'

/**
 * @typedef {object} HtmlAttribute
 * @property {string} name
 * @property {number} nameStart
 * @property {number} nameEnd
 * @property {string|undefined} value value without quotes
 * @property {number} valueStart start of the value without quotes, -1 when there is no value
 * @property {number} valueEnd end of the value without quotes, -1 when there is no value
 */

/**
 * @typedef {object} HtmlNode
 * @property {string} tag tag name as written in the document, empty for the root node
 * @property {number} start offset of `<`
 * @property {number} nameStart
 * @property {number} nameEnd
 * @property {number} startTagEnd offset after the `>` of the start tag
 * @property {number} endTagStart offset of `</`, -1 when there is no end tag
 * @property {number} endTagNameStart -1 when there is no end tag
 * @property {number} endTagNameEnd -1 when there is no end tag
 * @property {number} end offset after the end of the element
 * @property {boolean} closed whether the element has a matching end tag, is a void element or is self closing
 * @property {boolean} selfClosing
 * @property {HtmlAttribute[]} attributes
 * @property {HtmlNode[]} children
 * @property {HtmlNode|undefined} parent
 */

/**
 * @typedef {object} HtmlComment
 * @property {number} start
 * @property {number} end
 * @property {number} contentStart
 * @property {number} contentEnd
 */

/**
 * @typedef {object} HtmlDocument
 * @property {HtmlNode} root
 * @property {HtmlComment[]} comments
 */

const rawTextElements = new Set(['script', 'style', 'textarea', 'title'])

const blockElementsClosingParagraph = new Set([
  'address',
  'article',
  'aside',
  'blockquote',
  'details',
  'dialog',
  'div',
  'dl',
  'fieldset',
  'figcaption',
  'figure',
  'footer',
  'form',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hgroup',
  'hr',
  'main',
  'menu',
  'nav',
  'ol',
  'p',
  'pre',
  'section',
  'table',
  'ul',
])

/**
 * Elements whose end tag is optional, mapped to the start tags that implicitly close them.
 * @type {Record<string, Set<string>>}
 */
const implicitlyClosedBy = {
  p: blockElementsClosingParagraph,
  li: new Set(['li']),
  dt: new Set(['dt', 'dd']),
  dd: new Set(['dt', 'dd']),
  tr: new Set(['tr', 'tbody', 'tfoot']),
  td: new Set(['td', 'th', 'tr', 'tbody', 'tfoot']),
  th: new Set(['td', 'th', 'tr', 'tbody', 'tfoot']),
  thead: new Set(['tbody', 'tfoot']),
  tbody: new Set(['tbody', 'tfoot']),
  option: new Set(['option', 'optgroup']),
  optgroup: new Set(['optgroup']),
  rt: new Set(['rt', 'rp']),
  rp: new Set(['rt', 'rp']),
}

/**
 * @param {number} code
 */
const isWhitespace = (code) => {
  return code === 32 || code === 9 || code === 10 || code === 13 || code === 12
}

/**
 * @param {number} code
 */
const isTagNameStart = (code) => {
  return (code >= 65 && code <= 90) || (code >= 97 && code <= 122)
}

/**
 * @param {number} code
 */
const isTagNameEnd = (code) => {
  return (
    isWhitespace(code) ||
    code === 47 ||
    code === 62 ||
    code === 60 ||
    Number.isNaN(code)
  )
}

/**
 * @param {number} code
 */
const isAttributeNameEnd = (code) => {
  return (
    isWhitespace(code) ||
    code === 47 ||
    code === 62 ||
    code === 61 ||
    code === 60 ||
    Number.isNaN(code)
  )
}

/**
 * @param {string} name
 * @param {number} start
 * @param {number} nameStart
 * @param {HtmlNode|undefined} parent
 * @returns {HtmlNode}
 */
const createNode = (name, start, nameStart, parent) => {
  return {
    tag: name,
    start,
    nameStart,
    nameEnd: nameStart + name.length,
    startTagEnd: -1,
    endTagStart: -1,
    endTagNameStart: -1,
    endTagNameEnd: -1,
    end: -1,
    closed: false,
    selfClosing: false,
    attributes: [],
    children: [],
    parent,
  }
}

/**
 * @param {HtmlNode} node
 */
const getLowerCaseTag = (node) => {
  return node.tag.toLowerCase()
}

/**
 * @param {string} text
 * @param {number} index
 * @param {HtmlNode} node
 * @returns {number} offset after the start tag
 */
const scanAttributes = (text, index, node) => {
  const { length } = text
  while (index < length) {
    const code = text.charCodeAt(index)
    if (isWhitespace(code)) {
      index++
      continue
    }
    if (code === 62) {
      return index + 1
    }
    if (code === 47 && text.charCodeAt(index + 1) === 62) {
      node.selfClosing = true
      return index + 2
    }
    if (code === 60) {
      // `<` inside a start tag, the start tag is incomplete
      return index
    }
    if (code === 47 || code === 61) {
      index++
      continue
    }
    const nameStart = index
    while (index < length && !isAttributeNameEnd(text.charCodeAt(index))) {
      index++
    }
    /** @type {HtmlAttribute} */
    const attribute = {
      name: text.slice(nameStart, index),
      nameStart,
      nameEnd: index,
      value: undefined,
      valueStart: -1,
      valueEnd: -1,
    }
    node.attributes.push(attribute)
    let afterName = index
    while (afterName < length && isWhitespace(text.charCodeAt(afterName))) {
      afterName++
    }
    if (text.charCodeAt(afterName) !== 61) {
      continue
    }
    index = afterName + 1
    while (index < length && isWhitespace(text.charCodeAt(index))) {
      index++
    }
    const quote = text.charCodeAt(index)
    if (quote === 34 || quote === 39) {
      const valueStart = index + 1
      let valueEnd = text.indexOf(quote === 34 ? '"' : "'", valueStart)
      if (valueEnd === -1) {
        valueEnd = length
      }
      attribute.valueStart = valueStart
      attribute.valueEnd = valueEnd
      attribute.value = text.slice(valueStart, valueEnd)
      index = Math.min(valueEnd + 1, length)
      continue
    }
    const valueStart = index
    while (index < length) {
      const valueCode = text.charCodeAt(index)
      if (isWhitespace(valueCode) || valueCode === 62 || valueCode === 60) {
        break
      }
      index++
    }
    attribute.valueStart = valueStart
    attribute.valueEnd = index
    attribute.value = text.slice(valueStart, index)
  }
  return length
}

/**
 * @param {string} text
 * @param {string} lowerCaseTag
 * @param {number} index
 */
const findRawTextEnd = (text, lowerCaseTag, index) => {
  const regex = new RegExp(`</${lowerCaseTag}(?=[\\s/>]|$)`, 'gi')
  regex.lastIndex = index
  const match = regex.exec(text)
  return match ? match.index : text.length
}

/**
 * Fault tolerant html parser. It never throws and returns
 * elements with offsets of their start tags, end tags, names and attributes.
 * @param {string} text
 * @returns {HtmlDocument}
 */
export const parseHtmlDocument = (text) => {
  const { length } = text
  const root = createNode('', 0, 0, undefined)
  root.startTagEnd = 0
  root.end = length
  root.closed = true
  /** @type {HtmlComment[]} */
  const comments = []
  let current = root
  let index = 0

  /**
   * @param {number} end
   */
  const closeCurrentImplicitly = (end) => {
    current.end = end
    current.closed = false
    current = /** @type {HtmlNode} */ (current.parent)
  }

  while (index < length) {
    const tagStart = text.indexOf('<', index)
    if (tagStart === -1) {
      break
    }
    index = tagStart + 1
    const next = text.charCodeAt(index)
    if (next === 33) {
      // <!
      if (text.startsWith('--', index + 1)) {
        const contentStart = index + 3
        const commentEnd = text.indexOf('-->', contentStart)
        const contentEnd = commentEnd === -1 ? length : commentEnd
        const end = commentEnd === -1 ? length : commentEnd + 3
        comments.push({ start: tagStart, end, contentStart, contentEnd })
        index = end
        continue
      }
      const declarationEnd = text.indexOf('>', index)
      index = declarationEnd === -1 ? length : declarationEnd + 1
      continue
    }
    if (next === 63) {
      // <?
      const instructionEnd = text.indexOf('>', index)
      index = instructionEnd === -1 ? length : instructionEnd + 1
      continue
    }
    if (next === 47) {
      // </
      const endTagNameStart = index + 1
      let endTagNameEnd = endTagNameStart
      while (
        endTagNameEnd < length &&
        !isTagNameEnd(text.charCodeAt(endTagNameEnd))
      ) {
        endTagNameEnd++
      }
      const closingAngleBracket = text.indexOf('>', endTagNameEnd)
      const nextOpeningAngleBracket = text.indexOf('<', endTagNameEnd)
      const endTagEnd =
        closingAngleBracket === -1 ||
        (nextOpeningAngleBracket !== -1 &&
          nextOpeningAngleBracket < closingAngleBracket)
          ? endTagNameEnd
          : closingAngleBracket + 1
      index = endTagEnd
      if (endTagNameEnd === endTagNameStart) {
        continue
      }
      const endTag = text.slice(endTagNameStart, endTagNameEnd).toLowerCase()
      /** @type {HtmlNode|undefined} */
      let match = current
      while (match && match !== root && getLowerCaseTag(match) !== endTag) {
        match = match.parent
      }
      if (!match || match === root) {
        // stray end tag
        continue
      }
      while (current !== match) {
        closeCurrentImplicitly(tagStart)
      }
      current.endTagStart = tagStart
      current.endTagNameStart = endTagNameStart
      current.endTagNameEnd = endTagNameEnd
      current.end = endTagEnd
      current.closed = true
      current = /** @type {HtmlNode} */ (current.parent)
      continue
    }
    if (!isTagNameStart(next)) {
      continue
    }
    const nameStart = index
    let nameEnd = nameStart
    while (nameEnd < length && !isTagNameEnd(text.charCodeAt(nameEnd))) {
      nameEnd++
    }
    const name = text.slice(nameStart, nameEnd)
    const lowerCaseName = name.toLowerCase()
    while (current !== root) {
      const closedBy = implicitlyClosedBy[getLowerCaseTag(current)]
      if (!closedBy || !closedBy.has(lowerCaseName)) {
        break
      }
      closeCurrentImplicitly(tagStart)
    }
    const node = createNode(name, tagStart, nameStart, current)
    current.children.push(node)
    index = scanAttributes(text, nameEnd, node)
    node.startTagEnd = index
    if (node.selfClosing || IsSelfClosingTag.isSelfClosingTag(lowerCaseName)) {
      node.closed = true
      node.end = index
      continue
    }
    if (rawTextElements.has(lowerCaseName)) {
      index = findRawTextEnd(text, lowerCaseName, index)
    }
    current = node
  }
  while (current !== root) {
    closeCurrentImplicitly(length)
  }
  return { root, comments }
}

/**
 * @type {{text: string|undefined, document: HtmlDocument|undefined}}
 */
const cache = {
  text: undefined,
  document: undefined,
}

/**
 * Parses the document, reusing the result of the previous call when the text is unchanged.
 * Only the most recent document is kept to keep memory usage low.
 * @param {string} text
 * @returns {HtmlDocument}
 */
export const getHtmlDocument = (text) => {
  if (cache.text === text && cache.document) {
    return cache.document
  }
  const document = parseHtmlDocument(text)
  cache.text = text
  cache.document = document
  return document
}

/**
 * Returns the innermost element whose range contains the offset.
 * @param {HtmlNode} node
 * @param {number} offset
 * @returns {HtmlNode|undefined}
 */
export const findNodeAtOffset = (node, offset) => {
  const { children } = node
  let low = 0
  let high = children.length - 1
  while (low <= high) {
    const middle = (low + high) >> 1
    const child = children[middle]
    if (offset < child.start) {
      high = middle - 1
    } else if (offset > child.end) {
      low = middle + 1
    } else {
      // when an element ends where the next one starts, prefer the next one
      const nextChild = children[middle + 1]
      if (nextChild && nextChild.start === offset) {
        return findNodeAtOffset(nextChild, offset)
      }
      return findNodeAtOffset(child, offset)
    }
  }
  return node.parent ? node : undefined
}
