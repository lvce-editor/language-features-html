import * as GetIndentation from '../GetIndentation/GetIndentation.js'
import * as LoadHtmlFormatter from '../LoadHtmlFormatter/LoadHtmlFormatter.js'

// matches the html.format defaults of vscode
const getOptions = (text) => {
  const { indentWithTabs, indentSize } = GetIndentation.getIndentation(text)
  const eol = text.includes('\r\n') ? '\r\n' : '\n'
  return {
    indent_size: indentSize,
    indent_char: indentWithTabs ? '\t' : ' ',
    indent_with_tabs: indentWithTabs,
    eol,
    end_with_newline: text.endsWith('\n'),
    wrap_line_length: 120,
    unformatted: ['wbr'],
    content_unformatted: ['pre', 'code', 'textarea'],
    indent_inner_html: false,
    preserve_newlines: true,
    max_preserve_newlines: 32786,
    indent_handlebars: false,
    extra_liners: [],
    wrap_attributes: 'auto',
    templating: ['auto'],
  }
}

/**
 * @param {string} text
 * @returns {Promise<{startOffset: number, endOffset: number, inserted: string}[]>}
 */
export const format = async (text) => {
  const formatter = await LoadHtmlFormatter.loadHtmlFormatter()
  const formatted = formatter.formatHtml(text, getOptions(text))
  if (formatted === text) {
    return []
  }
  let start = 0
  const maxStart = Math.min(text.length, formatted.length)
  while (
    start < maxStart &&
    text.charCodeAt(start) === formatted.charCodeAt(start)
  ) {
    start++
  }
  let end = 0
  const maxEnd = Math.min(text.length, formatted.length) - start
  while (
    end < maxEnd &&
    text.charCodeAt(text.length - 1 - end) ===
      formatted.charCodeAt(formatted.length - 1 - end)
  ) {
    end++
  }
  return [
    {
      startOffset: start,
      endOffset: text.length - end,
      inserted: formatted.slice(start, formatted.length - end),
    },
  ]
}
