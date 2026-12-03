const RE_INDENTATION = /^([ \t]+)\S/m

/**
 * Detects the indentation of a document from its first indented line.
 * Defaults to two spaces.
 * @param {string} text
 * @returns {{indentWithTabs: boolean, indentSize: number}}
 */
export const getIndentation = (text) => {
  const match = text.match(RE_INDENTATION)
  if (!match) {
    return { indentWithTabs: false, indentSize: 2 }
  }
  const indentation = match[1]
  if (indentation.startsWith('\t')) {
    return { indentWithTabs: true, indentSize: 1 }
  }
  const indentSize =
    indentation.length === 4 || indentation.length === 8 ? 4 : 2
  return { indentWithTabs: false, indentSize }
}
