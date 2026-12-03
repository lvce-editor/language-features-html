// In the bundled worker, this path is replaced with the path of the separately bundled formatter.
const bundledFormatterPath = '../../../dist/htmlFormatterMain.js'

const sourceFormatterPath = '../../htmlFormatterMain.js'

/**
 * @type {Promise<any>|undefined}
 */
let formatterPromise

const getFormatterUrl = () => {
  const path =
    typeof process === 'undefined' ? bundledFormatterPath : sourceFormatterPath
  return new URL(path, import.meta.url).toString()
}

const loadFormatter = async () => {
  // the url is computed so that bundlers don't inline the formatter into the worker
  const url = getFormatterUrl()
  return import(url)
}

/**
 * @returns {Promise<{formatHtml: (text: string, options: any) => string}>}
 */
export const loadHtmlFormatter = () => {
  if (!formatterPromise) {
    formatterPromise = loadFormatter().catch((error) => {
      formatterPromise = undefined
      throw error
    })
  }
  return formatterPromise
}
