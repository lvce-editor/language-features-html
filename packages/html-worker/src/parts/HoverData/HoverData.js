import * as ImportJson from '../ImportJson/ImportJson.js'

/**
 * @type {Record<string, Promise<any>>}
 */
const cache = Object.create(null)

/**
 * Loads a hover data file once, on first use, so that it is not part of the worker bundle.
 * @param {string} path
 */
const load = (path) => {
  if (!cache[path]) {
    cache[path] = ImportJson.importJson(path).catch((error) => {
      delete cache[path]
      throw error
    })
  }
  return cache[path]
}

export const getTagData = () => {
  return load('data/hover/html-tags.json')
}

export const getAttributeData = () => {
  return load('data/hover/html-attributes.json')
}
