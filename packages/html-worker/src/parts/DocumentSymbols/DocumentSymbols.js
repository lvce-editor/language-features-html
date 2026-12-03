import * as ParseHtmlDocument from '../ParseHtmlDocument/ParseHtmlDocument.js'

// LSP SymbolKind.Field, the kind VS Code uses for html elements
const SymbolKindField = 8

/**
 * @param {import('../ParseHtmlDocument/ParseHtmlDocument.js').HtmlNode} node
 */
const getSymbolName = (node) => {
  let name = node.tag
  for (const attribute of node.attributes) {
    if (!attribute.value) {
      continue
    }
    const attributeName = attribute.name.toLowerCase()
    if (attributeName === 'id') {
      name += `#${attribute.value.trim()}`
    } else if (attributeName === 'class') {
      const classNames = attribute.value.trim().split(/\s+/)
      name += `.${classNames.join('.')}`
    }
  }
  return name
}

/**
 * @param {import('../ParseHtmlDocument/ParseHtmlDocument.js').HtmlNode} node
 * @returns {any}
 */
const toDocumentSymbol = (node) => {
  return {
    children: node.children.map(toDocumentSymbol),
    endOffset: node.end,
    kind: SymbolKindField,
    name: getSymbolName(node),
    selectionEndOffset: node.nameEnd,
    selectionStartOffset: node.nameStart,
    startOffset: node.start,
  }
}

/**
 * @param {string} text
 */
export const getDocumentSymbols = (text) => {
  const { root } = ParseHtmlDocument.getHtmlDocument(text)
  return root.children.map(toDocumentSymbol)
}
