import beautify from 'js-beautify'

/**
 * Bundled separately from the html worker and only loaded when a document is formatted.
 * @param {string} text
 * @param {any} options
 * @returns {string}
 */
export const formatHtml = (text, options) => {
  return beautify.html(text, options)
}
