import { expect, test } from '@jest/globals'
import {
  findNodeAtOffset,
  getHtmlDocument,
  parseHtmlDocument,
} from '../src/parts/ParseHtmlDocument/ParseHtmlDocument.js'

const toJson = (node) => ({
  tag: node.tag,
  start: node.start,
  end: node.end,
  closed: node.closed,
  children: node.children.map(toJson),
})

const parse = (text) => parseHtmlDocument(text).root.children.map(toJson)

test('element with end tag', () => {
  const { root } = parseHtmlDocument('<div>a</div>')
  expect(root.children[0]).toMatchObject({
    tag: 'div',
    start: 0,
    nameStart: 1,
    nameEnd: 4,
    startTagEnd: 5,
    endTagStart: 6,
    endTagNameStart: 8,
    endTagNameEnd: 11,
    end: 12,
    closed: true,
  })
})

test('nested elements', () => {
  expect(parse('<ul><li></li></ul>')).toEqual([
    {
      tag: 'ul',
      start: 0,
      end: 18,
      closed: true,
      children: [{ tag: 'li', start: 4, end: 13, closed: true, children: [] }],
    },
  ])
})

test('void and self closing elements', () => {
  expect(parse('<br><img src="a.png"><x-a/><p></p>')).toEqual([
    { tag: 'br', start: 0, end: 4, closed: true, children: [] },
    { tag: 'img', start: 4, end: 21, closed: true, children: [] },
    { tag: 'x-a', start: 21, end: 27, closed: true, children: [] },
    { tag: 'p', start: 27, end: 34, closed: true, children: [] },
  ])
})

test('unclosed elements end at the end of the document', () => {
  expect(parse('<div><span>')).toEqual([
    {
      tag: 'div',
      start: 0,
      end: 11,
      closed: false,
      children: [
        { tag: 'span', start: 5, end: 11, closed: false, children: [] },
      ],
    },
  ])
})

test('end tag closes unclosed children', () => {
  expect(parse('<div><span></div>')).toEqual([
    {
      tag: 'div',
      start: 0,
      end: 17,
      closed: true,
      children: [
        { tag: 'span', start: 5, end: 11, closed: false, children: [] },
      ],
    },
  ])
})

test('stray end tag is ignored', () => {
  expect(parse('<div></span></div>')).toEqual([
    { tag: 'div', start: 0, end: 18, closed: true, children: [] },
  ])
})

test('optional end tags are closed implicitly', () => {
  expect(parse('<ul><li>a<li>b</ul>')).toEqual([
    {
      tag: 'ul',
      start: 0,
      end: 19,
      closed: true,
      children: [
        { tag: 'li', start: 4, end: 9, closed: false, children: [] },
        { tag: 'li', start: 9, end: 14, closed: false, children: [] },
      ],
    },
  ])
  expect(parse('<p>a<div></div>')).toEqual([
    { tag: 'p', start: 0, end: 4, closed: false, children: [] },
    { tag: 'div', start: 4, end: 15, closed: true, children: [] },
  ])
})

test('end tags match case insensitively', () => {
  expect(parse('<DIV></div>')).toEqual([
    { tag: 'DIV', start: 0, end: 11, closed: true, children: [] },
  ])
})

test('script content is raw text', () => {
  expect(parse('<script>if (a < b) { "</div>" }</script><p></p>')).toEqual([
    { tag: 'script', start: 0, end: 40, closed: true, children: [] },
    { tag: 'p', start: 40, end: 47, closed: true, children: [] },
  ])
})

test('comments and doctype', () => {
  const document = parseHtmlDocument('<!DOCTYPE html>\n<!-- <div> -->\n<p></p>')
  expect(document.comments).toEqual([
    { start: 16, end: 30, contentStart: 20, contentEnd: 27 },
  ])
  expect(document.root.children.map(toJson)).toEqual([
    { tag: 'p', start: 31, end: 38, closed: true, children: [] },
  ])
})

test('unterminated comment', () => {
  const document = parseHtmlDocument('<!-- abc')
  expect(document.comments).toEqual([
    { start: 0, end: 8, contentStart: 4, contentEnd: 8 },
  ])
})

test('attributes', () => {
  const { root } = parseHtmlDocument(`<a href="x.html" data-a='b' hidden c=d>`)
  expect(root.children[0].attributes).toEqual([
    {
      name: 'href',
      nameStart: 3,
      nameEnd: 7,
      value: 'x.html',
      valueStart: 9,
      valueEnd: 15,
    },
    {
      name: 'data-a',
      nameStart: 17,
      nameEnd: 23,
      value: 'b',
      valueStart: 25,
      valueEnd: 26,
    },
    {
      name: 'hidden',
      nameStart: 28,
      nameEnd: 34,
      value: undefined,
      valueStart: -1,
      valueEnd: -1,
    },
    {
      name: 'c',
      nameStart: 35,
      nameEnd: 36,
      value: 'd',
      valueStart: 37,
      valueEnd: 38,
    },
  ])
})

test('incomplete start tag', () => {
  expect(parse('<div class="a"\n<p></p>')).toEqual([
    {
      tag: 'div',
      start: 0,
      end: 22,
      closed: false,
      children: [{ tag: 'p', start: 15, end: 22, closed: true, children: [] }],
    },
  ])
})

test('text that is not a tag', () => {
  expect(parse('a < b <> c <1')).toEqual([])
})

test('findNodeAtOffset', () => {
  const { root } = parseHtmlDocument('<div><span></span></div><p></p>')
  expect(findNodeAtOffset(root, 0)?.tag).toBe('div')
  expect(findNodeAtOffset(root, 7)?.tag).toBe('span')
  expect(findNodeAtOffset(root, 24)?.tag).toBe('p')
  expect(findNodeAtOffset(root, 100)).toBeUndefined()
})

test('getHtmlDocument reuses the parsed document for the same text', () => {
  const first = getHtmlDocument('<div></div>')
  expect(getHtmlDocument('<div></div>')).toBe(first)
  expect(getHtmlDocument('<p></p>')).not.toBe(first)
})

test('large documents are parsed in linear time', () => {
  const text = '<div class="a"><span>text</span></div>\n'.repeat(50_000)
  const start = performance.now()
  const { root } = parseHtmlDocument(text)
  expect(root.children).toHaveLength(50_000)
  expect(performance.now() - start).toBeLessThan(2000)
})
